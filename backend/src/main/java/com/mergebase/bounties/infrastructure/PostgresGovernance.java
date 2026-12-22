package com.mergebase.bounties.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.bounties.application.Governance;
import com.mergebase.bounties.domain.Policy;
import com.mergebase.identity.application.Identity;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;

@Service
final class PostgresGovernance implements Governance {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;

    PostgresGovernance(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
                       PlatformTransactionManager manager,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(6);
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private record Subject(UUID user,UUID session) {}
    private Subject subject(String token,String action) {
        var principal=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var s=principal.session();
        if (!"active".equals(s.status()) || s.active()==null || !s.roles().contains(s.active())
                || !(switch(action) {
                    case "review" -> Set.of("Funder","Maintainer").contains(s.active());
                    case "decide" -> "Maintainer".equals(s.active());
                    default -> "Funder".equals(s.active());
                })) throw new Failure(403);
        return new Subject(s.accountId(),principal.sessionId());
    }

    private JsonNode call(Subject s,String op,UUID target,String input,UUID result,UUID trace) {
        String raw=sql.queryForObject("SELECT governance(?,?,?,?,?,?::jsonb,?,?)",String.class,
                proof,s.user,s.session,op,target,input,result,trace);
        var value=mapper.readTree(raw);
        if (value.has("error")) throw new Failure(value.get("error").asInt());
        return value;
    }

    private String sign(String value) { return identity.csrf("proposal.v1:"+value); }
    private View view(Object body,String binding) {
        String hash=sign("body:"+mapper.writeValueAsString(body));
        return new View(body,"\""+hash+"."+sign(binding+":"+hash)+"\"");
    }

    private record Query(String words,String filter,boolean newest,int limit) {
        static Query parse(String kind,Map<String,String> fields) {
            String sort=fields.getOrDefault("sort","newest"), limit=fields.getOrDefault("limit","20");
            String q=fields.getOrDefault("q",""),filter=fields.get("filter");
            if (!Set.of("oldest","newest").contains(sort) || !limit.matches("[1-9][0-9]?|100")
                    || q.length()>120 || q.chars().anyMatch(Character::isISOControl)) throw new Failure(400);
            if (filter!=null) {
                boolean drafts=kind.equals("drafts");
                String prefix=drafts?"step=":"status=";
                if (!filter.startsWith(prefix) || filter.length()>512) throw new Failure(400);
                filter=filter.substring(prefix.length());
                for (String item:filter.split(",",-1))
                    if (!(drafts?item.matches("[1-7]"):Set.of("submitted","approved","denied","blocked").contains(item)))
                        throw new Failure(400);
            }
            return new Query(q.strip().replaceAll("\\s+"," "),filter,sort.equals("newest"),Integer.parseInt(limit));
        }
    }

    private JsonNode list(Subject s,String kind,Query q,int offset) {
        return mapper.readTree(sql.queryForObject("SELECT governance_list(?,?,?,?,?,?,?,?,?)",String.class,
                proof,s.user,s.session,kind,q.words,q.filter,q.newest,q.limit+1,offset));
    }
    private String revision(Subject s,String kind,JsonNode result) {
        return kind+":"+s.user+":"+result.get("revision").asString();
    }

    public View page(String token,String kind,Map<String,String> fields) {
        var q=Query.parse(kind,fields);
        return tx.execute(status->{
            var s=subject(token,kind);
            String cursor=fields.get("cursor");
            int offset=0;
            long now=Instant.now().getEpochSecond();
            if (cursor!=null) {
                if (!cursor.matches("[1-9][0-9]{0,8}[.][0-9]{10}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
                var parts=cursor.split("[.]");
                if (Long.parseLong(parts[1])<=now) throw new Failure(400);
                offset=Integer.parseInt(parts[0]);
            }
            var result=list(s,kind,q,offset);
            String rev=revision(s,kind,result);
            String binding="page:"+rev+":"+mapper.writeValueAsString(q)+":";
            if (cursor!=null && !cursor.endsWith("."+sign(binding+cursor.substring(0,cursor.lastIndexOf('.')))))
                throw new Failure(400);
            var items=new ArrayList<JsonNode>();
            for (var item:result.get("items")) items.add(item);
            var body=new LinkedHashMap<String,Object>();
            if (items.size()>q.limit) {
                items.removeLast();
                String suffix=(offset+q.limit)+"."+(now+300);
                body.put("nextCursor",suffix+"."+sign(binding+suffix));
            }
            body.put("items",items);
            return view(body,rev);
        });
    }

    private String drafts(Subject s) {
        return revision(s,"drafts",list(s,"drafts",new Query("",null,true,1),0));
    }

    private View projection(Subject s,JsonNode data) {
        var body=new LinkedHashMap<String,Object>();
        data.get("decision").properties().forEach(e->body.put(e.getKey(),e.getValue()));
        var submission=data.get("submission");
        var quote=Policy.quote(submission.get("proposal").get("terms").get("rewardMinor").asInt());
        body.put("submission",submission);
        body.put("repositoryId",data.get("repositoryId"));
        body.put("currentGrant",data.get("currentGrant"));
        body.put("currency","USD");
        body.put("feeMinor",quote.feeMinor());
        body.put("totalMinor",quote.totalMinor());
        return view(body,"review:"+s.user+":"+data.get("binding").asString());
    }

    public View review(String token,UUID proposal) {
        return tx.execute(status->{
            var s=subject(token,"review");
            return projection(s,call(s,"review",proposal,"{}",null,null));
        });
    }

    private static Object canonical(Object value) {
        if (!(value instanceof Map<?,?> map)) return value;
        var sorted=new TreeMap<String,Object>();
        map.forEach((k,v)->sorted.put((String)k,canonical(v)));
        return sorted;
    }

    public View write(String token,String action,UUID resource,Map<String,Object> fields,String tag,UUID key,UUID trace) {
        Policy.Command command;
        try { command=Policy.validate(action,resource,fields); }
        catch (IllegalArgumentException invalid) { throw new Failure(400); }
        String op=command.action();
        UUID id=command.target();
        var target=new Target("governance."+op,switch(op) {
            case "submit","create" -> "issue";
            case "decide" -> "proposal";
            default -> "draft";
        },id);
        String input=mapper.writeValueAsString(canonical(fields));
        String digest=Fingerprint.of(target,1,Map.of("body",sign("input:"+input),"tag",tag));
        Result receipt;
        try {
            receipt=commands.execute(new Request(target,key,trace,Source.INTERNAL,digest),t->{
                var s=subject(token,op);
                call(s,op,id,input,null,trace);
                return new Actor(Kind.USER,s.user,null);
            },ref->{
                var s=subject(token,op);
                if (op.equals("decide")) {
                    if (!projection(s,call(s,op,id,input,null,trace)).tag().equals(tag)) throw new Failure(412);
                } else if (!op.equals("submit")) {
                    if (!tag.matches("\"[A-Za-z0-9_-]{43}[.][A-Za-z0-9_-]{43}\"")
                            || !tag.substring(45,88).equals(sign(drafts(s)+":"+tag.substring(1,44)))) throw new Failure(412);
                }
                call(s,op,id,input,ref,trace);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        // Even a replay must authorize its current projection. Never cache private text in the receipt.
        return tx.execute(status->{
            var s=subject(token,op);
            if (op.equals("submit") || op.equals("decide")) {
                UUID proposal=op.equals("submit")?receipt.reference():id;
                var data=call(s,"review",proposal,"{}",null,null);
                if (op.equals("decide")) return view(data.get("decision"),"decision:"+s.user);
                var p=data.get("submission");
                return view(Map.of("id",proposal,"status",p.get("status"),"version",p.get("version")),"receipt:"+s.user);
            }
            var d=call(s,op.equals("discard")?"discarded":"saved",op.equals("create")?receipt.reference():id,"{}",null,null);
            return view(d,drafts(s));
        });
    }
}
