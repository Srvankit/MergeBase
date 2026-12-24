package com.mergebase.contributions.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.contributions.application.*;
import com.mergebase.contributions.application.Contributions.*;
import com.mergebase.identity.application.Identity;
import com.mergebase.repositories.application.PullRequests;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;

@Service
final class PostgresContributions implements Contributions, CandidateEvidence {
    private final String operatorProof;
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final ObjectProvider<PullRequests> providers;
    private final String proof;
    PostgresContributions(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
            ObjectProvider<PullRequests> providers,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        this.providers=providers;
        operatorProof=env.getProperty("MB_OPERATOR_PROOF","");
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }
    @Override public java.time.Instant verifyCandidates(UUID bounty,String tag) {
        if (org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Provider verification requires an independent read");
        String raw=sql.queryForObject("SELECT resolution_context(?,?)::text",String.class,operatorProof,bounty);
        require(raw!=null,404);
        String actual=sql.queryForObject("SELECT resolution_tag(?::jsonb)",String.class,raw);
        require(tag.equals(actual),412);
        var ctx=mapper.readTree(raw);
        require(ctx.path("current").asBoolean() && !ctx.path("quarantine").asBoolean()
                && !ctx.path("dispute").asBoolean(),410);
        var provider=providers.getIfAvailable();
        require(provider!=null,503);
        java.time.Instant oldest=null;
        for (var candidate:ctx.get("candidates")) {
            if ("rejected".equals(candidate.path("decision").asString(""))) continue;
            require(candidate.path("eligible").asBoolean(),409);
            var ev=Verification.observe(provider,candidate,candidate.get("number").asLong(),true);
            require(ev.mergedAt()!=null && ev.mergeSha().equals(candidate.get("mergeSha").asString())
                    && ev.mergedAt().equals(java.time.Instant.parse(candidate.get("mergedAt").asString()))
                    && ("open".equals(candidate.get("issueState").asString()) || ev.closedIssue())
                    && "passed".equals(Verification.checks(provider.policy(ev.repository()),ev)),409);
            if (oldest==null || oldest.isAfter(ev.observedAt())) oldest=ev.observedAt();
        }
        require(oldest!=null,409);
        return oldest;
    }

    private record User(UUID uid,UUID sid,String role) {}
    private static void require(boolean ok,int code) { if (!ok) throw new Failure(code); }
    private User user(String token) {
        var p=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var s=p.session();
        require("active".equals(s.status()) && ("Hunter".equals(s.active()) || "Maintainer".equals(s.active()))
                && s.roles().contains(s.active()),403);
        return new User(s.accountId(),p.sessionId(),s.active());
    }
    private String sign(String text) { return identity.csrf("contributions.v1:"+text); }
    private String tag(User u,String raw) { return "\""+sign(u.uid+":"+u.role+":"+raw)+"\""; }
    private String context(User u,UUID target,boolean review) {
        String raw=sql.queryForObject("SELECT contribution_context(?,?,?,?,?,?,false)::text",String.class,
                proof,u.uid,u.sid,u.role,target,review);
        require(raw!=null,404);
        return raw;
    }
    public View read(String token,UUID claim,Map<String,String> params) {
        var u=user(token);
        require(claim!=null || u.role.equals("Maintainer"),403);
        String raw=claim==null?null:context(u,claim,false);
        String limit=params.getOrDefault("limit","20"),q=params.getOrDefault("q","");
        require(limit.matches("[1-9][0-9]?|100") && q.length()<=120 && q.indexOf(0)<0
                && params.getOrDefault("filter","all").equals("all")
                && params.getOrDefault("sort",claim==null?"name":"newest").equals(claim==null?"name":"newest"),400);
        int size=Integer.parseInt(limit),offset=0;
        String scope=u.uid+":"+u.role+":"+claim+":"+limit+":"+q;
        if (params.containsKey("cursor")) {
            String cursor=params.get("cursor");
            require(cursor.matches("[1-9][0-9]{0,8}[.][A-Za-z0-9_-]{43}"),400);
            offset=Integer.parseInt(cursor.substring(0,cursor.indexOf('.')));
            require(cursor.equals(offset+"."+sign(scope+":"+offset)),400);
        }
        String json=sql.queryForObject("SELECT contribution_page(?,?,?,?,?,?,?,?)::text",String.class,
                proof,u.uid,u.sid,u.role,claim,size+1,offset,q);
        require(json!=null,404);
        if (claim!=null) require(raw.equals(context(u,claim,false)),412);
        var rows=mapper.readTree(json);
        var items=new ArrayList<JsonNode>();
        for (var item:rows) if (items.size()<size) items.add(item);
        var body=new LinkedHashMap<String,Object>();
        body.put("items",items);
        if (rows.size()>size) body.put("nextCursor",(offset+size)+"."+sign(scope+":"+(offset+size)));
        return new View(body,tag(u,claim==null?json:raw));
    }

    private static String text(JsonNode input,String field) {
        var v=input.path(field);
        require(v.isString(),400);
        String s=v.asString();
        require(!s.isBlank() && s.indexOf(0)<0 && s.length()<=2000
                && java.nio.charset.StandardCharsets.UTF_8.newEncoder().canEncode(s),400);
        return s;
    }
    private static final Pattern LINK=Pattern.compile("https://github[.]com/([a-zA-Z0-9-]{1,39}/[a-zA-Z0-9_.-]{1,100})/pull/([1-9][0-9]{0,18})");
    private long validate(JsonNode in,JsonNode c,boolean review) {
        if (review) {
            require(in.size()==5 && in.path("confirmed").isBoolean() && in.get("confirmed").asBoolean()
                    && in.path("compliant").isBoolean(),400);
            String decision=text(in,"decision");
            require(Set.of("accept","changes","reject").contains(decision),400);
            text(in,"summary");
            String[] findings=text(in,"findings").split("\\R",-1);
            require(findings.length==c.get("criteria").asInt(),400);
            for (int i=0;i<findings.length;i++) {
                String prefix=(i+1)+". ";
                require(findings[i].startsWith(prefix) && !findings[i].substring(prefix.length()).isBlank(),400);
            }
            require(c.has("number"),409);
            return c.get("number").asLong();
        }
        require(in.path("edition").isIntegralNumber() && in.get("edition").canConvertToInt()
                && in.get("edition").asInt()>0,400);
        require(in.size()==(in.has("previous")?7:5),400);
        if (in.has("previous")) {
            require(text(in,"previous").matches("[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}"),400);
            require(text(in,"updatedFrom").matches("[a-f0-9]{40}"),400);
        }
        for (var k:List.of("summary","tests","docs")) text(in,k);
        var m=LINK.matcher(text(in,"reference"));
        require(m.matches(),400);
        require(m.group(1).equalsIgnoreCase(c.get("name").asString()),409);
        try { return Long.parseLong(m.group(2)); }
        catch (NumberFormatException invalid) { throw new Failure(400); }
    }
    private String observe(JsonNode c,long number,boolean review) {
        var provider=providers.getIfAvailable();
        require(provider!=null,503);
        var e=Verification.observe(provider,c,number,review);
        var required=provider.policy(e.repository());
        var data=mapper.createObjectNode();
        data.put("repository",e.repository()).put("issue",e.issue()).put("pull",e.pull()).put("number",e.number())
            .put("author",e.author()).put("authorType",e.authorType()).put("head",e.head()).put("base",e.base())
            .put("baseRef",e.baseRef()).put("state",e.state()).put("draft",e.draft()).put("closingRelation",e.closingRelation())
            .put("closedIssue",e.closedIssue()).put("observedAt",e.observedAt().toString())
            .put("checks",Verification.checks(required,e));
        data.set("required",mapper.valueToTree(required));
        data.set("results",mapper.valueToTree(e.checks()));
        if (e.mergedAt()!=null) data.put("mergedAt",e.mergedAt().toString()).put("mergeSha",e.mergeSha());
        return mapper.writeValueAsString(data);
    }

    public View write(String token,UUID id,boolean review,JsonNode body,String expected,UUID key,UUID trace) {
        User u=user(token);
        require(u.role.equals(review?"Maintainer":"Hunter"),403);
        var target=new Target(review?"contribution.review":"contribution.submit",review?"attempt":"claim",id);
        Actor actor=new Actor(Kind.USER,u.uid,null);
        String raw=context(u,id,review);
        var c=mapper.readTree(raw);
        long number=validate(body,c,review);
        var fields=new TreeMap<String,Object>();
        for (String name:body.propertyNames()) {
            var value=body.get(name);
            fields.put(name,value.isString()?value.asString():value.toString());
        }
        fields.put("tag",expected);
        String digest;
        try { digest=Fingerprint.of(target,1,fields); }
        catch (IllegalArgumentException invalid) { throw new Failure(400); }
        boolean replay=Boolean.TRUE.equals(sql.queryForObject(
                "SELECT EXISTS(SELECT FROM command_receipt WHERE principal=? AND operation=? AND idem_key=?)",
                Boolean.class,actor.principal(),target.operation(),key));
        String evidence;
        if (replay) evidence=null;
        else {
            require(tag(u,raw).equals(expected),412);
            require(!review || id.toString().equals(c.path("latest").asString("")),412);
            try { evidence=observe(c,number,review); }
            catch (com.mergebase.repositories.application.Repositories.Failure f) {
                commands.record(actor,target,trace,Source.INTERNAL,Outcome.FAILURE);
                throw new Failure(switch(f.status) { case 410,429,503 -> f.status; default -> 502; });
            }
            catch (Failure f) {
                commands.record(actor,target,trace,Source.INTERNAL,Outcome.FAILURE);
                throw f;
            }
        }
        Result result;
        try {
            result=commands.execute(new Request(target,key,trace,Source.INTERNAL,digest),t->{
                require(Boolean.TRUE.equals(sql.queryForObject("SELECT contribution_actor(?,?,?,?)",
                        Boolean.class,proof,u.uid,u.sid,u.role)),403);
                context(u,id,review);
                return actor;
            },ref->{
                require(evidence!=null,409);
                int status=sql.queryForObject("SELECT contribution_apply(?,?,?,?,?,?::jsonb,?::jsonb,?::jsonb,?,?)",
                        Integer.class,proof,u.uid,u.sid,id,review,raw,mapper.writeValueAsString(body),evidence,ref,trace);
                require(status==200,status);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        String state=review?switch(body.get("decision").asString()) {
            case "accept" -> "accepted";
            case "changes" -> "changes";
            default -> "rejected";
        }:"submitted";
        return new View(Map.of("id",result.reference(),"version",1,review?"state":"status",state),
                tag(u,context(u,id,review)));
    }
}
