package com.mergebase.learning.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.learning.application.Learning;
import com.mergebase.learning.domain.Submission;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;

@Service
final class PostgresLearning implements Learning {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;

    PostgresLearning(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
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

    private Subject subject(String token) {
        var principal=identity.resolve(token,false).orElseThrow(() -> new Failure(401));
        var session=principal.session();
        if (!"active".equals(session.status()) || !"Learner".equals(session.active())
                || !session.roles().contains("Learner")) throw new Failure(403);
        return new Subject(session.accountId(),principal.sessionId());
    }

    private String snapshot(Subject s) {
        return sql.queryForObject("SELECT education_snapshot(?,?,?)",String.class,proof,s.user,s.session);
    }

    private View view(Object body,String revision) {
        String representation=identity.csrf("learning.body:"+mapper.writeValueAsString(body));
        String signature=identity.csrf("learning.tag:"+revision+":"+representation);
        return new View(body,"\""+representation+"."+signature+"\"");
    }

    private void requireCurrent(String tag,String revision) {
        if (!tag.matches("\"[A-Za-z0-9_-]{43}[.][A-Za-z0-9_-]{43}\"")
                || !tag.substring(45,88).equals(identity.csrf("learning.tag:"+revision+":"+tag.substring(1,44))))
            throw new Failure(412);
    }

    private record Query(String search,String kinds,String editions,boolean newest,int limit) {
        static Query parse(Map<String,String> fields) {
            String sort=fields.getOrDefault("sort","newest");
            String size=fields.getOrDefault("limit","20");
            String q=fields.getOrDefault("q","");
            String filter=fields.getOrDefault("filter","");
            if (!Set.of("newest","oldest").contains(sort) || !size.matches("[1-9][0-9]?|100")
                    || q.length()>120 || q.chars().anyMatch(Character::isISOControl) || filter.length()>512)
                throw new Failure(400);
            var values=new HashMap<String,String>();
            if (!filter.isEmpty()) for (String pair:filter.split("&",-1)) {
                var field=pair.split("=",-1);
                if (field.length!=2 || values.putIfAbsent(field[0],field[1])!=null) throw new Failure(400);
                for (String value:field[1].split(",",-1)) {
                    boolean valid=switch(field[0]) {
                        case "kind" -> Set.of("path","module","lesson","assessment","practice").contains(value);
                        case "edition" -> value.matches("[1-9][0-9]{0,9}") && Long.parseLong(value)<=Integer.MAX_VALUE;
                        default -> false;
                    };
                    if (!valid) throw new Failure(400);
                }
            }
            return new Query(q.strip().replaceAll("\\s+"," "),values.get("kind"),values.get("edition"),
                    sort.equals("newest"),Integer.parseInt(size));
        }
    }

    private List<JsonNode> rows(Subject s,UUID target,Query q,int offset) {
        return sql.query("SELECT * FROM education_page(?,?,?,?,?,?,?,?,?,?)",
                (r,n) -> mapper.readTree(r.getString(1)),proof,s.user,s.session,target,
                q.search,q.kinds,q.editions,q.newest,q.limit+1,offset);
    }

    public View page(String token,Map<String,String> fields) {
        var q=Query.parse(fields);
        return tx.execute(status -> {
            var viewer=token==null?new Subject(null,null):subject(token);
            String revision=snapshot(viewer);
            String binding="learning.cursor:"+revision+":"+mapper.writeValueAsString(q)+":";
            long now=Instant.now().getEpochSecond();
            String cursor=fields.get("cursor");
            int offset=0;
            if (cursor!=null) {
                if (!cursor.matches("[1-9][0-9]{0,8}[.][0-9]{10}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
                var parts=cursor.split("[.]");
                if (Long.parseLong(parts[1])<=now || !identity.csrf(binding+parts[0]+"."+parts[1]).equals(parts[2]))
                    throw new Failure(400);
                offset=Integer.parseInt(parts[0]);
            }
            var items=rows(viewer,null,q,offset);
            if (!revision.equals(snapshot(viewer))) throw new Failure(400);
            var body=new LinkedHashMap<String,Object>();
            body.put("items",items.subList(0,Math.min(items.size(),q.limit)));
            if (items.size()>q.limit) {
                String next=(offset+q.limit)+"."+(now+300);
                body.put("nextCursor",next+"."+identity.csrf(binding+next));
            }
            return view(body,revision);
        });
    }

    private UUID target(Subject s,Submission input) {
        UUID id=sql.queryForObject("SELECT education_target(?,?,?,?,?,?)",UUID.class,
                proof,s.user,s.session,input.id(),input.edition(),input.action());
        if (id==null) throw new Failure(404);
        return id;
    }

    public View change(String token,String route,Map<String,Object> fields,String tag,UUID key,UUID trace) {
        Submission input;
        try { input=Submission.parse(route,fields); }
        catch (IllegalArgumentException invalid) { throw new Failure(400); }
        var operation=new Target("learning."+input.action(),"content",input.id());
        String payload=mapper.writeValueAsString(input.data());
        String digest=Fingerprint.of(operation,input.edition(),
                Map.of("payload",identity.csrf("learning.payload:"+payload),"tag",tag));
        try {
            commands.execute(new Request(operation,key,trace,Source.INTERNAL,digest),t -> {
                var viewer=subject(token);
                target(viewer,input);
                return new Actor(Kind.USER,viewer.user,null);
            },ref -> {
                var viewer=subject(token);
                UUID id=target(viewer,input);
                requireCurrent(tag,snapshot(viewer));
                int result=sql.queryForObject("SELECT education_mutate(?,?,?,?,?,?,?::jsonb,?)",Integer.class,
                        proof,viewer.user,viewer.session,id,input.edition(),input.action(),payload,trace);
                if (result!=200) throw new Failure(result);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        // Receipts contain no answer data. Resolve the current permitted projection even on replay.
        return tx.execute(status -> {
            var viewer=subject(token);
            UUID id=target(viewer,input);
            var items=rows(viewer,id,new Query("",null,null,true,1),0);
            if (items.isEmpty()) throw new Failure(404);
            return view(items.getFirst(),snapshot(viewer));
        });
    }
}
