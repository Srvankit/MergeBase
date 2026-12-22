package com.mergebase.finance.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.bounties.application.Governance;
import com.mergebase.finance.application.*;
import com.mergebase.identity.application.Identity;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;

@Service
final class PostgresFinance implements Finance {
    private final Identity identity;
    private final Commands commands;
    private final Governance governance;
    private final PaymentProvider provider;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;

    PostgresFinance(Identity identity,Commands commands,Governance governance,PaymentProvider provider,
            JdbcTemplate sql,ObjectMapper mapper,PlatformTransactionManager manager,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.governance=governance;
        this.provider=provider;
        this.sql=sql;
        this.mapper=mapper;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(6);
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private Identity.Principal subject(String token,boolean sponsor) {
        var actor=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var s=actor.session();
        if (!"active".equals(s.status()) || s.active()==null || !s.roles().contains(s.active())
                || sponsor && !"Funder".equals(s.active())) throw new Failure(403);
        return actor;
    }

    private View view(Object body) {
        return new View(body,"\""+identity.csrf("simulation.v1:"+mapper.writeValueAsString(body))+"\"");
    }

    public View fund(String token,UUID proposal,int edition,String tag,UUID key,UUID trace) {
        var target=new Target("funding.authorize","proposal",proposal);
        var hash=Fingerprint.of(target,1,Map.of("edition",edition,"tag",tag,"confirmed",true));
        Result result;
        try {
            result=commands.execute(new Request(target,key,trace,Source.INTERNAL,hash),t->{
                var actor=subject(token,true);
                int locked=sql.queryForObject("SELECT finance_begin(?,?,?,?,?,NULL,?)",Integer.class,
                        proof,actor.session().accountId(),actor.sessionId(),proposal,edition,trace);
                if (locked!=200) throw new Failure(locked);
                var review=governance.review(token,proposal);
                if (!review.tag().equals(tag) || edition!=1) throw new Failure(412);
                if (!mapper.valueToTree(review.body()).path("currentGrant").asBoolean()) throw new Failure(409);
                return new Actor(Kind.USER,actor.session().accountId(),null);
            },fid->{
                var actor=subject(token,true);
                int code=sql.queryForObject("SELECT finance_begin(?,?,?,?,?,?,?)",Integer.class,proof,
                        actor.session().accountId(),actor.sessionId(),proposal,edition,fid,trace);
                if (code!=202) throw new Failure(code);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        var id=result.reference();
        long gross=step(id,"dispatch",trace);
        if (gross>0) {
            PaymentProvider.Dispatch status;
            try { status=provider.initiate(id,gross); }
            catch (RuntimeException unavailable) { status=PaymentProvider.Dispatch.UNKNOWN; }
            if (status==PaymentProvider.Dispatch.UNKNOWN) step(id,"timeout",trace);
        }
        return read(token,"receipt",id,Map.of());
    }

    private long step(UUID id,String task,UUID trace) {
        return tx.execute(t->sql.queryForObject("SELECT finance_step(?,?,?,?)",Long.class,proof,id,task,trace));
    }

    public View delivery(UUID delivery,String signature,byte[] bytes,UUID trace) {
        var e=provider.authenticate(delivery,signature,bytes);
        var receipt=tx.execute(t->sql.queryForObject("SELECT finance_delivery(?,?,?,?,?,?,?,?,?)",UUID.class,
                proof,e.funding(),delivery,e.digest(),e.operation(),e.amount(),e.currency(),e.state(),trace));
        if (receipt==null) throw new Failure(409);
        // Separate commit. Authenticated redelivery resumes allocation without another collection.
        if (e.state().equals("confirmed")) step(e.funding(),"activate",trace);
        return view(Map.of("id",receipt,"version",1,"status","simulated-receipt"));
    }

    public View read(String token,String kind,UUID id,Map<String,String> params) {
        var limit=params.getOrDefault("limit","20");
        var sort=params.getOrDefault("sort","newest");
        var q=params.getOrDefault("q","");
        var filter=params.get("filter");
        if (!limit.matches("[1-9][0-9]?|100") || !Set.of("oldest","newest").contains(sort)
                || q.length()>120 || q.chars().anyMatch(Character::isISOControl)
                || filter!=null && !filter.matches(kind.equals("projects")?"status=(submitted|approved|denied|blocked)"
                    :"state=(failed|pending|unknown|confirmed)")) throw new Failure(400);
        int size=Integer.parseInt(limit);
        return tx.execute(t->{
            var actor=subject(token,!kind.equals("transactions"));
            var uid=actor.session().accountId();
            String scope="finance.page:"+uid+":"+kind+":"+mapper.writeValueAsString(List.of(limit,sort,q,params.getOrDefault("filter","")));
            String cursor=params.get("cursor");
            int offset=0;
            if (cursor!=null) {
                if (!cursor.matches("[1-9][0-9]{0,8}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
                offset=Integer.parseInt(cursor.substring(0,cursor.indexOf('.')));
            }
            var projection=mapper.readTree(sql.queryForObject("SELECT finance_read(?,?,?,?,?,?,?,?,?,?)",String.class,
                proof,uid,actor.sessionId(),kind,id,q,filter==null?null:filter.substring(filter.indexOf('=')+1),
                sort.equals("newest"),size+1,offset));
            scope+=":"+projection.get("revision").asString();
            if (cursor!=null && !cursor.equals(offset+"."+identity.csrf(scope+":"+offset))) throw new Failure(400);
            var rows=projection.get("items");
            if (id!=null) {
                if (rows.isEmpty()) throw new Failure(404);
                return view(rows.get(0));
            }
            var page=new LinkedHashMap<String,Object>();
            var items=new ArrayList<JsonNode>();
            for (var item:rows) if (items.size()<size) items.add(item);
            page.put("items",items);
            if (rows.size()>size) page.put("nextCursor",(offset+size)+"."+identity.csrf(scope+":"+(offset+size)));
            return view(page);
        });
    }
}
