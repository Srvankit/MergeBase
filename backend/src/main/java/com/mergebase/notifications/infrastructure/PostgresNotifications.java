package com.mergebase.notifications.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.notifications.application.Notifications;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.*;
import tools.jackson.databind.node.ObjectNode;

@Service
final class PostgresNotifications implements Notifications {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final String proof;

    PostgresNotifications(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        proof=env.getProperty("MB_IDENTITY_PROOF","");
    }

    private Identity.Principal member(String token) {
        return identity.resolve(token,false).orElseThrow(()->new Failure(401));
    }
    private String tag(String scope) { return "\""+identity.csrf("notifications.v1:"+scope)+"\""; }
    private static void require(boolean valid) { if (!valid) throw new Failure(400); }
    private static UUID id(String value) {
        try { return Request.parseKey(value); }
        catch (IllegalArgumentException invalid) { throw new Failure(400); }
    }
    private static final Set<String> FILTERS=Set.of("all","archived","unread","Marketplace","Funding","Claims",
            "Reviews","Governance","Learning","Practice","Achievements","Organization","Recruitment");
    private JsonNode page(Identity.Principal p,UUID focus,String scope,String words,String facet,
                          boolean newest,int limit,int offset,boolean writing) {
        String raw=sql.queryForObject("SELECT notice_page(?,?,?,?,?,?,?,?,?,?,?)::text",String.class,
                proof,p.session().accountId(),p.sessionId(),focus,scope,words,facet,newest,limit,offset,writing);
        if (raw==null) throw new Failure(403);
        var snapshot=mapper.readTree(raw);
        if (snapshot.path("revision").isNull()) throw new Failure(404);
        return snapshot;
    }
    private String validator(Identity.Principal p,String scope,UUID focus,JsonNode page) {
        return tag(p.sessionId()+":"+scope+":"+focus+":"+page.get("revision").asString());
    }
    public View read(String token,String op,UUID focus,Map<String,String> q) {
        if ("spec".equals(op)) {
            String spec=sql.queryForObject("SELECT notice_spec(?)::text",String.class,focus);
            if (spec==null) throw new Failure(404);
            return new View(mapper.readTree(spec),tag(focus+":"+spec));
        }
        var p=member(token);
        String facet=q.getOrDefault("filter","all"),sort=q.getOrDefault("sort","newest");
        String words=q.getOrDefault("q",""),size=q.getOrDefault("limit","20");
        require(size.matches("[1-9][0-9]?|100") && words.length()<=200 && !words.contains("\0")
                && Set.of("newest","oldest").contains(sort));
        int limit=Integer.parseInt(size),offset=0;
        String scope="bulk";
        if (facet.startsWith("id=")) focus=id(facet.substring(3));
        if (focus!=null) scope="item";
        else if (facet.equals("preferences")) scope="preferences";
        if (!scope.equals("bulk")) facet="all";
        require(FILTERS.contains(facet));
        String binding=mapper.writeValueAsString(Arrays.asList(p.sessionId(),scope,focus,words,facet,sort,limit));
        String cursor=q.get("cursor");
        if (cursor!=null) {
            require(cursor.matches("[1-9][0-9]{0,8}[.][A-Za-z0-9_-]{43}"));
            offset=Integer.parseInt(cursor.substring(0,cursor.indexOf('.')));
        }
        var result=page(p,focus,scope,words,facet,sort.equals("newest"),limit,offset,false);
        String key=binding+":"+result.get("pageRevision").asString()+":";
        if (cursor!=null && !cursor.equals(offset+"."+identity.csrf(key+offset))) throw new Failure(400);
        var items=result.get("items");
        if ("destination".equals(op)) {
            if (items.isEmpty()) throw new Failure(404);
            String role=items.get(0).get("role").asString().toLowerCase(Locale.ROOT);
            if (!Set.of("hunter","company","maintainer","learner","funder").contains(role)) throw new Failure(403);
            return new View(Map.of("path","/workspace/"+role),tag(binding+key));
        }
        var body=mapper.createObjectNode();
        body.set("unread",result.get("unread"));
        body.set("preferences",result.get("preferences"));
        var out=body.putArray("items");
        for (var item:items) {
            if (out.size()==limit) {
                body.put("nextCursor",(offset+limit)+"."+identity.csrf(key+(offset+limit)));
                break;
            }
            out.add(item);
        }
        return new View(body,validator(p,scope,focus,result));
    }

    private static Map<String,Object> preferences(JsonNode input) {
        require(input.size()==9 && input.path("muted").isArray());
        Map<String,Object> fields=new TreeMap<>();
        var muted=new TreeSet<String>();
        for (var category:input.path("muted")) {
            require(category.isString() && Set.of("Learning","Practice","Achievements","Organization")
                    .contains(category.asString()) && muted.add(category.asString()));
        }
        fields.put("muted",muted);
        for (String key:List.of("quiet","email","push","reduce")) {
            require(input.path(key).isBoolean());
            fields.put(key,input.get(key).asBoolean());
        }
        for (String key:List.of("from","until","digest","zone")) {
            require(input.path(key).isString());
            String value=input.get(key).asString();
            require(switch(key) {
                case "digest" -> Set.of("Off","Daily","Weekly").contains(value);
                case "zone" -> Set.of("UTC","Asia/Kolkata","Europe/London","America/New_York","Asia/Tokyo","Australia/Sydney").contains(value);
                default -> value.matches("([01][0-9]|2[0-3]):[0-5][0-9]");
            });
            fields.put(key,value);
        }
        return fields;
    }
    public View write(String token,Command command) {
        var p=member(token);
        UUID uid=p.session().accountId();
        JsonNode input=command.input();
        require(input!=null && input.isObject());
        boolean prefs="preferences".equals(command.operation());
        String op=prefs?"preferences":input.path("action").asString("");
        boolean bulk="readAll".equals(op);
        if (!prefs) {
            require(input.size()==2);
            if (bulk) require(input.path("confirmed").isBoolean() && input.get("confirmed").asBoolean());
            else require(Set.of("archive","restore","read","unread").contains(op) && input.path("id").isString());
        }
        UUID focus=bulk||prefs?null:id(input.get("id").asString());
        String scope=prefs?"preferences":bulk?"bulk":"item";
        String payload=mapper.writeValueAsString(prefs?preferences(input):Map.of());
        var target=new Target("notification."+op.toLowerCase(Locale.ROOT),"notification",focus==null?uid:focus);
        var request=new Request(target,command.key(),command.trace(),Source.INTERNAL,
                Fingerprint.of(target,1,Map.of("input",payload,"tag",command.expected())));
        var before=new AtomicReference<JsonNode>();
        try {
            var receipt=commands.execute(request,t->{
                before.set(page(p,focus,scope,"","all",true,1,0,true));
                return new Actor(Kind.USER,uid,null);
            },ref->{
                if (!validator(p,scope,focus,before.get()).equals(command.expected())) throw new Failure(412);
                if (!Boolean.TRUE.equals(sql.queryForObject("SELECT notice_write(?,?,?,?,?,?,?::jsonb,?)",
                        Boolean.class,proof,uid,p.sessionId(),focus,op,before.get().get("revision").asString(),
                        payload,command.trace()))) throw new Failure(412);
            });
            if (prefs) {
                var now=page(p,null,scope,"","all",true,1,0,false);
                return new View(now.get("preferences"),validator(p,scope,null,now));
            }
            return new View(Map.of("id",receipt.reference(),"version",1,"status",op),tag(receipt.reference().toString()));
        } catch (Conflict duplicate) { throw new Failure(409); }
    }

    // Seek past unresolved rows, including across batches. Restart repeats only unreceipted work.
    private java.time.OffsetDateTime since;
    private UUID last;
    public synchronized int project() {
        var jobs=sql.queryForList("""
            SELECT id,created_at FROM outbox o WHERE event_type NOT IN ('audit.recorded.v1','notification.changed.v1')
              AND NOT EXISTS(SELECT FROM consumer_receipt r WHERE r.event_id=o.id AND consumer='notifications.projector.v1')
              AND (?::uuid IS NULL OR (created_at,id)>(?,?)) ORDER BY created_at,id LIMIT 16
            """,last,since,last);
        boolean deferred=false;
        for (var job:jobs) {
            last=(UUID)job.get("id");
            since=((java.sql.Timestamp)job.get("created_at")).toInstant().atOffset(java.time.ZoneOffset.UTC);
            try {
                String outcome=sql.queryForObject("SELECT notice_project(?,?)",String.class,proof,last);
                if ("unavailable".equals(outcome) || "unresolved".equals(outcome)) deferred=true;
            } catch (org.springframework.dao.DataAccessException failure) {
                LOG.warn("Notification projection unresolved, retry on subsequent sweep");
            }
        }
        if (deferred) LOG.debug("Notification source or authority unavailable, deferred");
        if (jobs.size()<16) { last=null; since=null; }
        return jobs.size();
    }
    private static final org.slf4j.Logger LOG=org.slf4j.LoggerFactory.getLogger(PostgresNotifications.class);
}
