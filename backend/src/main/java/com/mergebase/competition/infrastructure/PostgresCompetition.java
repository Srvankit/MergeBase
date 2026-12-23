package com.mergebase.competition.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.competition.application.Competition;
import com.mergebase.identity.application.Identity;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;

@Service
final class PostgresCompetition implements Competition {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final String proof;

    PostgresCompetition(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private record Hunter(UUID uid,UUID sid) {}
    private Hunter hunter(String token) {
        var p=identity.resolve(token,false).orElseThrow(()->new Failure(401));
        var s=p.session();
        if (!"active".equals(s.status()) || !"Hunter".equals(s.active()) || !s.roles().contains("Hunter"))
            throw new Failure(403);
        return new Hunter(s.accountId(),p.sessionId());
    }
    private String sign(String scope) { return identity.csrf("competition.v1:"+scope); }
    private View view(String scope,Object body) {
        return new View(body,"\""+sign(scope+":"+mapper.writeValueAsString(body))+"\"");
    }
    private String snapshot(Hunter h,UUID bid,boolean write) {
        var data=sql.queryForObject("SELECT competition_check(?,?,?,?,?)::text",String.class,
                proof,h.uid,h.sid,bid,write);
        if (data==null) throw new Failure(404);
        return data;
    }
    private String tag(Hunter h,UUID bid,String snap) {
        return "\""+sign(h.uid+":"+bid+":"+snap)+"\"";
    }
    public View eligibility(String token,UUID bid) {
        Hunter h=hunter(token);
        String raw=snapshot(h,bid,false);
        var s=mapper.readTree(raw);
        int cap=s.get("capacity").asInt(),reserved=s.get("reserved").asInt();
        String code;
        if (s.has("claim")) code="participating";
        else if ("waiting".equals(s.path("state").asString(""))) code="waiting";
        else if (!s.get("ready").asBoolean()) code="restricted";
        else if (s.has("entry")) code="offer";
        else if (cap>0 && (s.get("waiting").asBoolean() || reserved>0 || s.get("participants").asInt()>=cap)) code="queue";
        else code=s.get("busy").asBoolean()?"limit":"available";
        var body=new LinkedHashMap<String,Object>();
        body.put("allowed",Set.of("available","offer","queue").contains(code));
        body.put("code",code);
        body.put("edition",s.get("edition"));
        body.put("expiresAt",s.has("expiresAt")?s.get("expiresAt"):s.get("deadline"));
        return new View(body,tag(h,bid,raw));
    }

    public View participate(String token,UUID bid,String action,long edition,String expected,UUID key,UUID trace) {
        Hunter h=hunter(token);
        var target=new Target("competition."+action,"bounty",bid);
        String digest=Fingerprint.of(target,1,Map.of("edition",edition,"tag",expected));
        Result receipt;
        try {
            receipt=commands.execute(new Request(target,key,trace,Source.INTERNAL,digest),t->{
                if (!Boolean.TRUE.equals(sql.queryForObject("SELECT competition_actor(?,?,?)",Boolean.class,proof,h.uid,h.sid)))
                    throw new Failure(403);
                return new Actor(Kind.USER,h.uid,null);
            },ref->{
                String snap=snapshot(h,bid,true);
                if (!expected.equals(tag(h,bid,snap)) || mapper.readTree(snap).get("edition").asLong()!=edition)
                    throw new Failure(412);
                int status=sql.queryForObject("SELECT competition_transition(?,?,?,?,?,?,?,?::jsonb)",Integer.class,
                        proof,h.uid,h.sid,bid,action,ref,trace,snap);
                if (status!=200) throw new Failure(status);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        var rows=fetch(h,bid,receipt.reference(),Map.of("limit",1,"offset",0));
        if (rows.isEmpty()) throw new Failure(404);
        return view(h.uid.toString(),rows.get(0));
    }
    private JsonNode fetch(Hunter h,UUID bid,UUID ref,Map<String,Object> opts) {
        var data=sql.queryForObject("SELECT competition_page(?,?,?,?,?,?::jsonb)::text",String.class,
                proof,h.uid,h.sid,bid,ref,mapper.writeValueAsString(opts));
        if (data==null) throw new Failure(404);
        return mapper.readTree(data);
    }
    public View page(String token,UUID bid,Map<String,String> params) {
        Hunter h=hunter(token);
        String filter=params.get("filter"),limit=params.getOrDefault("limit","20"),
                sort=params.getOrDefault("sort","newest"),q=params.getOrDefault("q","");
        if (!limit.matches("[1-9][0-9]?|100") || !Set.of("oldest","newest").contains(sort)
                || !q.matches("[a-fA-F0-9-]{0,120}") || filter!=null &&
                !filter.matches(bid==null?"active|submitted|withdrawn|expired|accepted|left|waiting|offered":"waiting|offered"))
            throw new Failure(400);
        String scope=h.uid+":"+bid+":"+limit+":"+filter+":"+sort+":"+q;
        int offset=0,size=Integer.parseInt(limit);
        if (params.containsKey("cursor")) {
            String cursor=params.get("cursor");
            if (!cursor.matches("[1-9][0-9]{0,8}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
            offset=Integer.parseInt(cursor.substring(0,cursor.indexOf('.')));
            if (!cursor.equals(offset+"."+sign(scope+":"+offset))) throw new Failure(400);
        }
        var opts=new HashMap<String,Object>();
        opts.put("limit",size);
        opts.put("offset",offset);
        opts.put("sort",sort);
        opts.put("q",q.toLowerCase(Locale.ROOT));
        if (filter!=null) opts.put("filter",filter);
        var rows=fetch(h,bid,null,opts);
        var body=new LinkedHashMap<String,Object>();
        var items=new ArrayList<JsonNode>();
        for (var row:rows) if (items.size()<size) items.add(row);
        body.put("items",items);
        if (rows.size()>size) body.put("nextCursor",(offset+size)+"."+sign(scope+":"+(offset+size)));
        return view(scope,body);
    }

    private record Job(UUID uid,UUID bid,String action,UUID ref) {}
    public int sweep() {
        var jobs=sql.query("SELECT * FROM competition_jobs(?)",(rs,n)->new Job(rs.getObject(1,UUID.class),
                rs.getObject(2,UUID.class),rs.getString(3),rs.getObject(4,UUID.class)),proof);
        int changed=0;
        for (var job:jobs) {
            int status=sql.queryForObject("SELECT competition_transition(?,?,NULL,?,?,?,?,NULL)",Integer.class,
                    proof,job.uid,job.bid,job.action,job.ref,UUID.randomUUID());
            if (status==200) changed++;
        }
        return changed;
    }
}
