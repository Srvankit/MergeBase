package com.mergebase.admin.infrastructure;

import com.mergebase.admin.application.StaffAccess;
import com.mergebase.admin.domain.ReportPolicy;
import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Service
final class Operators implements StaffAccess {
    private final com.mergebase.contributions.application.CandidateEvidence candidates;
    private final tools.jackson.databind.ObjectMapper mapper;
    private final StaffGateway gateway;
    private final JdbcTemplate sql;
    private final Commands commands;
    private final TransactionTemplate tx;
    private record AuthorityRow(UUID id,long epoch) {
        Actor actor() { return new Actor(Kind.OPERATOR,id,null); }
    }

    Operators(StaffGateway gateway,JdbcTemplate sql,Commands commands,PlatformTransactionManager manager,
              com.mergebase.contributions.application.CandidateEvidence candidates,tools.jackson.databind.ObjectMapper mapper) {
        this.candidates=candidates;
        this.mapper=mapper;
        this.gateway=gateway;
        this.sql=sql;
        this.commands=commands;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(6);
        if (enabled()) {
            try { live(gateway.credential(),false); }
            catch (RuntimeException unavailable) { throw new IllegalStateException("Operator storage verification failed"); }
        }
    }

    public boolean enabled() { return gateway.enabled(); }
    public String origin() { return gateway.origin; }
    public String staffCsrf(String cookie) {
        gateway.staff(cookie);
        return gateway.bind("csrf:staff:"+cookie);
    }
    public String sessionCsrf(String token) { return gateway.bind("csrf:session:"+token); }

    private String digest(String token) {
        if (token==null) return null;
        if (!token.matches("[A-Za-z0-9_-]{43}")) throw new Denied(401);
        return gateway.bind("session:"+token);
    }

    private Optional<Principal> live(String token,boolean touch) {
        if (!enabled() || token==null) return Optional.empty();
        return sql.query("SELECT * FROM ops_live(?,?,?)",(r,n) -> {
            var areas=ReportPolicy.areas(r.getString("role_label"));
            if (areas.isEmpty()) throw new Denied(403);
            var operator=new Operator(r.getObject("uid",UUID.class),areas,
                    r.getTimestamp("deadline").toInstant(),r.getTimestamp("mfa").toInstant());
            return new Principal(r.getObject("sid",UUID.class),r.getLong("epoch"),operator);
        },gateway.proof,digest(token),touch).stream().findFirst();
    }

    public Principal resolve(String token) { return live(token,false).orElseThrow(() -> new Denied(401)); }

    private AuthorityRow authority(StaffGateway.Staff staff) {
        if (!staff.expires().isAfter(Instant.now())) throw new Denied(401);
        return sql.query("SELECT * FROM ops_staff(?,?,?)",(r,n) -> {
            if (!staff.expires().isAfter(Instant.now()) || ReportPolicy.areas(r.getString(3)).isEmpty()) throw new Denied(401);
            return new AuthorityRow(r.getObject(1,UUID.class),r.getLong(2));
        },gateway.proof,staff.subject(),staff.enrollment()).stream().findFirst().orElseThrow(() -> new Denied(401));
    }

    private Actor current(StaffGateway.Staff staff,AuthorityRow expected,String previous) {
        if (!authority(staff).equals(expected)) throw new Denied(401);
        if (previous!=null && !resolve(previous).operator().operatorId().equals(expected.id())) throw new Denied(403);
        return expected.actor();
    }

    private Result execute(Target target,UUID key,UUID correlation,long epoch,Map<String,?> fields,
                           Authority check,LocalWrite effect) {
        try {
            return commands.execute(new Request(target,key,correlation,Source.INTERNAL,
                    Fingerprint.of(target,epoch,fields)),check,effect);
        } catch (Conflict duplicate) { throw new Denied(409); }
    }

    private String nonce(StaffGateway.Staff staff,UUID cid,String previous) {
        return gateway.bind("challenge:"+staff.binding()+":"+staff.enrollment()+":"+cid+":"+digest(previous));
    }

    private Timestamp challengeRow(AuthorityRow op,UUID id,String nonce,String previous,boolean create) {
        var deadline=sql.queryForObject("SELECT ops_challenge(?,?,?,?,?,?,?)",Timestamp.class,
                gateway.proof,op.id(),op.epoch(),id,gateway.bind("nonce:"+nonce),digest(previous),create);
        if (deadline==null) throw new Denied(410);
        return deadline;
    }

    public Redirect challenge(String cookie,String previous,String path,UUID key,UUID correlation) {
        var staff=gateway.staff(cookie);
        var op=authority(staff);
        if (!path.equals("/admin") && ReportPolicy.areas("Restricted Superadmin").stream()
                .noneMatch(area -> path.equals("/admin/"+area))) throw new Denied(400);
        var target=new Target("operator.challenge","operator",op.id());
        var result=execute(target,key,correlation,op.epoch(),Map.of("binding",staff.binding(),"path",path,
                "context",previous==null?"login":digest(previous)),
                t -> current(staff,op,previous),id -> challengeRow(op,id,nonce(staff,id,previous),previous,true));
        var cid=result.reference();
        var nonce=nonce(staff,cid,previous);
        var deadline=challengeRow(op,cid,nonce,previous,false).toInstant();
        return new Redirect(gateway.issuer+"/challenge?challenge="+cid+"&nonce="+nonce,
                staff.expires().isBefore(deadline)?staff.expires():deadline);
    }

    public Issued verify(String cookie,String previous,UUID cid,String assertion,UUID key,UUID correlation) {
        if (org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Independent operator reservation required");
        var staff=gateway.staff(cookie);
        var op=authority(staff);
        var nonce=nonce(staff,cid,previous);
        var assurance=gateway.verify(staff,cid,nonce,assertion);
        if (!Boolean.TRUE.equals(sql.queryForObject("SELECT ops_reserve(?,?,?,?,?)",Boolean.class,
                gateway.proof,op.id(),op.epoch(),cid,gateway.bind("nonce:"+nonce)))) throw new Denied(401);
        String token=gateway.credential();
        var target=new Target("operator.verify","challenge",cid);
        var result=execute(target,key,correlation,op.epoch(),Map.of("challenge",cid),
                t -> current(staff,op,previous),ref -> {
                    UUID session=sql.queryForObject("SELECT ops_issue(?,?,?,?,?,?,?,?,?)",UUID.class,
                            gateway.proof,op.id(),op.epoch(),cid,digest(previous),digest(token),
                            Timestamp.from(assurance.verified()),gateway.freshness,Timestamp.from(assurance.deadline()));
                    if (session==null) throw new Denied(401);
                    commands.appendAtomic(op.actor(),new Target(previous==null?"operator.issue":"operator.rotate",
                            "operator_session",session),correlation);
                });
        if (result.replay()) throw new Denied(409);
        return new Issued(resolve(token).operator(),token);
    }

    public Receipt logout(String token,UUID key,UUID correlation) {
        var before=resolve(token);
        var actor=new Actor(Kind.OPERATOR,before.operator().operatorId(),null);
        var target=new Target("operator.logout","operator_session",before.sessionId());
        var result=execute(target,key,correlation,before.epoch(),Map.of("confirmed",true),t -> {
            var locked=resolve(token);
            if (!locked.sessionId().equals(before.sessionId()) || !locked.operator().operatorId().equals(actor.identity()))
                throw new Denied(403);
            return actor;
        },ref -> {
            if (!Boolean.TRUE.equals(sql.queryForObject("SELECT ops_exit(?,?)",Boolean.class,gateway.proof,digest(token))))
                throw new Denied(401);
            commands.appendAtomic(actor,new Target("operator.revoke","operator_session",before.sessionId()),correlation);
        });
        return new Receipt(result.reference(),1,"revoked");
    }

    public Principal read(String token,String area,UUID correlation) {
        var principal=tx.execute(status -> {
            var p=resolve(token);
            if (area!=null && !p.operator().capabilities().contains(area)) return p;
            return live(token,true).orElseThrow(() -> new Denied(401));
        });
        if (area!=null && !principal.operator().capabilities().contains(area)) {
            commands.record(new Actor(Kind.OPERATOR,principal.operator().operatorId(),null),
                    new Target("operator.report","operator_session",principal.sessionId()),correlation,
                    Source.INTERNAL,Outcome.DENIED);
            throw new Denied(403);
        }
        return principal;
    }

    public Object reports(String token,String area,UUID target) {
        var result=sql.queryForObject("SELECT notice_report(?,?,?,?,false)::text",String.class,
                gateway.proof,digest(token),area,target);
        if (result==null) throw new Denied(403);
        return mapper.readTree(result);
    }

    public Receipt inspect(String token,String area,UUID target,String reason,String tag,UUID key,UUID trace) {
        var p=resolve(token);
        var action=new Target("operator.inspect",area,target);
        String hash=Fingerprint.of(action,p.epoch(),Map.of("reason",bodyDigest(reason),"validator",tag));
        var snapshot=new java.util.concurrent.atomic.AtomicReference<String>();
        try {
            var receipt=commands.execute(new Request(action,key,trace,Source.INTERNAL,hash),ignored->{
                var current=resolve(token);
                if (!p.sessionId().equals(current.sessionId()) || !current.operator().capabilities().contains(area))
                    throw new Denied(403);
                String raw=sql.queryForObject("SELECT notice_report(?,?,?,?,true)::text",String.class,
                        gateway.proof,digest(token),area,target);
                if (raw==null || mapper.readTree(raw).isEmpty()) throw new Denied(403);
                snapshot.set(UUID.nameUUIDFromBytes((area+mapper.readTree(raw)).getBytes(
                        java.nio.charset.StandardCharsets.UTF_8)).toString());
                return new Actor(Kind.OPERATOR,p.operator().operatorId(),null);
            },ignored->{
                if (!tag.equals("\""+snapshot.get()+"\"")) throw new Denied(412);
            });
            return new Receipt(receipt.reference(),1,"inspected");
        } catch (Conflict duplicate) { throw new Denied(409); }
    }

    public Receipt financial(String token,String task,UUID target,String reason,String tag,UUID key,UUID trace,String assertion) {
        if (!Set.of("acknowledge","reserve").contains(task)) throw new Denied(403);
        return decide(token,task,target,Map.of("reason",reason),tag,key,trace,assertion);
    }

    static String bodyDigest(String data) {
        try {
            return HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256")
                    .digest(data.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }

    // Owner-controlled internal caller only for resolve/release. No HTTP task selector.
    Receipt decide(String token,String task,UUID target,Map<String,?> body,String tag,UUID key,UUID trace,String assertion) {
        var principal=resolve(token);
        var op=principal.operator().operatorId();
        if (!Set.of("resolve","release","reserve","acknowledge").contains(task)) throw new Denied(403);
        String resource=switch(task) {
            case "resolve" -> "bounty";
            case "release" -> "claim";
            case "reserve" -> "settlement";
            default -> "dispute";
        };
        var action=new Target("resolution."+task,resource,target);
        String data=mapper.writeValueAsString(new TreeMap<>(body));
        String hash=Fingerprint.of(action,principal.epoch(),Map.of("tag",tag,"body",bodyDigest(data)));
        var att=mapper.writeValueAsString(gateway.decision(assertion,task,principal.sessionId(),hash,key));
        var actor=new Actor(Kind.OPERATOR,op,null);
        Authority guard=t->{
            var locked=sql.queryForObject("SELECT resolution_authority(?,?,?,?::jsonb)",UUID.class,
                    gateway.proof,digest(token),task,att);
            if (!op.equals(locked)) throw new Denied(403);
            return actor;
        };
        guard.lockAndAuthorize(action);
        java.util.function.BooleanSupplier recorded=()->Boolean.TRUE.equals(sql.queryForObject(
            "SELECT EXISTS(SELECT FROM command_receipt WHERE principal=? AND operation=? AND idem_key=?)",
            Boolean.class,actor.principal(),action.operation(),key));
        UUID bid=task.equals("reserve")?sql.queryForObject("SELECT resolution_bounty(?,?)",UUID.class,gateway.proof,target):target;
        if (bid==null) throw new Denied(404);
        boolean needsProof=task.equals("reserve") || task.equals("resolve");
        Instant seen=needsProof?candidates.verifyUnlessRecorded(bid,tag,recorded):null;
        try {
            var result=commands.execute(new Request(action,key,trace,Source.INTERNAL,hash),guard,ref->{
                // Only B01 can return a replay after authorization and digest checks.
                if (needsProof && seen==null) throw new Denied(412);
                int status=sql.queryForObject("SELECT resolution_command(?,?,?,?,?::jsonb,?,?::jsonb,?,?,?)",
                        Integer.class,gateway.proof,digest(token),task,target,att,tag,data,
                        seen==null?null:Timestamp.from(seen),ref,trace);
                if (status!=200) throw new Denied(status);
            });
            return new Receipt(result.reference(),1,switch(task) {
                case "reserve" -> "authorized";
                case "resolve" -> "resolved";
                case "release" -> "released";
                default -> "acknowledged";
            });
        } catch (Conflict duplicate) { throw new Denied(409); }
    }

    public void denied(UUID correlation) {
        commands.record(new Actor(Kind.SYSTEM,null,null),new Target("operator.denied","request",UUID.randomUUID()),
                correlation,Source.INTERNAL,Outcome.DENIED);
    }
}
