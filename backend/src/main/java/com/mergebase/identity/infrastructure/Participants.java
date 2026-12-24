package com.mergebase.identity.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.identity.domain.Inputs;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;
import static com.mergebase.identity.infrastructure.Secrets.digest;

@Service
final class Participants implements Identity {
    private static final Actor SYSTEM=new Actor(Kind.SYSTEM,null,null);
    private final JdbcTemplate sql;
    private final Commands commands;
    private final IdentityConfig config;
    private final Secrets secrets;
    private final GitHub github;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final int attempts;

    Participants(JdbcTemplate sql, Commands commands, IdentityConfig config, Secrets secrets, GitHub github,
                 ObjectMapper mapper, PlatformTransactionManager manager,
                 @org.springframework.beans.factory.annotation.Value("${mergebase.delivery.attempts:5}") int attempts) {
        this.attempts=attempts;
        this.sql=sql;
        this.commands=commands;
        this.config=config;
        this.secrets=secrets;
        this.github=github;
        this.mapper=mapper;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(10);
        if (config.enabled) {
            try { resolve(nonce(),false); }
            catch (RuntimeException failure) { throw new IllegalStateException("Identity storage verification failed"); }
        }
    }

    public String nonce() { return secrets.nonce(); }
    public String csrf(String binding) { return secrets.csrf(binding); }

    public Optional<Principal> resolve(String credential,boolean activity) {
        if (!config.enabled || credential==null || !credential.matches("[A-Za-z0-9_-]{43}")) return Optional.empty();
        return sql.query("SELECT * FROM participant(?,?,?)",(r,n) -> {
            String roles=r.getString("roles");
            var session=new Session(r.getObject("uid",UUID.class),r.getString("state"),
                    roles==null?List.of():List.of(roles.split(",")),r.getString("selected"),
                    r.getTimestamp("deadline").toInstant(),r.getLong("rev"));
            return new Principal(r.getObject("sid",UUID.class),session,withoutPublication(mapper.readTree(r.getString("preferences"))));
        },config.proof,digest(credential),activity?config.idle:0).stream().findFirst();
    }

    private Principal require(String credential) { return resolve(credential,false).orElseThrow(() -> new Failure(401)); }

    private record Flow(UUID id,String state,String verifier,Instant expires) {
        @Override public String toString() { return "Flow[protected]"; }
    }

    private String binding(String browser) {
        if (!config.enabled) throw new Failure(503);
        if (browser==null || !browser.matches("[A-Za-z0-9_-]{43}")) throw new Failure(403);
        return digest("github:login:"+config.client+":"+config.callback+":"+browser);
    }

    private Flow flow(UUID id,String state,String binding,boolean consume) {
        var result=sql.query("SELECT * FROM read_flow(?,?,?,?,?)",(r,n) -> {
            var fid=r.getObject(1,UUID.class);
            String plain=secrets.open(binding+fid+r.getString(3),r.getBytes(2));
            if (!plain.matches("[A-Za-z0-9_-]{86}")) throw new Failure(403);
            return new Flow(fid,plain.substring(0,43),plain.substring(43),r.getTimestamp(4).toInstant());
        },config.proof,id,state==null?null:digest(state),binding,consume);
        if (result.isEmpty()) throw new Failure(consume?403:410);
        return result.getFirst();
    }

    public Redirect start(String browser,String path,UUID key,UUID correlation) {
        String binding=binding(browser);
        if (!Inputs.safe(path)) throw new Failure(400);
        UUID scope=UUID.nameUUIDFromBytes(binding.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        var target=new Target("oauth.start","browser",scope);
        var request=new Request(target,key,correlation,Source.INTERNAL,Fingerprint.of(target,0,Map.of("path",path)));
        var result=execute(request,t -> SYSTEM,id -> {
            String state=nonce();
            sql.queryForObject("SELECT start_flow(?,?,?,?,?,?)",Object.class,config.proof,id,digest(state),binding,
                    path,secrets.seal(binding+id+path,state+nonce()));
        });
        var current=flow(result.reference(),null,binding,false);
        return new Redirect(github.url(current.state,current.verifier),current.expires);
    }

    public Reply callback(String browser,String state,String code,UUID correlation) {
        if (org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("OAuth requires an independent reservation");
        if (state==null || !state.matches("[A-Za-z0-9_-]{43}")) throw new Failure(400);
        var current=flow(null,state,binding(browser),true);
        try {
            if (code==null || !code.matches("[A-Za-z0-9._~-]{1,2000}")) throw new Failure(400);
            String subject=github.verify(code,current.verifier);
            String credential=nonce();
            return tx.execute(status -> {
                sql.execute("SET LOCAL lock_timeout='2s'");
                var login=sql.queryForList("SELECT * FROM finish_login(?,?,?,?,?,?,?,?)",config.proof,current.id,
                        subject,digest(credential),config.idle,config.lifetime,correlation,attempts);
                if (login.isEmpty()) throw new Failure(403);
                var p=require(credential);
                if (Boolean.TRUE.equals(login.getFirst().get("provisioned")))
                    event(p,"account.provision",correlation);
                event(p,"oauth.login",correlation);
                event(p,"session.issue",correlation);
                return new Reply(p.session(),p.session().version(),credential);
            });
        } catch (RuntimeException failure) {
            commands.record(SYSTEM,new Target("oauth.failure","flow",current.id),correlation,Source.INTERNAL,Outcome.FAILURE);
            throw failure;
        }
    }

    private void event(Principal p,String action,UUID correlation) {
        commands.appendAtomic(actor(p),new Target(action,"session",p.sessionId()),correlation);
    }

    private Actor actor(Principal p) { return new Actor(Kind.USER,p.session().accountId(),null); }

    private Principal authorize(String token,String action,JsonNode body) {
        var p=require(token);
        var session=p.session();
        boolean pending=session.status().equals("pending");
        boolean allowed=switch(action) {
            case "logout" -> true;
            case "onboarding","complete" -> pending;
            case "role" -> !pending && session.roles().contains(body.get("role").asString());
            case "settings" -> !pending && body.get("roles").valueStream()
                    .allMatch(role -> session.roles().contains(role.asString()))
                    && (!body.has("active") || session.roles().contains(body.get("active").asString()))
                    && body.get("handle").equals(p.settings().path("handle"));
            case "link","unlink" -> {
                if (pending) throw new Failure(403);
                // The only supported provider is already attached and is the last sign-in method.
                throw new Failure(409);
            }
            default -> false;
        };
        if (!allowed) throw new Failure(403);
        return p;
    }

    private Object canonical(JsonNode value) {
        if (value.isObject()) {
            var map=new TreeMap<String,Object>();
            value.properties().forEach(e -> map.put(e.getKey(),canonical(e.getValue())));
            return map;
        }
        if (value.isArray()) {
            var list=new ArrayList<>();
            value.forEach(item -> list.add(canonical(item)));
            return list;
        }
        return value;
    }

    private static JsonNode withoutPublication(JsonNode input) {
        if (input instanceof tools.jackson.databind.node.ObjectNode fields) fields.remove("publication");
        return input;
    }

    private Result execute(Request request,Authority authority,LocalWrite effect) {
        try { return commands.execute(request,authority,effect); }
        catch (Conflict mismatch) { throw new Failure(409); }
    }

    public Reply write(String token,String action,JsonNode input,long expected,UUID key,UUID correlation) {
        if (!Inputs.valid(action,input)) throw new Failure(400);
        var before=authorize(token,action,input);
        UUID uid=before.session().accountId();
        var target=action.equals("logout")?new Target("identity.logout","session",before.sessionId()):new Target("identity."+action,"account",uid);
        String json=mapper.writeValueAsString(canonical(withoutPublication(input)));
        var req=new Request(target,key,correlation,Source.INTERNAL,
                Fingerprint.of(target,expected,Map.of("payload",digest(json))));
        boolean rotate=Set.of("complete","role").contains(action);
        String fresh=rotate?nonce():null;
        var result=execute(req,t -> {
            var locked=authorize(token,action,input);
            if (!uid.equals(locked.session().accountId())) throw new Failure(403);
            return actor(locked);
        },ref -> {
            if (!action.equals("logout") && require(token).session().version()!=expected) throw new Failure(412);
            if (!Boolean.TRUE.equals(sql.queryForObject("SELECT change_identity(?,?,?,?,?::jsonb,?,?,?,?)",Boolean.class,
                    config.proof,digest(token),action,expected,json,rotate?digest(fresh):null,config.idle,correlation,attempts)))
                throw new Failure(409);
            if (rotate) event(before,"session.rotate",correlation);
            if (action.equals("logout")) event(before,"session.revoke",correlation);
        });
        if (action.equals("logout")) {
            if (result.replay()) throw new Failure(409);
            return new Reply(new Receipt(result.reference(),1,"revoked"),1,"");
        }
        String issued=result.replay()?null:fresh;
        var p=require(issued==null?token:issued);
        return new Reply(action.equals("settings")?p.settings():p.session(),p.session().version(),issued);
    }
}
