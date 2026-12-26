package com.mergebase.verification;

import com.mergebase.MergeBaseApplication;
import com.mergebase.admin.application.StaffAccess;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.system.*;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;
import static com.mergebase.verification.GatewayFixture.*;
import static org.assertj.core.api.Assertions.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@ExtendWith(OutputCaptureExtension.class)
class OperatorIT {
    private final HttpClient client=HttpClient.newHttpClient();
    private ConfigurableApplicationContext context;
    private GatewayFixture fixture;
    private JdbcTemplate sql;
    private String base;
    private static final String MOD="Moderator";

    @BeforeAll void start() { start(false); }
    private void start(boolean rotated) {
        var app=new SpringApplication(MergeBaseApplication.class);
        app.setDefaultProperties(properties(rotated));
        context=app.run("--spring.profiles.active=test","--server.port=0");
        sql=context.getBean(JdbcTemplate.class);
        base="http://127.0.0.1:"+context.getEnvironment().getRequiredProperty("local.server.port")+"/api/v1";
        fixture=new GatewayFixture(sql,client,base,context.getBean(ObjectMapper.class));
    }
    // Separate test groups must not consume one another's production-sized budgets.
    private int cases;
    @BeforeEach void isolateBudgets() {
        if (++cases%4==0) { context.close(); start(); }
    }
    @AfterAll void close() { client.close(); if (context!=null) context.close(); }

    private String snapshot() { return sql.queryForObject("SELECT test_operator_snapshot()::text",String.class); }
    private void control(UUID id,String mode) { sql.queryForObject("SELECT test_expire(?,?)",Object.class,id,mode); }
    private int count(String action,UUID uid) {
        return sql.queryForObject("SELECT count(*) FROM audit_event WHERE action=? AND (operator_id=? OR resource_key=?)",
                Integer.class,action,uid,"operator:"+uid);
    }
    private static <T> List<T> race(Callable<T> first,Callable<T> second) throws Exception {
        try (var pool=Executors.newFixedThreadPool(2)) {
            var gate=new CyclicBarrier(2);
            var a=pool.submit(() -> { gate.await(5,TimeUnit.SECONDS); return first.call(); });
            var b=pool.submit(() -> { gate.await(5,TimeUnit.SECONDS); return second.call(); });
            return List.of(a.get(15,TimeUnit.SECONDS),b.get(15,TimeUnit.SECONDS));
        }
    }

    @Test void operatorTimingAndIsolation() throws Exception {
        long startNanos=System.nanoTime();
        for (int group=0;group<2;group++) {
            context.close();
            start();
            privilegeBoundariesAndRollback();
            privilegeBoundariesAndRollback();
            for (int i=0;i<10;i++) {
                var account=fixture.active(MOD);
                var binding=UUID.randomUUID();
                var staff=fixture.bootstrap(account,binding,null);
                var challenge=fixture.begin(staff,UUID.randomUUID());
                if (i==0) Thread.sleep(1005-System.currentTimeMillis()%1000);
                var body=fixture.proof(account,challenge,binding,"ok");
                var issued=fixture.issued(fixture.post(staff,SESSION,body));
                assertThat(count("operator.issue",account.id())).isOne();
                status(fixture.send(SESSION,issued.cookies(),null),200);
                status(fixture.post(staff,SESSION,body),401);
            }
        }
        context.close();
        start();
        System.out.println("Operator timing sample ms "+TimeUnit.NANOSECONDS.toMillis(System.nanoTime()-startNanos));
    }

    @Test void enrollmentAndLifecycle() throws Exception {
        var a=fixture.provision(MOD);
        assertThat(count("operator.provision",a.id())).isOne();
        assertThatThrownBy(() -> fixture.manage("provision",a,MOD,0)).isInstanceOf(DataAccessException.class);
        var duplicate=new Account("fixture."+UUID.randomUUID(),a.enrollment(),null);
        assertThatThrownBy(() -> fixture.manage("provision",duplicate,MOD,0)).isInstanceOf(DataAccessException.class);
        var initial=fixture.bootstrap(a,UUID.randomUUID(),null);
        status(fixture.post(initial,START,RETURN),401);
        fixture.manage("activate",a,null,1);
        var b=fixture.login(a);
        status(fixture.send(SESSION,b.cookies(),null),200);
        fixture.manage("disable",a,null,2);
        status(fixture.send(SESSION,b.cookies(),null),401);
        status(fixture.post(initial,START,RETURN),401);
        var replacement=new Account(a.subject(),UUID.randomUUID(),a.id());
        fixture.manage("replace",replacement,null,3);
        fixture.manage("activate",replacement,null,4);
        status(fixture.post(initial,START,RETURN),401);
        status(fixture.send(SESSION,b.cookies(),null),401);
        fixture.login(replacement);
        assertThat(count("operator.replace",a.id())).isOne();
    }

    @Test void twoIndependentConnectionsContendForEnrollment() throws Exception {
        var enrollment=UUID.randomUUID();
        var connections=ConcurrentHashMap.<Integer>newKeySet();
        var gate=new CyclicBarrier(2);
        Callable<Boolean> attempt=() -> {
            try (var c=sql.getDataSource().getConnection();
                 var stmt=c.prepareStatement("SELECT test_manage('provision',?,?,'Moderator',0)")) {
                connections.add(c.unwrap(org.postgresql.PGConnection.class).getBackendPID());
                stmt.setString(1,"fixture."+UUID.randomUUID());
                stmt.setObject(2,enrollment);
                gate.await(5,TimeUnit.SECONDS);
                try (var r=stmt.executeQuery()) { return r.next(); }
            } catch (java.sql.SQLException duplicate) {
                assertThat(duplicate.getSQLState()).isEqualTo("23505");
                return false;
            }
        };
        assertThat(race(attempt,attempt)).containsExactlyInAnyOrder(true,false);
        assertThat(connections).hasSize(2);
    }

    @Test void independentConnectionsSerializeOneReservation() throws Exception {
        var a=fixture.active(MOD);
        var challenge=fixture.begin(fixture.bootstrap(a,UUID.randomUUID(),null),UUID.randomUUID());
        var gate=new CyclicBarrier(2);
        var connections=ConcurrentHashMap.<Integer>newKeySet();
        Callable<Boolean> reserve=() -> {
            try (var c=sql.getDataSource().getConnection();
                 var stmt=c.prepareStatement("SELECT test_contend(?,?,?)")) {
                connections.add(c.unwrap(org.postgresql.PGConnection.class).getBackendPID());
                stmt.setString(1,System.getenv("MB_OPERATOR_PROOF"));
                stmt.setObject(2,a.id());
                stmt.setObject(3,challenge.id());
                gate.await(5,TimeUnit.SECONDS);
                try (var rows=stmt.executeQuery()) {
                    assertThat(rows.next()).isTrue();
                    return rows.getBoolean(1);
                }
            }
        };
        assertThat(race(reserve,reserve)).containsExactlyInAnyOrder(true,false);
        assertThat(connections).hasSize(2);
        assertThat(count("operator.issue",a.id())).isZero();
    }

    @Test void concurrentProvisioningAndGrantChanges() throws Exception {
        var a=new Account("fixture."+UUID.randomUUID(),UUID.randomUUID(),null);
        Callable<Boolean> provision=() -> {
            try { fixture.manage("provision",a,MOD,0); return true; }
            catch (org.springframework.dao.DuplicateKeyException duplicate) { return false; }
        };
        assertThat(race(provision,provision)).containsExactlyInAnyOrder(true,false);
        fixture.manage("activate",a,null,1);
        Callable<Boolean> assign=() -> {
            try { fixture.manage("grant",a,"Financial administrator",2); return true; }
            catch (DataAccessException stale) { return false; }
        };
        assertThat(race(assign,assign)).containsExactlyInAnyOrder(true,false);
        status(fixture.send("/admin/reports/ledger",fixture.login(a).cookies(),null),200);
    }

    @Test void unknownOrInvalidStaffAndFixation() throws Exception {
        var a=new Account("fixture."+UUID.randomUUID(),UUID.randomUUID(),null);
        var before=snapshot();
        var guest=fixture.bootstrap(a,UUID.randomUUID(),null);
        status(fixture.post(guest,START,RETURN),401);
        assertThat(snapshot().equals(before)).isTrue();
        for (String mode:List.of("forged","expired","audience","issuer","noIssuer","noAudience","multiple",
                "long","future","nbf","numeric","purpose","kid","algorithm","unsigned","payload","header",
                "duplicate","duplicateHeader","truncated")) {
            var r=fixture.send(SESSION,"__Host-staff="+signed(a,null,UUID.randomUUID(),mode),null);
            status(r,401);
            assertThat(r.headers().firstValue("X-CSRF-Token")).isEmpty();
        }
        status(fixture.send(SESSION,null,null,"X-Operator-Id",UUID.randomUUID().toString(),"X-Role",MOD),401);
        status(fixture.send(SESSION,"__Host-ops=bad",null),401);
        String planted="__Host-ops="+"a".repeat(43);
        status(fixture.send(SESSION,planted,null),401);
        var actual=fixture.login(fixture.active(MOD));
        assertThat(actual.cookies().equals(planted)).isFalse();
        status(fixture.send(SESSION,planted,null),401);
    }

    @Test void oneUseMfaBindsIdentityAndBrowser() throws Exception {
        var a=fixture.active(MOD);
        var other=fixture.active(MOD);
        var binding=UUID.randomUUID();
        var browser=fixture.bootstrap(a,binding,null);
        for (String mode:List.of("weak","ordinary","missing","forged","expired","audience","stale","wrong-binding","wrong-account")) {
            var c=fixture.begin(browser,UUID.randomUUID());
            var body=fixture.proof(mode.equals("wrong-account")?other:a,c,
                    mode.equals("wrong-binding")?UUID.randomUUID():binding,mode);
            var before=snapshot();
            status(fixture.post(browser,SESSION,body),401);
            assertThat(snapshot().equals(before)).isTrue();
        }
        var c=fixture.begin(browser,UUID.randomUUID());
        var proof=fixture.proof(a,c,binding,"ok");
        status(fixture.post(fixture.bootstrap(other,UUID.randomUUID(),null),SESSION,proof),401);
        status(fixture.post(fixture.bootstrap(a,UUID.randomUUID(),null),SESSION,proof),401);
        control(c.id(),"challenge");
        status(fixture.post(browser,SESSION,proof),401);
        assertThat(count("operator.issue",a.id())).isZero();
    }

    @Test void invalidProofPreservesChallengeAndRestartPreservesConsumption() throws Exception {
        var a=fixture.active(MOD);
        var binding=UUID.randomUUID();
        var browser=fixture.bootstrap(a,binding,null);
        var c=fixture.begin(browser,UUID.randomUUID());
        var other=fixture.begin(browser,UUID.randomUUID());
        var valid=fixture.proof(a,c,binding,"ok");
        var before=snapshot();
        status(fixture.post(browser,SESSION,valid.replace(c.id().toString(),other.id().toString())),401);
        status(fixture.post(browser,SESSION,fixture.proof(a,c,binding,"forged")),401);
        assertThat(snapshot().equals(before)).isTrue();
        var live=fixture.issued(fixture.post(browser,SESSION,valid));
        context.close();
        start();
        status(fixture.post(browser,SESSION,valid),401);
        assertThat(count("operator.issue",a.id())).isOne();
        context.close();
        try {
            start(true);
            status(fixture.send(SESSION,live.cookies(),null),200);
            var old=fixture.send(SESSION,browser.cookies(),null);
            status(old,401);
            assertThat(old.headers().firstValue("X-CSRF-Token")).isEmpty();
            var fresh=fixture.send(SESSION,"__Host-staff="+signed(a,null,binding,"new"),null);
            status(fresh,401);
            assertThat(fresh.headers().firstValue("X-CSRF-Token")).isPresent();
        } finally { context.close(); start(); }
    }

    @Test void activationFaultAndAuthorityRace() throws Exception {
        var a=fixture.provision(MOD);
        var before=snapshot();
        sql.update("INSERT INTO test_fault VALUES ('operator.activate')");
        try { assertThatThrownBy(() -> fixture.manage("activate",a,null,1)).isInstanceOf(DataAccessException.class); }
        finally { sql.update("DELETE FROM test_fault"); }
        assertThat(snapshot().equals(before)).isTrue();
        assertThat(count("operator.activate",a.id())).isZero();
        fixture.manage("activate",a,null,1);
        assertThat(count("operator.activate",a.id())).isOne();
        var b=fixture.login(a);
        var binding=UUID.randomUUID();
        var staff=fixture.bootstrap(a,binding,b);
        var proof=fixture.proof(a,fixture.begin(staff,UUID.randomUUID()),binding,"ok");
        var result=race(() -> fixture.post(staff,SESSION,proof),
                () -> { fixture.manage("disable",a,null,2); return fixture.send(SESSION,b.cookies(),null); });
        status(result.getLast(),401);
        assertThat(result.getFirst().statusCode()).isIn(200,401);
        if (result.getFirst().statusCode()==200)
            status(fixture.send(SESSION,fixture.issued(result.getFirst()).cookies(),null),401);
        status(fixture.post(staff,SESSION,proof),401);
    }

    @Test void transportAndAdministrationDenials() throws Exception {
        var b=fixture.login(fixture.active(MOD));
        status(fixture.send(SESSION,b.cookies()+"; "+b.cookies(),null),401);
        status(fixture.send(SESSION+"/extra",b.cookies(),null),403);
        status(fixture.send(SESSION+"/",b.cookies(),null),403);
        status(fixture.send("/admin/logout",b.cookies(),null),403);
        status(fixture.post(b,"/admin/operators",CONFIRM),403);
        status(fixture.post(b,EXIT,"x".repeat(4097)),413);
        denied("SELECT manage_operator('activate','x',gen_random_uuid(),NULL,1,gen_random_uuid())");
        denied("SELECT manage_operator('grant','x',gen_random_uuid(),'Moderator',1,gen_random_uuid())");
    }

    @Test void concurrentAuthenticationAndReplay() throws Exception {
        var a=fixture.active(MOD);
        UUID binding=UUID.randomUUID(),key=UUID.randomUUID();
        var staff=fixture.bootstrap(a,binding,null);
        var c=fixture.begin(staff,key);
        assertThat(fixture.begin(staff,key).equals(c)).isTrue();
        status(fixture.post(staff,START,RETURN.replace("/admin","/admin/users"),key),409);
        var body=fixture.proof(a,c,binding,"ok");
        var results=race(() -> fixture.post(staff,SESSION,body),() -> fixture.post(staff,SESSION,body));
        assertThat(results.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,401);
        status(fixture.post(staff,SESSION,body),401);
        assertThat(count("operator.issue",a.id())).isOne();
        assertThat(count("operator.challenge",a.id())).isOne();
        assertThat(sql.queryForObject("SELECT operator_id FROM command_receipt WHERE idem_key=?",UUID.class,key)).isEqualTo(a.id());
        var other=fixture.active("Dispute administrator");
        var otherStaff=fixture.bootstrap(other,UUID.randomUUID(),null);
        assertThat(fixture.begin(otherStaff,key).id()).isNotEqualTo(c.id());
        fixture.manage("grant",a,"Verification administrator",2);
        status(fixture.post(staff,START,RETURN,key),409);
        fixture.manage("disable",a,null,3);
        status(fixture.post(staff,START,RETURN,key),401);
        assertThat(count("operator.challenge",a.id())).isOne();
    }

    @Test void unsupportedReportIsNotAnEmptyAuthorizedResult() throws Exception {
        String path="/admin/reports/";
        var restricted=fixture.login(fixture.active("Restricted Superadmin"));
        for (String area:List.of("ledger","disputes","verification","users","permissions"))
            status(fixture.send(path+area,restricted.cookies(),null),403);
        status(fixture.send(path+"notifications",restricted.cookies(),null),200);
        var verification=fixture.login(fixture.active("Verification administrator"));
        status(fixture.send(path+"verification",verification.cookies(),null),200);
        status(fixture.send(path+"ledger",verification.cookies(),null),403);
        var moderator=fixture.login(fixture.active(MOD));
        status(fixture.send(path+"winners",moderator.cookies(),null),403);
    }

    @Test void inspectionIsScopedAndNonMutating() throws Exception {
        var moderator=fixture.active(MOD);
        var browser=fixture.login(moderator);
        UUID target=sql.queryForObject("SELECT id FROM test_parents ORDER BY id LIMIT 1",UUID.class);
        String path="/admin/reports/users?targetId="+target;
        var report=fixture.send(path,browser.cookies(),null);
        status(report,200);
        var body="{\"targetId\":\""+target+"\",\"area\":\"users\",\"reason\":\"Review eligibility\",\"confirmed\":true}";
        for (String invalid:List.of(body.replace("true","false"),body.replace("Review eligibility"," "))) {
            status(fixture.send("/admin/reviews",browser.cookies(),invalid,"Origin",ORIGIN,"X-CSRF-Token",
                browser.csrf(),"Idempotency-Key",UUID.randomUUID().toString(),"If-Match",header(report,"ETag")),400);
        }
        UUID key=UUID.randomUUID();
        for (int n=0;n<2;n++) {
            status(fixture.send("/admin/reviews",browser.cookies(),body,"Origin",ORIGIN,"X-CSRF-Token",
                browser.csrf(),"Idempotency-Key",key.toString(),"If-Match",header(report,"ETag")),200);
        }
        assertThat(count("operator.inspect",moderator.id())).isOne();
        assertThat(fixture.send(path,browser.cookies(),null).body()).isEqualTo(report.body());
        var health=fixture.send("/admin/reports/notifications",browser.cookies(),null);
        status(health,200);
        assertThat(health.body()).contains("unprocessed").doesNotContain(target.toString(),"recipient_id","summary");
    }

    @Test void permissionScopingAndRace() throws Exception {
        var a=fixture.active(MOD);
        var b=fixture.login(a);
        String reports="/admin/reports/";
        status(fixture.send(reports+"users",b.cookies(),null),200);
        status(fixture.send(reports+"ledger",b.cookies(),null),403);
        status(fixture.send(reports+"unknown",b.cookies(),null),403);
        status(fixture.send(reports+"users?targetId=1",b.cookies(),null),400);
        status(fixture.post(b,"/admin/reviews",CONFIRM),403);
        status(fixture.post(b,"/admin/settlements/"+UUID.randomUUID()+"/authorization",CONFIRM),403);
        assertThatThrownBy(() -> fixture.manage("grant",a,"Admin",2)).isInstanceOf(DataAccessException.class);
        var result=race(() -> fixture.send(reports+"users",b.cookies(),null).statusCode(),
                () -> { fixture.manage("grant",a,"Financial administrator",2); return 204; });
        assertThat(result.getFirst()).isIn(200,401);
        status(fixture.send(SESSION,b.cookies(),null),401);
        var updated=fixture.login(a);
        status(fixture.send(reports+"users",updated.cookies(),null),403);
        status(fixture.send(reports+"ledger",updated.cookies(),null),200);
    }

    @Test void noCredentialEchoOrPrivilegeFromClaims(CapturedOutput output) throws Exception {
        var a=fixture.active(MOD);
        var binding=UUID.randomUUID();
        var staff=fixture.bootstrap(a,binding,null);
        var c=fixture.begin(staff,UUID.randomUUID());
        var body=fixture.proof(a,c,binding,"ok");
        var r=fixture.post(staff,SESSION,body);
        var operator=fixture.issued(r);
        assertThat(r.body()).contains(a.id().toString(),"users").doesNotContain("ledger","permissions","Admin");
        var marker=context.getBean(ObjectMapper.class).readTree(body).get("assertion").asString();
        for (String value:List.of(marker,c.nonce(),operator.cookies().split("=")[1],staff.cookies().split("=")[1])) {
            assertThat(sql.queryForObject("SELECT test_operator_storage(?)",Boolean.class,value)).isTrue();
            assertThat(output.getAll().contains(value) || r.body().contains(value)).isFalse();
            assertThat(context.getBean(io.micrometer.core.instrument.MeterRegistry.class).getMeters()
                    .stream().anyMatch(m -> m.getId().toString().contains(value))).isFalse();
        }
        assertThat(sql.queryForObject("""
              SELECT count(*) FROM audit_event WHERE operator_id=? AND user_id IS NULL AND actor_kind='OPERATOR'
              AND action='operator.verify' AND correlation=? AND metadata='{"source":"INTERNAL"}'::jsonb
              """,Integer.class,a.id(),UUID.fromString(header(r,"X-Correlation-ID")))).isOne();
    }

    @Test void expiryAndRejectedActivity() throws Exception {
        for (String mode:List.of("idle","absolute")) {
            var a=fixture.active(MOD);
            var b=fixture.login(a);
            control(a.id(),"age");
            var before=snapshot();
            status(fixture.send("/admin/reports/ledger",b.cookies(),null),403);
            status(fixture.send(EXIT,b.cookies(),CONFIRM,"Origin",ORIGIN),403);
            status(fixture.post(b,EXIT,"{\"confirmed\":false}"),400);
            assertThat(snapshot().equals(before)).isTrue();
            status(fixture.send(SESSION,b.cookies(),null),200);
            assertThat(snapshot().equals(before)).isFalse();
            control(a.id(),mode);
            status(fixture.send(SESSION,b.cookies(),null),401);
            status(fixture.post(b,EXIT,CONFIRM),401);
        }
    }

    @Test void concurrentRotationAndLogout() throws Exception {
        var a=fixture.active(MOD);
        var b=fixture.login(a);
        var binding=UUID.randomUUID();
        var staff=fixture.bootstrap(a,binding,b);
        var first=fixture.proof(a,fixture.begin(staff,UUID.randomUUID()),binding,"ok");
        var second=fixture.proof(a,fixture.begin(staff,UUID.randomUUID()),binding,"ok");
        var results=race(() -> fixture.post(staff,SESSION,first),() -> fixture.post(staff,SESSION,second));
        assertThat(results.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,401);
        var rotated=fixture.issued(results.stream().filter(r -> r.statusCode()==200).findFirst().orElseThrow());
        assertThat(rotated.cookies().equals(b.cookies())).isFalse();
        status(fixture.send(SESSION,b.cookies(),null),401);
        assertThat(count("operator.rotate",a.id())).isOne();
        var again=fixture.bootstrap(a,binding,rotated);
        var proof=fixture.proof(a,fixture.begin(again,UUID.randomUUID()),binding,"ok");
        var pair=race(() -> fixture.post(again,SESSION,proof),() -> fixture.post(rotated,EXIT,CONFIRM));
        assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,401);
        status(fixture.send(SESSION,rotated.cookies(),null),401);
        if (pair.getFirst().statusCode()==200) status(fixture.post(fixture.issued(pair.getFirst()),EXIT,CONFIRM),200);
        status(fixture.post(again,SESSION,proof),401);
    }

    @Test void corsCsrfAndOperatorLogout() throws Exception {
        var a=fixture.active(MOD);
        var b=fixture.login(a);
        status(fixture.send(EXIT,b.cookies(),CONFIRM,"Origin",ORIGIN,"X-CSRF-Token","bad"),403);
        status(fixture.send(EXIT,b.cookies(),CONFIRM,"X-CSRF-Token",b.csrf()),403);
        assertThat(fixture.send(EXIT,b.cookies(),CONFIRM,"Origin","http://localhost:3000","X-CSRF-Token",b.csrf()).statusCode()).isEqualTo(403);
        var preflight=client.send(HttpRequest.newBuilder(URI.create(base+EXIT)).header("Origin",ORIGIN)
                .header("Access-Control-Request-Method","POST").header("Access-Control-Request-Headers","x-csrf-token")
                .method("OPTIONS",HttpRequest.BodyPublishers.noBody()).build(),HttpResponse.BodyHandlers.ofString());
        assertThat(header(preflight,"Access-Control-Allow-Origin")).isEqualTo(ORIGIN);
        assertThat(header(preflight,"Access-Control-Allow-Credentials")).isEqualTo("true");
        var key=UUID.randomUUID();
        var pair=race(() -> fixture.post(b,EXIT,CONFIRM,key),() -> fixture.post(b,EXIT,CONFIRM,key));
        assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,401);
        var success=pair.stream().filter(r -> r.statusCode()==200).findFirst().orElseThrow();
        assertThat(header(success,"Set-Cookie")).contains("__Host-ops=;","Max-Age=0","SameSite=Strict","HttpOnly","Secure");
        assertThat(count("operator.logout",a.id())).isOne();
        status(fixture.post(b,EXIT,CONFIRM,key),401);
        assertThat(sql.queryForObject("SELECT count(*) FROM command_receipt WHERE operator_id=? AND idem_key=?",
                Integer.class,a.id(),key)).isOne();
    }

    @Test void expiredProofCannotFinalizeReservedChallenge() throws Exception {
        var a=fixture.active(MOD);
        var binding=UUID.randomUUID();
        var browser=fixture.bootstrap(a,binding,null);
        var c=fixture.begin(browser,UUID.randomUUID());
        var proof=System.getenv("MB_OPERATOR_PROOF");
        // Fail after a verified reservation to isolate the issue-time SQL deadline.
        sql.update("INSERT INTO test_fault VALUES ('operator_session')");
        try { status(fixture.post(browser,SESSION,fixture.proof(a,c,binding,"ok")),503); }
        finally { sql.update("DELETE FROM test_fault"); }
        var before=snapshot();
        assertThat(sql.queryForObject("""
                SELECT ops_issue(?,?,2,?,NULL,?,now(),120,now())
                """,UUID.class,proof,a.id(),c.id(),"a".repeat(43))).isNull();
        assertThat(snapshot().equals(before)).isTrue();
        assertThat(count("operator.issue",a.id())).isZero();
    }

    @Test void privilegeBoundariesAndRollback() throws Exception {
        for (String table:List.of("operator","operator_session")) {
            for (String query:List.of("SELECT * FROM "+table,"INSERT INTO "+table+" DEFAULT VALUES",
                    "DELETE FROM "+table+" WHERE false","UPDATE "+table+" SET version=2 WHERE false"))
                denied(query);
        }
        denied("SELECT manage_operator('provision','x',gen_random_uuid(),'Moderator',0,gen_random_uuid())");
        denied("SELECT * FROM ops_staff('invalid','x',gen_random_uuid())");
        denied("SELECT * FROM ops_live('invalid','x',false)");
        denied("SELECT ops_challenge('invalid',null,1,null,null,null,true)");
        denied("SELECT ops_reserve('invalid',null,1,null,null)");
        denied("SELECT ops_issue('invalid',null,1,null,null,null,null,60,now())");
        denied("SELECT ops_exit('invalid','x')");
        for (String fault:List.of("operator","operator.provision","audit.recorded.v1")) {
            String before=snapshot();
            sql.update("INSERT INTO test_fault VALUES (?)",fault);
            try { assertThatThrownBy(() -> fixture.provision(MOD)).isInstanceOf(DataAccessException.class); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(snapshot().equals(before)).isTrue();
        }
        var a=fixture.active(MOD);
        for (String fault:List.of("operator.grant","operator.replace")) {
            var before=snapshot();
            var next=new Account(a.subject(),UUID.randomUUID(),a.id());
            sql.update("INSERT INTO test_fault VALUES (?)",fault);
            try {
                assertThatThrownBy(() -> fixture.manage(fault.substring(9),next,"Financial administrator",2))
                        .isInstanceOf(DataAccessException.class);
            } finally { sql.update("DELETE FROM test_fault"); }
            assertThat(snapshot().equals(before)).isTrue();
        }
        var b=fixture.login(a);
        for (String fault:List.of("operator_session","operator.rotate","audit.recorded.v1")) {
            var binding=UUID.randomUUID();
            var staff=fixture.bootstrap(a,binding,b);
            var body=fixture.proof(a,fixture.begin(staff,UUID.randomUUID()),binding,"ok");
            sql.update("INSERT INTO test_fault VALUES (?)",fault);
            try { status(fixture.post(staff,SESSION,body),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            status(fixture.post(staff,SESSION,body),401);
            status(fixture.send(SESSION,b.cookies(),null),200);
        }
    }

    private void denied(String statement) {
        assertThatThrownBy(() -> sql.execute(statement)).rootCause().isInstanceOfSatisfying(java.sql.SQLException.class,
                error -> assertThat(error.getSQLState()).isEqualTo("42501"));
    }

    @Test void restartRetainsAuthorityAndRevocation() throws Exception {
        var a=fixture.active(MOD);
        var live=fixture.login(a);
        var revoked=fixture.login(a);
        status(fixture.post(revoked,EXIT,CONFIRM),200);
        var before=snapshot();
        var pool=context.getBean(com.zaxxer.hikari.HikariDataSource.class);
        context.close();
        assertThat(pool.isClosed()).isTrue();
        start();
        assertThat(snapshot().equals(before)).isTrue();
        status(fixture.send(SESSION,revoked.cookies(),null),401);
        status(fixture.send("/admin/reports/users",live.cookies(),null),200);
        assertThat(count("operator.revoke",a.id())).isOne();
    }
}
