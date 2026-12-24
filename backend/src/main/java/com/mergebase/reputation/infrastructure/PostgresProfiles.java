package com.mergebase.reputation.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.reputation.application.Profiles;
import com.mergebase.identity.application.Identity;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;

@Service
final class PostgresProfiles implements Profiles {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final String proof;

    PostgresProfiles(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private Identity.Principal member(String token) {
        var member=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        if (!"active".equals(member.session().status())) throw new Failure(403);
        return member;
    }

    private String tag(String scope) { return "\""+identity.csrf("profile.v1:"+scope)+"\""; }

    public View published(String slug,boolean passport) {
        if (!slug.matches("dev-[0-9a-f]{32}")) throw new Failure(404);
        String body=sql.queryForObject("SELECT reputation_snapshot(?,NULL,NULL,?,?)::text",
                String.class,proof,slug,passport);
        if (body==null) throw new Failure(404);
        return new View(mapper.readTree(body),tag(slug+":"+body));
    }

    public View owner(String token) {
        var p=member(token);
        UUID uid=p.session().accountId();
        String raw=sql.queryForObject("SELECT reputation_snapshot(?,?,?,NULL,false)::text",
                String.class,proof,uid,p.sessionId());
        if (raw==null) throw new Failure(403);
        var snapshot=mapper.readTree(raw);
        return new View(snapshot.get("body"),tag(uid+":"+snapshot.get("version").asLong()));
    }

    private static void require(boolean valid) { if (!valid) throw new Failure(400); }

    private Map<String,Object> validate(JsonNode input,String expected) {
        require(input!=null && input.isObject() && input.size()==4 && input.path("visible").isBoolean());
        Map<String,Object> fields=new HashMap<>();
        fields.put("tag",expected);
        fields.put("visible",input.get("visible").asBoolean());
        for (String name:List.of("headline","bio")) {
            require(input.path(name).isString());
            String value=input.get(name).asString();
            require(value.length()<=2000 && value.indexOf(0)<0
                    && java.nio.charset.StandardCharsets.UTF_8.newEncoder().canEncode(value));
            fields.put(name,value);
        }
        var flags=input.path("publication");
        require(flags.isObject() && flags.size()==13 && flags.path("version").isIntegralNumber()
                && flags.get("version").asString().equals("1"));
        for (String name:List.of("learning","milestones","education","bio","interests","skills","history",
                "badges","passport","connection","financial")) {
            require(flags.path(name).isBoolean());
            fields.put("publish."+name,flags.get(name).asBoolean());
        }
        var featured=flags.path("featured");
        require(featured.isArray() && featured.size()<=12);
        Set<String> ids=new HashSet<>();
        for (var item:featured) {
            require(item.isString() && item.asString().matches("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}")
                    && ids.add(item.asString()));
            fields.put("feature."+ids.size(),item.asString());
        }
        return fields;
    }

    public View update(String token,JsonNode prefs,String expected,UUID key,UUID trace) {
        var member=member(token);
        UUID uid=member.session().accountId(),sid=member.sessionId();
        var target=new Target("profile.publish","account",uid);
        String digest=Fingerprint.of(target,1,validate(prefs,expected));
        try {
            commands.execute(new Request(target,key,trace,Source.INTERNAL,digest),t->{
                if (sql.queryForObject("SELECT reputation_lock(?,?,?)",Long.class,proof,uid,sid)==null)
                    throw new Failure(403);
                return new Actor(Kind.USER,uid,null);
            },ref->{
                Long version=sql.queryForObject("SELECT reputation_lock(?,?,?)",Long.class,proof,uid,sid);
                if (version==null || !expected.equals(tag(uid+":"+version))) throw new Failure(412);
                int status=sql.queryForObject("SELECT reputation_save(?,?,?,?,?::jsonb,?)",Integer.class,
                        proof,uid,sid,version,mapper.writeValueAsString(prefs),trace);
                if (status!=200) throw new Failure(status);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        return owner(token);
    }

    public int project() {
        return sql.queryForObject("SELECT reputation_project(?)",Integer.class,proof);
    }
}
