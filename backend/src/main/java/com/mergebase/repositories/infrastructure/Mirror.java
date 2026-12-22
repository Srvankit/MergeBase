package com.mergebase.repositories.infrastructure;

import com.mergebase.repositories.application.Repositories;
import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.organizations.application.TenantAccess;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;
import static java.nio.charset.StandardCharsets.UTF_8;

@Service
final class Mirror implements Repositories {
    private final Identity identity;
    private final TenantAccess seats;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;
    private final GitHubApp app;
    private final DeliveryVault vault;
    private static final org.slf4j.Logger LOG=org.slf4j.LoggerFactory.getLogger(Mirror.class);
    private final ScheduledExecutorService worker=Executors.newSingleThreadScheduledExecutor();

    Mirror(Identity identity,TenantAccess seats,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
           PlatformTransactionManager manager,Environment env,ObjectProvider<GitHubApp.Exchange> exchanges) {
        this.identity=identity;
        this.seats=seats;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(8);
        proof=env.getProperty("MB_IDENTITY_PROOF","");
        boolean enabled=env.getProperty("MB_GH_APP_ENABLED",Boolean.class,false);
        if (enabled && proof.isBlank()) throw new IllegalStateException("Missing participant capability");
        vault=enabled?new DeliveryVault(env,mapper):null;
        app=enabled?new GitHubApp(env.getProperty("MB_GH_APP_ID"),env.getProperty("MB_GH_PRIVATE_KEY"),
                Clock.systemUTC(),exchanges.getIfAvailable(GitHubApp.Direct::new),mapper):null;
        if (enabled && !env.matchesProfiles("test")) worker.scheduleWithFixedDelay(this::tick,5,5,TimeUnit.SECONDS);
    }
    @jakarta.annotation.PreDestroy void stop() { worker.shutdownNow(); }
    private void enabled() { if (app==null) throw new Failure(503); }

    public Map<String,Object> list(Map<String,String> query) {
        enabled();
        String size=query.getOrDefault("limit","20"),sort=query.getOrDefault("sort","newest");
        String q=query.getOrDefault("q","").strip().toLowerCase(Locale.ROOT);
        String cursor=query.getOrDefault("cursor","");
        if (!size.matches("[1-9][0-9]?|100") || q.length()>200 || !Set.of("newest","oldest").contains(sort)
                || !Set.of("","verification=verified").contains(query.getOrDefault("filter",""))) throw new Failure(400);
        int offset=0,limit=Integer.parseInt(size);
        String binding="repository.page:"+size+":"+sort+":"+q+":";
        if (!cursor.isEmpty()) {
            if (!cursor.matches("[1-9][0-9]{0,6}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
            offset=Integer.parseInt(cursor.substring(0,cursor.indexOf('.')));
            if (!cursor.equals(offset+"."+identity.csrf(binding+offset))) throw new Failure(400);
        }
        String direction="newest".equals(sort)?"DESC":"ASC";
        var rows=sql.query("SELECT * FROM github_public() WHERE strpos(lower(full_name),?)>0 ORDER BY created_at "+
                direction+",id "+direction+" LIMIT ? OFFSET ?",(rs,n)->new Repo(rs.getObject(1,UUID.class),
                rs.getString(2),rs.getString(3),"verified"),q,limit+1,offset);
        if (rows.size()<=limit) return Map.of("items",rows);
        return Map.of("items",rows.subList(0,limit),"nextCursor",(offset+limit)+"."+identity.csrf(binding+(offset+limit)));
    }
    private record Plan(UUID id,UUID org,UUID user,long subject,long owner,long version,boolean used,String bound) {}
    private Plan plan(long provider,byte[] digest,UUID session) {
        return sql.query("SELECT * FROM github_plan(?,?,?,?)",(rs,n)->new Plan(rs.getObject(1,UUID.class),
            rs.getObject(2,UUID.class),rs.getObject(3,UUID.class),GitHubApp.id(rs.getString(4)),rs.getLong(5),
            rs.getLong(6),rs.getBoolean(7),rs.getString(8)),proof,provider,digest,session).stream().findFirst().orElseThrow(()->new Failure(403));
    }
    private void uncertain(Plan p) {
        sql.queryForObject("SELECT github_uncertain(?,?,?)",Object.class,proof,p.id,p.version);
    }
    private void apply(Plan plan,UUID sid,String data,UUID trace) {
        sql.queryForObject("SELECT github_apply(?,?,?,?,?::jsonb,?)",Object.class,proof,plan.id,plan.version,sid,data,trace);
    }
    private Commands.Actor authorize(String token,Plan plan,UUID session) {
        var seat=seats.lockSeat(token,plan.org);
        if (!seat.user().equals(plan.user) || !seat.session().equals(session) || seat.role()!=TenantAccess.Role.owner)
            throw new Failure(403);
        return new Commands.Actor(Commands.Kind.USER,seat.user(),seat.organization());
    }
    public Receipt install(String token,String installation,String state,UUID key,UUID trace) {
        enabled();
        if (!state.matches("[a-f0-9]{64}")) throw new Failure(400);
        var principal=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var sid=principal.sessionId();
        long provider=GitHubApp.id(installation);
        byte[] hash=DeliveryVault.digest(state.getBytes(UTF_8));
        var p=plan(provider,hash,sid);
        tx.execute(status->authorize(token,p,sid));
        var target=new Commands.Target("installation.register","installation",p.id);
        var request=new Commands.Request(target,key,trace,Commands.Source.INTERNAL,Fingerprint.of(target,0,
                Map.of("provider",installation,"challenge",HexFormat.of().formatHex(hash))));
        List<Map<String,Object>> docs;
        try {
            docs=app.snapshot(provider,p.owner,p.subject);
            if (docs.isEmpty()) throw new Failure(403);
        } catch (Failure f) {
            if (p.used && f.status==403) apply(p,null,null,trace);
            else if (p.used) uncertain(p);
            throw f;
        }
        String snapshot=mapper.writeValueAsString(docs);
        if (p.used) {
            var ids=docs.stream().map(r->r.get("id").toString()).collect(java.util.stream.Collectors.toSet());
            if (p.bound==null) throw new Failure(403);
            if (!ids.containsAll(Arrays.asList(p.bound.split(",")))) {
                apply(p,null,snapshot,trace);
                throw new Failure(403);
            }
        }
        try {
            var result=commands.execute(request,t->{
                var actor=authorize(token,p,sid);
                if (!plan(provider,hash,sid).equals(p)) throw new Failure(409);
                return actor;
            },ref->{
                if (p.used) throw new Failure(409);
                apply(p,sid,snapshot,trace);
            });
            return new Receipt(result.reference(),1,"registered");
        } catch (Commands.Conflict e) { throw new Failure(409); }
    }
    public Receipt webhook(String signature,String event,String delivery,byte[] raw) {
        enabled();
        var hint=vault.verify(signature,event,raw);
        UUID id;
        try { id=UUID.fromString(delivery); } catch (IllegalArgumentException e) { throw new Failure(400); }
        if (!id.toString().equalsIgnoreCase(delivery)) throw new Failure(400);
        if (!Boolean.TRUE.equals(sql.queryForObject("SELECT github_route(?,?,?,?)",
                Boolean.class,proof,hint.installation(),hint.repository(),hint.owner()))) throw new Failure(403);
        String digest=HexFormat.of().formatHex(DeliveryVault.digest(raw));
        long sequence=sql.queryForObject("SELECT github_sequence(?)",Long.class,proof);
        byte[] cipher=vault.seal(id,digest,hint,sequence);
        UUID receipt=sql.queryForObject("SELECT github_receive(?,?,?,?,?,?)",UUID.class,proof,id,digest,cipher,vault.current,event);
        if (receipt==null) throw new Failure(409);
        return new Receipt(receipt,1,"accepted");
    }
    private record Job(UUID id,UUID delivery,String digest,int version,byte[] cipher,String event) {}
    private void finish(Job job,UUID lease,boolean success) {
        if (job!=null) sql.queryForObject("SELECT github_finish(?,?,?,?)",Object.class,proof,job.id,lease,success);
    }
    void tick() {
        try { process(); }
        catch (RuntimeException failure) {
            // Do not log provider exceptions, JDBC diagnostics or payloads.
            LOG.warn("Repository reconciliation failed status={}",failure instanceof Failure f?f.status:503);
        }
    }
    void process() {
        enabled();
        UUID lease=UUID.randomUUID();
        var job=sql.query("SELECT * FROM github_claim(?,?)",(r,n)->new Job(r.getObject("id",UUID.class),
            UUID.fromString(r.getString("delivery_id")),r.getString("body_digest"),r.getInt("key_version"),
            r.getBytes("payload_cipher"),r.getString("event_name")),proof,lease).stream().findFirst().orElse(null);
        try {
            var hint=job==null?null:vault.open(job.delivery,job.digest,job.version,job.cipher,job.event);
            Long provider=hint==null?sql.queryForObject("SELECT github_due(?)",Long.class,proof):Long.valueOf(hint.installation());
            if (provider==null) return;
            var p=plan(provider,null,null);
            String snapshot;
            try {
                app.invalidate(provider);
                var docs=app.snapshot(provider,p.owner,p.subject);
                snapshot=docs.isEmpty()?null:mapper.writeValueAsString(docs);
            } catch (Failure e) {
                if (e.status!=403) { uncertain(p); throw e; }
                snapshot=null;
            }
            String data=snapshot;
            tx.executeWithoutResult(status->{
                sql.execute("SET LOCAL lock_timeout='2s'");
                sql.execute("SET LOCAL statement_timeout='5s'");
                apply(p,null,data,lease);
                finish(job,lease,true);
            });
        } catch (RuntimeException e) {
            finish(job,lease,false);
            throw e;
        }
    }
}
