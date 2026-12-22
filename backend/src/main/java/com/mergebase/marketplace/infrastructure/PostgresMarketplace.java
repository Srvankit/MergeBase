package com.mergebase.marketplace.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.marketplace.application.Marketplace;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;
import tools.jackson.databind.node.ObjectNode;

@Service
final class PostgresMarketplace implements Marketplace {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;

    PostgresMarketplace(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
            Environment env,PlatformTransactionManager manager) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        proof=env.getProperty("MB_IDENTITY_PROOF","");
        tx=new TransactionTemplate(manager);
        tx.setTimeout(6);
    }

    private Identity.Principal member(String token) {
        if (token==null) throw new Failure(401);
        var p=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var s=p.session();
        if (!"active".equals(s.status()) || s.active()==null || !s.roles().contains(s.active())) throw new Failure(403);
        return p;
    }

    public Object read(String token,Map<String,Object> options) {
        return tx.execute(status->{
            boolean personal="saved".equals(options.get("category")) || "recent".equals(options.get("category"));
            var p=personal || token!=null ? member(token) : null;
            var result=sql.queryForObject("SELECT market_read(?,?,?,?::jsonb)::text",String.class,
                    proof,p==null?null:p.session().accountId(),p==null?null:p.sessionId(),mapper.writeValueAsString(options));
            if (result==null) throw new Failure(options.containsKey("key")?404:403);
            return mapper.readTree(result);
        });
    }

    private ObjectNode state(Identity.Principal p,boolean lock) {
        var result=sql.queryForObject("SELECT market_library(?,?,?,?)::text",String.class,
                proof,p.session().accountId(),p.sessionId(),lock);
        if (result==null) throw new Failure(403);
        return (ObjectNode)mapper.readTree(result);
    }
    private String tag(UUID uid,long version) {
        return "\""+identity.csrf("market.library:"+uid+":"+version)+"\"";
    }
    public View library(String token) {
        var p=member(token);
        var data=state(p,false);
        long version=data.get("version").asLong();
        data.remove("version");
        return new View(data,tag(p.session().accountId(),version));
    }

    public View change(String token,UUID issue,Map<String,Object> fields,String expected,UUID key,UUID trace) {
        var p=member(token);
        var uid=p.session().accountId();
        var sid=p.sessionId();
        var target=issue==null ? new Target("marketplace.library","account",uid)
                : new Target("marketplace.request","issue",issue);
        String data=mapper.writeValueAsString(new TreeMap<>(fields));
        String digest=Fingerprint.of(target,1,Map.of("data",identity.csrf("market.input.v1:"+data),"tag",expected));
        Result result;
        try {
            result=commands.execute(new Request(target,key,trace,Source.INTERNAL,digest),t->{
                if (issue==null) state(p,true);
                else if (!Boolean.TRUE.equals(sql.queryForObject("SELECT market_member(?,?,?)",Boolean.class,proof,uid,sid)))
                    throw new Failure(403);
                return new Actor(Kind.USER,uid,null);
            },ref->{
                int code;
                if (issue==null) {
                    long revision=state(p,true).get("version").asLong();
                    if (!tag(uid,revision).equals(expected)) throw new Failure(412);
                    code=sql.queryForObject("SELECT market_save(?,?,?,?,?::jsonb,?)",Integer.class,
                            proof,uid,sid,revision,data,trace);
                } else {
                    code=sql.queryForObject("SELECT market_request(?,?,?,?,?,?::jsonb,?)",Integer.class,
                            proof,uid,sid,issue,ref,data,trace);
                }
                if (code!=200) throw new Failure(code);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        if (issue==null) return library(token);
        return new View(Map.of("id",result.reference(),"version",1,"status","recorded"),null);
    }
}
