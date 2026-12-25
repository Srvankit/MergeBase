package com.mergebase.recruitment.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.recruitment.application.Recruitment;
import com.mergebase.recruitment.application.Rules;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;
import tools.jackson.databind.node.ObjectNode;

@Service
final class PostgresRecruitment implements Recruitment {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final String proof;

    PostgresRecruitment(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private Identity.Principal member(String token) {
        return identity.resolve(token,false).orElseThrow(()->new Failure(401));
    }
    private String tag(String scope) { return "\""+identity.csrf("recruitment.v1:"+scope)+"\""; }
    private String validator(UUID uid,UUID org,JsonNode item) {
        if (org==null) return "\""+item.get("version").asLong()+"\"";
        if (item.has("candidates")) return tag(uid+":"+org+":"+item.get("id")+":"+item.get("version"));
        return tag(uid+":"+org+":"+item);
    }

    public View read(String token,String op,UUID org,Map<String,String> q) {
        var p=member(token);
        UUID uid=p.session().accountId();
        var params=Rules.query(op,q);
        int limit=(int)params.get("limit"),offset=0;
        String scope="recruitment.cursor:"+uid+":"+org+":"+op+":"+mapper.writeValueAsString(params)+":";
        long now=java.time.Instant.now().toEpochMilli(),snapshotTime=now;
        if (q.containsKey("cursor")) {
            String cursor=q.get("cursor");
            if (cursor.length()>512) throw new Failure(400);
            String[] parts=cursor.split("[.]",-1);
            if (parts.length!=3 || !parts[0].matches("[1-9][0-9]{0,8}") || !parts[1].matches("[0-9]{13}") ||
                    !identity.csrf(scope+parts[0]+"."+parts[1]).equals(parts[2])) throw new Failure(400);
            offset=Integer.parseInt(parts[0]);
            snapshotTime=Long.parseLong(parts[1]);
            if (snapshotTime>now || now-snapshotTime>=300000) throw new Failure(400);
        }
        params.put("snapshot",snapshotTime);
        params.put("offset",offset);
        String raw=sql.queryForObject("SELECT recruitment_page(?,?,?,?,?,?::jsonb)::text",
                String.class,proof,uid,p.sessionId(),org,op,mapper.writeValueAsString(params));
        if (raw==null) throw new Failure(403);
        var snapshot=mapper.readTree(raw);
        var body=mapper.createObjectNode();
        var items=body.putArray("items");
        for (var item:snapshot.get("items")) {
            if (items.size()==limit) {
                String next=(offset+limit)+"."+snapshotTime;
                body.put("nextCursor",next+"."+identity.csrf(scope+next));
                break;
            }
            if (org!=null) ((ObjectNode)item).put("validator",validator(uid,org,item));
            ((ObjectNode)item).remove("_binding");
            items.add(item);
        }
        if (op.equals("collections")) body.put("createValidator",tag(uid+":"+org+":create:"+snapshot.get("revision")));
        return new View(body,tag(scope+body));
    }

    private JsonNode invoke(Identity.Principal p,Command c,String input,boolean apply) {
        String raw=sql.queryForObject("SELECT recruitment_command(?,?,?,?,?,?,?::jsonb,?,?)::text",
            String.class,proof,p.session().accountId(),p.sessionId(),c.organization(),c.operation(),c.id(),input,c.trace(),apply);
        if (raw==null) throw new Failure(403);
        var result=mapper.readTree(raw);
        if (result.has("error")) throw new Failure(result.get("error").asInt());
        return result;
    }

    public View write(String token,Command c) {
        var p=member(token);
        UUID uid=p.session().accountId(),org=c.organization();
        var fields=Rules.body(c.operation(),c.input());
        String input=mapper.writeValueAsString(fields);
        String action=(String)fields.getOrDefault("action",c.operation());
        var target=new Target("recruitment."+action.toLowerCase(Locale.ROOT),"recruitment",
                c.id()!=null?c.id():org!=null?org:uid);
        fields.put("validator",c.expected());
        var request=new Request(target,c.key(),c.trace(),Source.INTERNAL,Fingerprint.of(target,1,fields));
        var current=new AtomicReference<JsonNode>();
        var actor=new Actor(Kind.USER,uid,org);
        try {
            var receipt=commands.execute(request,t->{
                current.set(invoke(p,c,input,false));
                return actor;
            },ref->{
                var before=current.get();
                if (c.operation().equals("send") && before.has("status")) throw new Failure(409);
                String expected=action.equals("create")?tag(uid+":"+org+":create:"+before.get("version")):
                        validator(uid,org,before);
                if (!expected.equals(c.expected())) throw new Failure(412);
                var after=(ObjectNode)invoke(p,c,input,true);
                if (after.has("relationship")) {
                    commands.appendAtomic(actor,new Target("recruitment.reference","candidate",
                        UUID.fromString(after.get("relationship").asString())),c.trace());
                    after.remove("relationship");
                }
                if (after.has("displaced")) {
                    commands.appendAtomic(actor,new Target("recruitment.displace","candidate",
                        UUID.fromString(after.get("displaced").asString())),c.trace());
                    after.remove("displaced");
                }
                current.set(after);
            });
            var result=current.get();
            if (c.operation().equals("shortlist")) {
                return new View(Map.of("id",receipt.reference(),"version",result.get("version").asLong(),"status",action),
                    tag(receipt.reference().toString()));
            }
            if (c.operation().equals("send") && !result.has("status")) throw new Failure(403);
            return new View(result,validator(uid,org,result));
        } catch (Conflict duplicate) { throw new Failure(409); }
    }
}
