package com.mergebase.organizations.infrastructure;

import com.mergebase.audit.application.Commands;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.identity.application.Identity;
import com.mergebase.organizations.application.Companies;
import com.mergebase.organizations.application.TenantAccess;
import com.mergebase.organizations.domain.Company;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import tools.jackson.databind.ObjectMapper;

@Service
final class PostgresCompanies implements Companies,TenantAccess {
    private final Identity identity;
    private final Commands commands;
    private final JdbcTemplate sql;
    private final ObjectMapper mapper;
    private final TransactionTemplate tx;
    private final String proof;
    private final String cursorKey;
    private final int attempts;

    PostgresCompanies(Identity identity,Commands commands,JdbcTemplate sql,ObjectMapper mapper,
                      PlatformTransactionManager manager,Environment env) {
        this.identity=identity;
        this.commands=commands;
        this.sql=sql;
        this.mapper=mapper;
        tx=new TransactionTemplate(manager);
        tx.setTimeout(6);
        proof=env.getProperty("MB_IDENTITY_PROOF","");
        cursorKey=cursorKey(env);
        attempts=env.getProperty("mergebase.delivery.attempts",Integer.class,5);
    }

    // Single-instance local/test fallback. No participant or database secret doubles as a signing key.
    static String cursorKey(Environment env) {
        String value=env.getProperty("MB_COMPANY_CURSOR_KEY");
        if (value==null && env.matchesProfiles("local","test")) {
            byte[] bytes=new byte[32];
            new java.security.SecureRandom().nextBytes(bytes);
            return Base64.getEncoder().encodeToString(bytes);
        }
        if (value==null || !value.matches("[a-zA-Z0-9+/]{43}=")
                || !Base64.getEncoder().encodeToString(Base64.getDecoder().decode(value)).equals(value)
                || value.equals(env.getProperty("MB_IDENTITY_PROOF"))
                || value.equals(env.getProperty("MB_OPERATOR_PROOF"))
                || value.equals(env.getProperty("MB_DB_PASSWORD")))
            throw new IllegalStateException("Invalid company cursor configuration");
        return value;
    }

    private record Subject(UUID user,UUID session) {}

    private Subject subject(String token) {
        var principal=identity.resolve(token,false).orElseThrow(() -> new Failure(401));
        var session=principal.session();
        if (!"active".equals(session.status()) || !"Company".equals(session.active())
                || !session.roles().contains("Company")) throw new Failure(403);
        return new Subject(session.accountId(),principal.sessionId());
    }

    private String snapshot(Subject viewer) {
        return sql.queryForObject("SELECT company_snapshot(?,?,?)",String.class,proof,viewer.user(),viewer.session());
    }

    // The signed collection revision is shared across pages. Each representation has its own strong tag.
    private <T> View<T> view(T body,String revision) {
        String representation=identity.csrf("company.body:"+mapper.writeValueAsString(body));
        String signature=identity.csrf("company.tag:"+revision+":"+representation);
        return new View<>(body,"\""+representation+"."+signature+"\"");
    }

    private void requireCurrent(String tag,String revision) {
        if (!tag.matches("\"[A-Za-z0-9_-]{43}[.][A-Za-z0-9_-]{43}\"")
                || !tag.substring(45,88).equals(identity.csrf("company.tag:"+revision+":"+tag.substring(1,44))))
            throw new Failure(412);
    }

    public View<Company> published(String slug) {
        if (slug.length()>100 || !slug.matches("[a-z0-9]+(-[a-z0-9]+)*")) throw new Failure(400);
        return sql.query("SELECT * FROM public_company(?)",(r,n) ->
                view(mapper.readValue(r.getString("body"),Company.class),slug+":"+r.getLong("rev")),slug)
                .stream().findFirst().orElseThrow(() -> new Failure(404));
    }

    public View<Page> seats(String token,Map<String,String> fields) {
        var query=SeatQuery.parse(fields);
        return tx.execute(status -> {
            var viewer=subject(token);
            var revision=snapshot(viewer);
            var now=Instant.now();
            int offset=query.offset(cursorKey,revision,now);
            var rows=sql.query("SELECT * FROM company_page(?,?,?,?,?,?,?,?,?)",(r,n) -> {
                String members=r.getString("roster");
                return new Seat(r.getObject("org",UUID.class),r.getString("label"),r.getString("seat_role"),
                        r.getString("state"),mapper.readValue(r.getString("body"),Company.class),
                        members==null?null:List.of(members.split(",")));
            },proof,viewer.user(),viewer.session(),query.search(),query.role(),query.verification(),
                    query.newest(),offset,query.limit()+1);
            if (!revision.equals(snapshot(viewer))) throw new Failure(400);
            boolean more=rows.size()>query.limit();
            var page=new Page(more?rows.subList(0,query.limit()):rows,
                    more?query.next(cursorKey,revision,offset,now):null);
            return view(page,revision);
        });
    }

    private static Company profile(Map<String,Object> fields) {
        try {
            var company=new Company((String)fields.get("name"),(String)fields.get("industry"),
                    (String)fields.get("size"),(String)fields.get("region"),(String)fields.get("website"),
                    (String)fields.get("technology"),(String)fields.get("goals"),(String)fields.get("sponsorship"),
                    (Boolean)fields.get("published"));
            if (!company.fields().keySet().equals(fields.keySet())) throw new Failure(400);
            return company;
        } catch (ClassCastException | NullPointerException | IllegalArgumentException invalid) {
            throw new Failure(400);
        }
    }

    public Context lockSeat(String token,UUID org) {
        if (!TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Tenant authorization requires the current transaction");
        var viewer=subject(token);
        return sql.query("SELECT * FROM company_context(?,?,?,?)",(r,n) -> new Context(
                viewer.user(),viewer.session(),org,r.getObject("member_id",UUID.class),r.getLong("revision"),
                Role.valueOf(r.getString("seat_role")),r.getString("state")),
                proof,viewer.user(),viewer.session(),org).stream().findFirst().orElseThrow(() -> new Failure(403));
    }

    private Subject owner(String token,UUID org) {
        var current=lockSeat(token,org);
        if (current.role()!=Role.owner) throw new Failure(403);
        return new Subject(current.user(),current.session());
    }

    public View<Company> edit(String token,UUID org,Map<String,Object> fields,String expected,UUID key,UUID trace) {
        Company company=profile(fields);
        var target=new Target("company.edit","organization",org);
        var input=company.fields();
        input.put("tag",expected);
        var request=new Request(target,key,trace,Source.INTERNAL,Fingerprint.of(target,0,input));
        try {
            commands.execute(request,t -> new Actor(Kind.USER,owner(token,org).user(),org),ref -> {
                var viewer=owner(token,org);
                requireCurrent(expected,snapshot(viewer));
                if (!Boolean.TRUE.equals(sql.queryForObject("SELECT edit_company(?,?,?,?,?::jsonb,?,?)",
                        Boolean.class,proof,viewer.user(),viewer.session(),org,mapper.writeValueAsString(company),
                        trace,attempts))) throw new Failure(403);
            });
        } catch (Conflict conflict) { throw new Failure(409); }
        // Re-read under current authority even for replay. No private response in the receipt.
        return tx.execute(status -> {
            var viewer=owner(token,org);
            var body=sql.queryForObject("SELECT company_profile(?,?,?,?)",String.class,
                    proof,viewer.user(),viewer.session(),org);
            return view(mapper.readValue(body,Company.class),snapshot(viewer));
        });
    }
}
