package com.mergebase.identity.infrastructure;

import com.mergebase.MergeBaseApplication;
import com.mergebase.admin.infrastructure.ResolutionProbe;
import com.mergebase.finance.infrastructure.MovementProbe;
import com.mergebase.repositories.infrastructure.AppFixture;
import com.mergebase.verification.GatewayFixture;
import com.mergebase.identity.application.Identity;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.ByteBuffer;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.stream.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.system.*;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@ExtendWith(OutputCaptureExtension.class)
class IdentityIT {
    private static final String ORIGIN="https://localhost:3000";
    private static final String CONFIRM="{\"confirmed\":true}";
    private static final String RETURN="{\"returnPath\":\"/workspace\"}";
    private static final String PROFILE="""
        {"name":"Test Participant","stage":"Review","handle":"participant","roles":["Hunter","Learner"],
         "active":"Hunter","skills":["Git"],"objectives":["Practice"],"answers":{"Hunter.Preferred difficulty":"Easy",
         "Hunter.Learn by":"Reading patches","Learner.Learning goal":"Testing skills","Learner.Practice focus":"Testing"}}
        """;
    private final HttpClient http=HttpClient.newHttpClient();
    private final Map<String,String> challenges=new ConcurrentHashMap<>();
    private final Map<String,String> users=new ConcurrentHashMap<>();
    private final Map<String,String> verifiers=new ConcurrentHashMap<>();
    private final AtomicInteger exchanges=new AtomicInteger();
    private final String secret=UUID.randomUUID().toString();
    private ConfigurableApplicationContext context;
    private final AppFixture github=new AppFixture();
    private final ContributionFixture pulls=new ContributionFixture();
    private String base;
    private ObjectMapper mapper;
    private JdbcTemplate sql;

    void projectNotices() {
        var worker=context.getBean(com.mergebase.notifications.application.Notifications.class);
        // Traverse to exhaustion and wrap once to include earlier timestamps from concurrent commits.
        for (int pass=0;pass<2;pass++) {
            int limit=sql.queryForObject("SELECT count(*)/16+2 FROM outbox",Integer.class);
            while (worker.project()==16) assertThat(--limit).isPositive();
        }
    }

    private final String paymentKey=Base64.getEncoder().encodeToString(new java.security.SecureRandom().generateSeed(32));
    @BeforeAll void start() {
        startOn(0);
    }

    void startOn(int port) {
        var app=new SpringApplication(MergeBaseApplication.class);
        var properties=new HashMap<>(GatewayFixture.properties());
        properties.putAll(Map.of("MB_GITHUB_ENABLED","true","MB_GITHUB_CLIENT_ID","fixture",
                "MB_GITHUB_REDIRECT",ORIGIN+"/api/v1/oauth/callback","MB_GITHUB_CLIENT_SECRET",secret));
        properties.putAll(github.properties());
        properties.put("MB_SIM_PAYMENT_KEY",paymentKey);
        properties.put("MB_SIM_PAYOUT_KEY",Base64.getEncoder().encodeToString(new java.security.SecureRandom().generateSeed(32)));
        properties.put("MB_SIM_OBSERVATION_KEY",Base64.getEncoder().encodeToString(new java.security.SecureRandom().generateSeed(32)));
        app.addInitializers(c -> github.register((GenericApplicationContext)c));
        app.addInitializers(c -> ((GenericApplicationContext)c).registerBean(
                com.mergebase.repositories.application.PullRequests.class,()->pulls));
        app.setDefaultProperties(properties);
        app.addInitializers(c -> ((GenericApplicationContext)c).registerBean("isolated",GitHub.Transport.class,
                () -> this::provider,definition -> definition.setPrimary(true)));
        context=app.run("--spring.profiles.active=test","--server.port="+port,"--server.address=127.0.0.1","--mergebase.origin="+ORIGIN);
        base="http://127.0.0.1:"+context.getEnvironment().getRequiredProperty("local.server.port")+"/api/v1";
        mapper=context.getBean(ObjectMapper.class);
        sql=context.getBean(JdbcTemplate.class);
    }
    // Each batch gets an independent application budget. Keep real per-source limits intact.
    private int cases;
    @BeforeEach void isolateBudgets(org.junit.jupiter.api.TestInfo test) {
        // Multi-actor recruitment journeys can exhaust the shared loopback budget
        // when grouped with other scenarios. Keep real limits within each journey.
        String method=test.getTestMethod().orElseThrow().getName();
        boolean recruitment=method.startsWith("recruitment") || java.util.Set.of(
            "retainedCapacityAndDisplacement","consentBindingAndCurrentInbox",
            "tenantListsCursorsAndRevocation","introductionOrderingAndReplay").contains(method);
        if (++cases%3==0 || recruitment) { context.close(); start(); }
    }

    @AfterAll void close() { http.close(); if(context!=null) context.close(); }

    GatewayFixture browserGateway() { return new GatewayFixture(sql,http,base,mapper); }

    void restartBrowserApplication() {
        String before=educationSnapshot();
        context.close();
        startOn(8080);
        assertThat(educationSnapshot()).isEqualTo(before);
    }

    String browserCode(String challenge) { return browserCode(challenge,9081701); }
    String browserCode(String challenge,int subject) {
        if (!challenge.matches("[A-Za-z0-9_-]{43}")) throw new IllegalArgumentException();
        String code=UUID.randomUUID().toString();
        challenges.put(code,challenge);
        users.put(code,"{\"id\":" + subject + ",\"type\":\"User\"}");
        return code;
    }

    private static Map<String,String> fields(String query) {
        var result=new HashMap<String,String>();
        for (String pair:query.split("&")) {
            var values=pair.split("=",2);
            result.put(values[0],URLDecoder.decode(values[1],UTF_8));
        }
        return result;
    }

    private byte[] provider(HttpRequest req) throws Exception {
        assertThat(org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive()).isFalse();
        assertThat(req.timeout()).isPresent();
        if (req.method().equals("GET")) {
            assertThat(req.uri().toString()).isEqualTo("https://api.github.com/user");
            String authorization=req.headers().firstValue("Authorization").orElseThrow();
            assertThat(authorization.startsWith("Bearer fixture-")).isTrue();
            String code=authorization.substring("Bearer fixture-".length());
            if (code.startsWith("down")) throw new IOException();
            return users.get(code).getBytes(UTF_8);
        }
        assertThat(req.uri().toString()).isEqualTo("https://github.com/login/oauth/access_token");
        exchanges.incrementAndGet();
        var output=new ByteArrayOutputStream();
        req.bodyPublisher().orElseThrow().subscribe(new Flow.Subscriber<ByteBuffer>() {
            public void onSubscribe(Flow.Subscription sub) { sub.request(Long.MAX_VALUE); }
            public void onNext(ByteBuffer buf) { byte[] b=new byte[buf.remaining()]; buf.get(b); output.writeBytes(b); }
            public void onError(Throwable err) { throw new AssertionError(); }
            public void onComplete() {}
        });
        var params=fields(output.toString(UTF_8));
        String code=params.get("code"),verifier=params.get("code_verifier");
        assertThat(params.get("redirect_uri")).isEqualTo(ORIGIN+"/api/v1/oauth/callback");
        assertThat(secret.equals(params.get("client_secret"))).isTrue();
        assertThat(verifier.matches("[A-Za-z0-9_-]{43}")).isTrue();
        verifiers.put(code,verifier);
        var hash=java.security.MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(UTF_8));
        if (!Base64.getUrlEncoder().withoutPadding().encodeToString(hash).equals(challenges.remove(code)))
            return "{\"error\":\"invalid_grant\"}".getBytes(UTF_8);
        if (code.startsWith("slow")) throw new HttpTimeoutException("fixture");
        if (code.startsWith("bad")) return "{".getBytes(UTF_8);
        if (code.startsWith("empty")) return "{}".getBytes(UTF_8);
        return ("{\"token_type\":\"bearer\",\"scope\":\"\",\"access_token\":\"fixture-"+code+"\"}").getBytes(UTF_8);
    }

    private HttpResponse<String> send(String path,String cookie,String body,String... headers) throws Exception {
        var req=HttpRequest.newBuilder(URI.create(base+path)).timeout(Duration.ofSeconds(12));
        if (cookie!=null) req.header("Cookie",cookie);
        if (headers.length>0) req.headers(headers);
        if (body!=null) req.header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(body));
        var response=http.send(req.build(),BodyHandlers.ofString());
        UUID.fromString(header(response,"X-Correlation-ID"));
        return response;
    }

    private String header(HttpResponse<String> r,String key) { return r.headers().firstValue(key).orElseThrow(); }
    private String cookie(HttpResponse<String> r,String key) {
        String raw=r.headers().allValues("Set-Cookie").stream().filter(v -> v.startsWith(key+"=")).findFirst().orElseThrow();
        assertThat(raw.contains("HttpOnly") && raw.contains("Secure") && raw.contains("Path=/")
                && raw.contains("SameSite=Lax") && !raw.contains("Domain")).isTrue();
        return raw.split(";")[0];
    }
    private JsonNode check(HttpResponse<String> r,int status) {
        assertThat(r.statusCode()).isEqualTo(status);
        var json=mapper.readTree(r.body());
        if (status>=400) {
            assertThat(json.path("status").asInt()).isEqualTo(status);
            assertThat(json.path("correlationId").asString()).isEqualTo(header(r,"X-Correlation-ID"));
        }
        return json;
    }
    private record Browser(String cookie,String csrf,String tag) {
        @Override public String toString() { return "Browser"; }
    }
    private Browser guest() throws Exception {
        var r=send("/session",null,null);
        check(r,401);
        return new Browser(cookie(r,"__Host-flow"),header(r,"X-CSRF-Token"),"\"1\"");
    }
    private Browser authenticated(HttpResponse<String> r) {
        check(r,200);
        return new Browser(cookie(r,"__Host-mb"),header(r,"X-CSRF-Token"),header(r,"ETag"));
    }
    private HttpResponse<String> post(Browser b,String path,String data,UUID key) throws Exception {
        return send(path,b.cookie,data,"X-CSRF-Token",b.csrf,"Origin",ORIGIN,"If-Match",b.tag,"Idempotency-Key",key.toString());
    }
    private HttpResponse<String> post(Browser b,String path,String data) throws Exception {
        return post(b,path,data,UUID.randomUUID());
    }

    private record Attempt(Browser browser,String state,String code) {
        @Override public String toString() { return "Attempt"; }
    }
    private Attempt begin(String subject,String prefix) throws Exception {
        return begin(guest(),subject,prefix);
    }
    private Attempt begin(Browser b,String subject,String prefix) throws Exception {
        var url=URI.create(check(post(b,"/oauth/start",RETURN),200).get("url").asString());
        assertThat(url.toString().contains(secret)).isFalse();
        var params=fields(url.getRawQuery());
        assertThat(params.get("redirect_uri")).isEqualTo(ORIGIN+"/api/v1/oauth/callback");
        assertThat(url.getHost()).isEqualTo("github.com");
        assertThat(params.get("scope")).isEmpty();
        assertThat(params.get("code_challenge_method")).isEqualTo("S256");
        assertThat(params.get("state").matches("[A-Za-z0-9_-]{43}")).isTrue();
        String code=prefix+UUID.randomUUID();
        challenges.put(code,params.get("code_challenge"));
        users.put(code,"{\"id\":"+subject+",\"type\":\"User\"}");
        return new Attempt(b,params.get("state"),code);
    }
    private HttpResponse<String> finish(Attempt a) throws Exception {
        return send("/oauth/callback?state="+a.state+"&code="+a.code,a.browser.cookie,null);
    }
    private Browser login(String id) throws Exception { return authenticated(finish(begin(id,"ok"))); }
    private UUID id(Browser b) throws Exception {
        return UUID.fromString(check(send("/session",b.cookie,null),200).get("accountId").asString());
    }
    private Browser profile(Browser b,String handle) throws Exception {
        var r=post(b,"/me/onboarding",PROFILE.replace("participant",handle));
        check(r,200);
        return new Browser(b.cookie,b.csrf,header(r,"ETag"));
    }
    private Browser active(String subject,String handle) throws Exception {
        return authenticated(post(profile(login(subject),handle),"/me/completion",CONFIRM));
    }
    private void control(UUID id,String mode) {
        sql.queryForObject("SELECT test_control(?,?)",Object.class,id,mode);
    }
    private List<HttpResponse<String>> race(Callable<HttpResponse<String>> first,Callable<HttpResponse<String>> second) throws Exception {
        try (var executor=Executors.newFixedThreadPool(2)) {
            var barrier=new CyclicBarrier(2);
            var a=executor.submit(() -> { barrier.await(5,TimeUnit.SECONDS); return first.call(); });
            var b=executor.submit(() -> { barrier.await(5,TimeUnit.SECONDS); return second.call(); });
            return List.of(a.get(),b.get());
        }
    }

    @Test void firstReturningRenamedPrivateAndSharedEmail(CapturedOutput log) throws Exception {
        var a=begin("101","ok");
        String planted=context.getBean(Identity.class).nonce();
        var r=send("/oauth/callback?state="+a.state+"&code="+a.code,a.browser.cookie+"; __Host-mb="+planted,null);
        check(send("/session","__Host-mb="+planted,null),401);
        var b=authenticated(r);
        var uid=id(b);
        assertThat(b.cookie.substring(10).matches("[A-Za-z0-9_-]{43}")).isTrue();
        assertThat(b.cookie.split("=")[1].equals(a.browser.cookie.split("=")[1])).isFalse();
        assertThat(check(r,200).get("status").asString()).isEqualTo("pending");
        assertThat(header(r,"Cache-Control")).contains("no-store");
        for (String marker:List.of(a.code,"fixture-"+a.code,a.state,verifiers.get(a.code),b.cookie.split("=")[1],a.browser.cookie.split("=")[1],secret)) {
            assertThat(sql.queryForObject("SELECT test_check_storage(?)",Boolean.class,marker)).isTrue();
            assertThat(context.getBean(io.micrometer.core.instrument.MeterRegistry.class).getMeters()
                    .stream().anyMatch(m -> m.getId().toString().contains(marker))).isFalse();
            assertThat(log.getAll().contains(marker) || r.body().contains(marker)).isFalse();
        }
        for (String subject:List.of("101","102")) {
            var next=begin(subject,"ok");
            users.put(next.code,"{\"type\":\"User\",\"id\":"+subject+",\"login\":\"renamed\",\"email\":\"shared@example.invalid\"}");
            assertThat(id(authenticated(finish(next))).equals(uid)).isEqualTo(subject.equals("101"));
        }
        assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE user_id=? AND action='account.provision'",Integer.class,uid)).isOne();
        assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE user_id=? AND action='oauth.login'",Integer.class,uid)).isEqualTo(2);
    }

    @Test void reservationRaceAndBrowserBinding() throws Exception {
        var a=begin("201","ok");
        int prior=exchanges.get();
        check(send("/oauth/callback?code=x",a.browser.cookie,null),400);
        check(finish(new Attempt(guest(),a.state,a.code)),403);
        check(finish(new Attempt(a.browser,"z".repeat(43),a.code)),403);
        var pair=race(() -> finish(a),() -> finish(a));
        assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,403);
        check(finish(a),403);
        assertThat(exchanges.get()-prior).isOne();
    }

    @Test void expiryDenialMalformedAndUnknownOutcome() throws Exception {
        var expired=begin("202","ok");
        control(sql.queryForObject("SELECT id FROM command_receipt WHERE operation LIKE 'oauth.start:%' ORDER BY created_at DESC LIMIT 1",UUID.class),"flow");
        check(finish(expired),403);
        for (String tail:List.of("&error=access_denied","","&code=x&code=y","&code=x&provider=other")) {
            var a=begin("202","ok");
            check(send("/oauth/callback?state="+a.state+tail,a.browser.cookie,null),400);
            check(finish(a),403);
        }
        for (String prefix:List.of("slow","bad","empty","down","wrong")) {
            var a=begin("202",prefix);
            if (prefix.equals("wrong")) challenges.put(a.code,"different");
            int prior=exchanges.get();
            check(finish(a),502);
            check(finish(a),403);
            assertThat(exchanges.get()-prior).isOne();
        }
        for (String value:List.of("0","null","-1","1.2","\"42\"","9223372036854775808"))
            check(finish(begin(value,"invalid")),502);
    }

    @Test void concurrentProvisioning() throws Exception {
        var a=begin("301","ok");
        var b=begin("301","ok");
        var results=race(() -> finish(a),() -> finish(b));
        var first=authenticated(results.getFirst());
        assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE user_id=? AND action='account.provision'",
                Integer.class,id(first))).isOne();
        var second=authenticated(results.getLast());
        assertThat(id(first)).isEqualTo(id(second));
        assertThat(first.cookie.equals(second.cookie)).isFalse();
    }

    @Test void rollbackAndRestartFromNewFlow() throws Exception {
        var a=begin("302","ok");
        sql.update("INSERT INTO test_fault VALUES ('session.issue')");
        try { check(finish(a),503); }
        finally { sql.update("DELETE FROM test_fault"); }
        check(finish(a),403);
        var uid=id(login("302"));
        assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE user_id=? AND action='account.provision'",Integer.class,uid)).isOne();
    }

    @Test void originCsrfForgeryAndRedirects() throws Exception {
        var b=guest();
        check(send("/oauth/start",b.cookie,RETURN,"Origin",ORIGIN),403);
        check(send("/oauth/start",b.cookie,RETURN,"Origin",ORIGIN,"X-CSRF-Token","invalid"),403);
        assertThat(send("/oauth/start",b.cookie,RETURN,"Origin","https://evil.invalid","X-CSRF-Token",b.csrf).statusCode()).isEqualTo(403);
        var options=http.send(HttpRequest.newBuilder(URI.create(base+"/oauth/start")).header("Origin",ORIGIN)
                .header("Access-Control-Request-Method","POST").header("Access-Control-Request-Headers","x-csrf-token")
                .method("OPTIONS",HttpRequest.BodyPublishers.noBody()).build(),BodyHandlers.ofString());
        assertThat(header(options,"Access-Control-Allow-Origin")).isEqualTo(ORIGIN);
        assertThat(header(options,"Access-Control-Allow-Credentials")).isEqualTo("true");
        for (String path:List.of("//evil","/\\\\evil","https://evil","/%2fexample","/admin","/../","/workspace?url=x"))
            check(post(b,"/oauth/start","{\"returnPath\":\""+path+"\"}"),400);
        check(post(b,"/oauth/start","a".repeat(32769)),413);
        check(send("/session",null,null,"X-User-ID",UUID.randomUUID().toString()),401);
        check(send("/session",null,null,"Authorization","Bearer invalid"),401);
        var key=UUID.randomUUID();
        var first=post(b,"/oauth/start",RETURN,key);
        var replay=post(b,"/oauth/start",RETURN,key);
        assertThat(check(first,200).equals(check(replay,200))).isTrue();
        check(post(b,"/oauth/start",RETURN.replace("/workspace","/learn"),key),409);
    }

    @Test void onboardingRoleRaceAndFailedRotation() throws Exception {
        var pending=profile(login("401"),"role-test");
        var b=authenticated(post(pending,"/me/completion",CONFIRM));
        check(send("/session",pending.cookie,null),401);
        String path="/session/role",body="{\"role\":\"Learner\"}";
        check(post(b,path,"{\"role\":\"Funder\"}"),403);
        check(post(b,path,"{\"role\":\"Admin\"}"),400);
        check(post(b,"/me/github",RETURN),409);
        check(post(b,"/me/github/unlink",CONFIRM),409);
        sql.update("INSERT INTO test_fault VALUES ('session.rotate')");
        try { check(post(b,path,body),503); }
        finally { sql.update("DELETE FROM test_fault"); }
        UUID uid=id(b);
        var pair=race(() -> post(b,path,body),() -> post(b,path,body));
        assertThat(pair.stream().filter(r -> r.statusCode()==200).count()).isOne();
        check(send("/session",b.cookie,null),401);
        var rotated=authenticated(pair.stream().filter(r -> r.statusCode()==200).findFirst().orElseThrow());
        assertThat(id(rotated)).isEqualTo(uid);
        control(uid,"remove");
        check(send("/session",rotated.cookie,null),401);
    }

    @Test void replayPermissionAndAccountIsolation() throws Exception {
        var b=active("501","participant");
        var other=active("502","unrelated");
        UUID uid=id(b);
        var key=UUID.randomUUID();
        var path="/me/settings";
        check(post(b,path,PROFILE.replace("\"Learner\"]","\"Learner\",\"Funder\"]")
                .replace("\"Review\"","\"Roles\"")),403);
        var save=post(b,path,PROFILE,key);
        check(save,200);
        assertThat(sql.queryForObject("SELECT count(*) FROM outbox WHERE event_type='account.changed.v1' AND envelope->>'correlationId'=?",
                Integer.class,header(save,"X-Correlation-ID"))).isOne();
        assertThat(sql.queryForObject("""
                SELECT count(*) FROM audit_event WHERE actor_kind='USER' AND user_id=? AND correlation=?
                AND action='identity.settings' AND metadata='{"source":"INTERNAL"}'::jsonb
                """,Integer.class,uid,UUID.fromString(header(save,"X-Correlation-ID")))).isOne();
        check(post(b,path,PROFILE,key),200);
        check(post(b,path,PROFILE),412);
        check(post(b,path,PROFILE.replace("Test Participant","Changed Name"),key),409);
        check(post(other,path,PROFILE,key),403);
        check(post(b,path,PROFILE.replace("\"name\"","\"accountId\":\"forged\",\"name\"")),400);
        assertThat(sql.queryForObject("SELECT user_id FROM command_receipt WHERE idem_key=?",UUID.class,key)).isEqualTo(uid);
        check(send("/admin/session",b.cookie,null),401);
        check(send(path,null,null),401);
        control(uid,"restrict");
        check(send("/session",b.cookie,null),401);
        assertThat(post(b,path,PROFILE,key).statusCode()).isIn(401,403);
        check(finish(begin("501","ok")),403);
        check(send(path,other.cookie,null),200);
    }

    @Test void expirationBoundariesAndLogout() throws Exception {
        for (String mode:List.of("idle","absolute")) {
            var b=login(mode.equals("idle")?"601":"602");
            control(id(b),mode);
            check(send("/session",b.cookie,null),401);
            assertThat(post(b,"/session/end",CONFIRM).statusCode()).isIn(401,403);
        }
        var b=login("603");
        var second=login("603");
        check(send("/session/end",b.cookie,CONFIRM,"Origin",ORIGIN),403);
        var pair=race(() -> post(b,"/session/end",CONFIRM),() -> post(b,"/session/end",CONFIRM));
        assertThat(pair.stream().filter(r -> r.statusCode()==200).count()).isOne();
        var success=pair.stream().filter(r -> r.statusCode()==200).findFirst().orElseThrow();
        assertThat(sql.queryForObject("SELECT count(*) FROM outbox WHERE event_type='session.revoked.v1' AND envelope->>'correlationId'=?",
                Integer.class,header(success,"X-Correlation-ID"))).isOne();
        assertThat(cookie(success,"__Host-mb")).isEqualTo("__Host-mb=");
        assertThat(header(success,"Set-Cookie")).contains("Max-Age=0");
        assertThat(post(b,"/session/end",CONFIRM).statusCode()).isIn(401,403);
        context.close();
        start();
        check(send("/session",b.cookie,null),401);
        check(send("/session",second.cookie,null),200);
    }

    @Test void revokedReplayAndChangedGrant() throws Exception {
        var b=active("718","guarded");
        var key=UUID.randomUUID();
        String path="/me/settings";
        String data=PROFILE.replace("participant","guarded");
        check(post(b,path,data,key),200);
        UUID uid=id(b);
        check(post(b,"/session/end",CONFIRM),200);
        assertThat(post(b,path,data,key).statusCode()).isIn(401,403);
        assertThat(sql.queryForObject("SELECT user_id FROM command_receipt WHERE idem_key=?",UUID.class,key)).isEqualTo(uid);
        var current=login("718");
        var roleKey=UUID.randomUUID();
        String change="{\"role\":\"Learner\"}";
        var rotated=authenticated(post(current,"/session/role",change,roleKey));
        var again=post(new Browser(rotated.cookie,rotated.csrf,current.tag),"/session/role",change,roleKey);
        check(again,200);
        assertThat(again.headers().allValues("Set-Cookie")).isEmpty();
        control(uid,"remove");
        assertThat(post(rotated,"/session/role",change,roleKey).statusCode()).isIn(401,403);
    }

    private String durable() {
        return sql.queryForObject("SELECT test_identity_snapshot()::text",String.class);
    }

    private String accountsAndSessions() {
        return sql.queryForObject("SELECT (test_identity_snapshot()-4)::text",String.class);
    }

    @Test void untrustedRolesAndLastCredential() throws Exception {
        var attempt=begin("810","ok");
        users.put(attempt.code,"{\"id\":810,\"type\":\"User\",\"site_admin\":true,\"role\":\"Admin\"}");
        var pending=authenticated(finish(attempt));
        var session=check(send("/session",pending.cookie,null,"X-Role","Admin"),200);
        assertThat(session.get("roles").size()).isZero();
        check(post(pending,"/me/onboarding",PROFILE.replace("Hunter","Admin")),400);
        var b=authenticated(post(profile(pending,"safeguard"),"/me/completion",CONFIRM));
        var uid=id(b);
        check(send("/me/github",b.cookie,RETURN,"Origin",ORIGIN),403);
        var snapshot=accountsAndSessions();
        for (String path:List.of("/me/github","/me/github/unlink")) {
            String body=path.endsWith("unlink")?CONFIRM:RETURN;
            for (var result:race(() -> post(b,path,body),() -> post(b,path,body))) check(result,409);
        }
        assertThat(accountsAndSessions().equals(snapshot)).isTrue();
        var other=login("811");
        var fresh=begin("810","ok");
        int calls=exchanges.get();
        check(send("/oauth/callback?state="+fresh.state+"&code="+fresh.code,
                other.cookie+"; "+fresh.browser.cookie,null),403);
        assertThat(exchanges.get()).isEqualTo(calls);
        assertThat(id(authenticated(finish(fresh)))).isEqualTo(uid);
        assertThat(id(other)).isNotEqualTo(uid);
    }

    @Test void idleRefreshRequiresAuthorizedActivity() throws Exception {
        var b=login("812");
        control(id(b),"age");
        var snapshot=durable();
        check(send("/session/end",b.cookie,CONFIRM,"Origin",ORIGIN,"X-CSRF-Token","invalid"),403);
        assertThat(durable().equals(snapshot)).isTrue();
        check(send("/session",b.cookie,null),200);
        assertThat(durable().equals(snapshot)).isFalse();
        var updated=durable();
        check(send("/session",b.cookie,null),200);
        assertThat(durable().equals(updated)).isTrue();
        check(send("/session",b.cookie+"; "+b.cookie,null),401);
        check(send("/session","__Host-mb=bad",null),401);
        check(send("/session?user=1",b.cookie,null),400);
        for (String verb:List.of("PUT","DELETE","PATCH","HEAD")) {
            var req=HttpRequest.newBuilder(URI.create(base+"/session/end")).header("Cookie",b.cookie)
                    .method(verb,HttpRequest.BodyPublishers.noBody()).build();
            assertThat(http.send(req,BodyHandlers.discarding()).statusCode()).isIn(401,403,405);
        }
        for (String path:List.of("/session/end/","/admin/session","/audit","/me/organizations"))
            assertThat(send(path,b.cookie,null).statusCode()).isIn(401,403,404);
        check(send("/session",b.cookie,null),200);
    }

    @Test void simultaneousFlowsAndParameterBoundaries(CapturedOutput output) throws Exception {
        var a=begin("813","ok");
        var b=begin(a.browser,"814","ok");
        var basePath="/oauth/callback?state="+a.state;
        check(send(basePath+"&code=x",null,null),403);
        check(send(basePath+"&code=x","__Host-flow=bad",null),401);
        check(send(basePath+"&state=x&code=x",a.browser.cookie,null),400);
        check(send("/oauth/callback?state="+"a".repeat(2001)+"&code=x",a.browser.cookie,null),400);
        var wrong=finish(new Attempt(a.browser,"a".repeat(43),a.code));
        check(wrong,403);
        assertThat(wrong.headers().allValues("Set-Cookie")).isEmpty();
        var result=finish(new Attempt(a.browser,a.state,b.code));
        check(result,502);
        assertThat(result.body().contains(b.code) || output.getAll().contains(a.state)).isFalse();
        assertThat(result.headers().allValues("Set-Cookie")).isEmpty();
        check(finish(a),403);
        check(finish(b),502);
        var fresh=begin(a.browser,"815","ok");
        var accepted=finish(fresh);
        authenticated(accepted);
        assertThat(cookie(accepted,"__Host-flow")).isEqualTo("__Host-flow=");
        assertThat(header(accepted,"Referrer-Policy")).isEqualTo("no-referrer");
        var missing=begin("816","ok");
        control(sql.queryForObject("SELECT id FROM command_receipt WHERE operation LIKE 'oauth.start:%' ORDER BY created_at DESC LIMIT 1",UUID.class),"corrupt");
        int prior=exchanges.get();
        check(finish(missing),403);
        assertThat(exchanges.get()).isEqualTo(prior);
        var invalid=begin("817","ok");
        check(finish(new Attempt(invalid.browser,invalid.state,"z".repeat(2001))),400);
        assertThat(exchanges.get()).isEqualTo(prior);
    }

    @Test void independentDatabaseReservations() throws Exception {
        var a=begin("818","ok");
        var config=context.getBean(IdentityConfig.class);
        String binding=Secrets.digest("github:login:"+config.client+":"+config.callback+":"+a.browser.cookie.split("=")[1]);
        var barrier=new CyclicBarrier(2);
        var pids=ConcurrentHashMap.<Integer>newKeySet();
        Callable<Boolean> reserve=() -> {
            try (var c=sql.getDataSource().getConnection();
                 var stmt=c.prepareStatement("SELECT flow_id FROM read_flow(?,null,?,?,true)")) {
                pids.add(c.unwrap(org.postgresql.PGConnection.class).getBackendPID());
                stmt.setString(1,config.proof);
                stmt.setString(2,Secrets.digest(a.state));
                stmt.setString(3,binding);
                barrier.await(5,TimeUnit.SECONDS);
                try (var r=stmt.executeQuery()) { return r.next(); }
            }
        };
        try (var executor=Executors.newFixedThreadPool(2)) {
            var left=executor.submit(reserve);
            var right=executor.submit(reserve);
            assertThat(List.of(left.get(),right.get())).containsExactlyInAnyOrder(true,false);
            assertThat(pids).hasSize(2);
        }
        check(finish(a),403);
    }

    @Test void logoutCompetesWithRotation() throws Exception {
        var b=active("819","race-logout");
        var role="{\"role\":\"Learner\"}";
        var pair=race(() -> post(b,"/session/end",CONFIRM),() -> post(b,"/session/role",role));
        assertThat(pair.stream().map(HttpResponse::statusCode).filter(s -> s==200).count()).isOne();
        assertThat(pair.stream().map(HttpResponse::statusCode)).allMatch(s -> Set.of(200,401,403).contains(s));
        check(send("/session",b.cookie,null),401);
        if (pair.getLast().statusCode()==200) {
            var next=authenticated(pair.getLast());
            check(post(next,"/session/end",CONFIRM),200);
            assertThat(post(next,"/session/role",role).statusCode()).isIn(401,403);
        }
        var token=login("819");
        var concurrent=race(() -> post(token,"/session/end",CONFIRM),() -> send("/session",token.cookie,null));
        check(concurrent.getFirst(),200);
        assertThat(concurrent.getLast().statusCode()).isIn(200,401);
        check(send("/session",token.cookie,null),401);
    }

    @Test void provisioningFaultMatrixAndContenderRecovery() throws Exception {
        int subject=830;
        for (String stage:List.of("account","external_identity","browser_session","account.provision",
                "oauth.login","session.issue","account.changed.v1","audit.recorded.v1")) {
            var a=begin(Integer.toString(subject++),"ok");
            var before=accountsAndSessions();
            sql.update("INSERT INTO test_fault VALUES (?)",stage);
            try { check(finish(a),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(accountsAndSessions().equals(before)).as(stage).isTrue();
            check(finish(a),403);
        }
        var one=begin("850","ok");
        var two=begin("850","ok");
        sql.update("INSERT INTO test_fault VALUES ('winner')");
        try {
            var pair=race(() -> finish(one),() -> finish(two));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(503,200);
            var winner=authenticated(pair.stream().filter(r -> r.statusCode()==200).findFirst().orElseThrow());
            assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE user_id=? AND action='account.provision'",
                    Integer.class,id(winner))).isOne();
        } finally { sql.update("DELETE FROM test_fault"); }
    }

    @Test void completionAndRevocationRollback() throws Exception {
        var b=profile(login("851"),"atomic");
        for (String stage:List.of("user_role","account.changed.v1","identity.complete")) {
            var before=durable();
            sql.update("INSERT INTO test_fault VALUES (?)",stage);
            try { check(post(b,"/me/completion",CONFIRM),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(durable().equals(before)).as(stage).isTrue();
        }
        var live=authenticated(post(b,"/me/completion",CONFIRM));
        sql.update("INSERT INTO test_fault VALUES ('session.revoked.v1')");
        try { check(post(live,"/session/end",CONFIRM),503); }
        finally { sql.update("DELETE FROM test_fault"); }
        check(send("/session",live.cookie,null),200);
    }

    @Test void providerErrorsAndMutableMetadata() throws Exception {
        var b=active("860","user-owned");
        var prior=check(send("/me/settings",b.cookie,null),200);
        var a=begin("860","ok");
        users.put(a.code,"""
                {"type":"User","id":860,"login":"renamed","name":"Modified","avatar_url":"https://example.invalid",
                 "email":"other@example.invalid","roles":["Admin"]}
                """);
        var returning=authenticated(finish(a));
        assertThat(id(returning)).isEqualTo(id(b));
        assertThat(check(send("/me/settings",returning.cookie,null),200).equals(prior)).isTrue();
        for (String type:List.of("error","errors")) {
            var invalid=begin("861","ok");
            users.put(invalid.code,"{\"id\":861,\"type\":\"User\",\""+type+"\":true}");
            var before=accountsAndSessions();
            var denied=finish(invalid);
            check(denied,502);
            assertThat(accountsAndSessions().equals(before)).isTrue();
            assertThat(sql.queryForObject("""
                    SELECT count(*) FROM audit_event WHERE actor_kind='SYSTEM' AND user_id IS NULL AND correlation=?
                        AND action='oauth.failure' AND outcome='FAILURE'
                    """,Integer.class,UUID.fromString(header(denied,"X-Correlation-ID")))).isOne();
        }
    }

    @Test void capabilityAndDomainEventGuards() {
        for (String statement:List.of(
                "SELECT start_flow('invalid',null,null,null,null,null)",
                "SELECT * FROM read_flow('invalid',null,null,null,true)",
                "SELECT * FROM finish_login('invalid',null,'1',null,60,90,null,5)",
                "SELECT change_identity('invalid',null,'role',1,'{}',null,600,null,5)",
                "SELECT identity_event('account.changed.v1',gen_random_uuid(),1,gen_random_uuid(),5)")) {
            assertThatThrownBy(() -> sql.execute(statement)).rootCause().isInstanceOfSatisfying(
                    java.sql.SQLException.class,error -> assertThat(error.getSQLState()).isEqualTo("42501"));
        }
        assertThatThrownBy(() -> sql.execute("""
                INSERT INTO outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
                SELECT eid,id::text,1,'account.changed.v1',jsonb_build_object('id',eid,'type','account.changed.v1',
                       'aggregateId',id,'version',1,'correlationId',gen_random_uuid(),'occurredAt',now()),5
                FROM (SELECT gen_random_uuid() eid,id FROM test_parents LIMIT 1) x
                """)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    }

    @Test void participantAndOperatorRemainIndependent() throws Exception {
        var gateway=new GatewayFixture(sql,http,base,mapper);
        var operator=gateway.active("Moderator");
        var ops=gateway.login(operator);
        var user=login("971");
        var uid=id(user);
        String both=user.cookie+"; "+ops.cookies();
        check(send("/admin/session",user.cookie,null),401);
        check(send("/session",ops.cookies(),null),401);
        check(send("/admin/session","__Host-ops="+user.cookie.split("=")[1],null),401);
        check(send("/session","__Host-mb="+ops.cookies().split("=")[1],null),401);
        check(send("/admin/session",null,null),401);
        String invalid="__Host-ops=invalid; __Host-mb=invalid";
        check(send("/admin/session",invalid,null),401);
        check(send("/session",invalid,null),401);
        check(send("/admin/session",user.cookie+"; __Host-ops=invalid",null),401);
        check(send("/session",ops.cookies()+"; __Host-mb=invalid",null),401);
        for (int i=0;i<3;i++) {
            assertThat(check(send("/session",both,null),200).path("accountId").asString()).isEqualTo(uid.toString());
            assertThat(check(send("/admin/session",both,null),200).path("operatorId").asString()).isEqualTo(operator.id().toString());
            check(send("/admin/session",user.cookie,null),401);
        }
        check(send("/session",user.cookie+"; __Host-ops=invalid",null),200);
        check(send("/admin/session",ops.cookies()+"; __Host-mb=invalid",null),200);
        check(send("/admin/challenges",user.cookie,"{\"returnPath\":\"/admin\"}","Origin",GatewayFixture.ORIGIN,
                "X-CSRF-Token",user.csrf,"Idempotency-Key",UUID.randomUUID().toString()),401);
        check(send("/admin/logout",both,CONFIRM,"Origin",GatewayFixture.ORIGIN,"X-CSRF-Token",user.csrf),403);
        check(send("/session/end",both,CONFIRM,"Origin",ORIGIN,"X-CSRF-Token",ops.csrf()),403);
        check(gateway.post(new GatewayFixture.Browser(both,ops.csrf()),"/admin/logout",CONFIRM),200);
        check(send("/admin/session",both,null),401);
        check(send("/session",both,null),200);
        var next=gateway.login(operator);
        var combined=new Browser(user.cookie+"; "+next.cookies(),user.csrf,user.tag);
        check(post(combined,"/session/end",CONFIRM),200);
        check(send("/admin/session",combined.cookie,null),200);
        check(send("/session",combined.cookie,null),401);
    }

    // Exercise tenancy through the same real participant cookie and isolated OAuth transport.
    private static final String PROGRESS="/me/learning", EXAM="/me/assessments", PRACTICE="/me/practice";

    private Browser learner(String subject) throws Exception {
        var hunter=active(subject,"learner-"+subject);
        return authenticated(post(hunter,"/session/role","{\"role\":\"Learner\"}"));
    }

    private Browser revision(Browser b) throws Exception {
        var r=send(PROGRESS,b.cookie,null);
        check(r,200);
        return new Browser(b.cookie,b.csrf,header(r,"ETag"));
    }

    Map<String,String> catalogue() throws Exception {
        sql.queryForObject("SELECT test_curriculum()",Object.class);
        var result=new HashMap<String,String>();
        var page=check(send("/learning?limit=100",null,null),200);
        assertThat(page.toString()).doesNotContain("\"key\"","\"correct\"","challenge-5","challenge-6");
        for (var item:page.path("items")) result.put(item.path("slug").asString(),item.path("id").asString());
        return result;
    }

    private String command(String id,String action) {
        return "{\"edition\":1,\"contentId\":\""+id+"\",\"action\":\""+action+"\"}";
    }

    private String practice(String id,String choice) {
        return "{\"edition\":1,\"contentId\":\""+id+"\",\"notes\":\"private-study-marker\",\"sample\":\"plain text\","
                +"\"url\":\"https://example.invalid/sample\",\"checked\":true,\"choice\":\""+choice+"\"}";
    }

    private String exam(String id,String action,int count) {
        var answers=new HashMap<String,List<String>>();
        for (int n=1;n<=count;n++) answers.put("q"+n,n==5?List.of("B","A"):List.of("A"));
        return mapper.writeValueAsString(Map.of("edition",1,"contentId",id,"action",action,"answers",answers));
    }

    private JsonNode study(Browser b,String path,String data) throws Exception {
        return check(post(revision(b),path,data),200);
    }

    private String educationSnapshot() {
        return sql.queryForObject("SELECT test_education_snapshot()",String.class);
    }

    private String evidence(Browser b,String id) throws Exception {
        return sql.queryForObject("SELECT test_learning_evidence(?,?)",String.class,id(b),UUID.fromString(id));
    }

    @Nested class LearningPractice {
        @Test void invalidCurriculum() throws Exception {
            catalogue();
            for (String mode:List.of("parent","difficulty","metadata","immutable","oversized","blank"))
                assertThatThrownBy(()->sql.queryForObject("SELECT test_content(?)",UUID.class,mode))
                        .isInstanceOf(DataAccessException.class);
            for (String table:List.of("progress","assessment_attempt","practice_attempt","achievement","content"))
                assertThatThrownBy(()->sql.execute("SELECT * FROM "+table)).isInstanceOf(DataAccessException.class);
        }

        @Test void retirement() throws Exception {
            String id=catalogue().get("challenge-4");
            var b=learner("9610");
            study(b,PROGRESS,command(id,"start"));
            var current=revision(b);
            var key=UUID.randomUUID();
            check(post(current,PRACTICE,practice(id,"a"),key),200);
            assertThat(evidence(b,id)).isEqualTo("1:1:0:1:2");
            sql.queryForObject("SELECT test_content('retire')",UUID.class);
            var replacement=catalogue().get("challenge-4");
            assertThat(replacement).isNotEqualTo(id);
            check(post(current,PRACTICE,practice(id,"a"),key),404);
            check(post(revision(b),PROGRESS,command(id,"start")),404);
            check(post(revision(b),PRACTICE,practice(replacement,"a").replace("\"edition\":1","\"edition\":2")),409);
            assertThat(check(send(PROGRESS,b.cookie,null),200).path("items").size()).isZero();
            assertThat(evidence(b,id)).isEqualTo("1:1:0:1:2");
        }

        @Test void concurrentEnrollmentAndGrade() throws Exception {
            var ids=catalogue();
            var b=learner("9611");
            var current=revision(b);
            var enroll=command(ids.get("foundation"),"enroll");
            var first=race(()->post(current,PROGRESS,enroll),()->post(current,PROGRESS,enroll));
            assertThat(first.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
            String id=ids.get("quiz-1");
            study(b,PROGRESS,command(id,"quiz"));
            var ready=revision(b);
            var grade=exam(id,"grade",5);
            var snapshot=educationSnapshot();
            sql.update("INSERT INTO test_fault VALUES ('learning.progress.v1')");
            try { check(post(ready,EXAM,grade),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(educationSnapshot()).isEqualTo(snapshot);
            var pair=race(()->post(ready,EXAM,grade),()->post(ready,EXAM,grade));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
            assertThat(evidence(b,id)).isEqualTo("1:0:1:1:2");
            assertThat(check(send(PROGRESS,b.cookie,null),200).toString()).doesNotContain("complete:100");
        }

        @Test void invalidSubmission() throws Exception {
            var b=learner("9612");
            var current=revision(b);
            var id=catalogue().get("challenge-1");
            check(post(current,PROGRESS,command("bad","start")),400);
            check(post(current,PROGRESS,command(UUID.randomUUID().toString(),"start")),404);
            check(post(current,PRACTICE,practice(id,"bad")),400);
            check(post(current,PROGRESS,command(id,"enroll")),422);
            check(post(current,PROGRESS,command(id,"start").replace("\"edition\":1","\"edition\":9")),404);
            check(post(current,PRACTICE,practice(id,"a").replace("plain text","x".repeat(2001))),400);
            check(post(current,PRACTICE,practice(id,"a").replace("plain text","x".repeat(65537))),413);
            check(post(current,PRACTICE,practice(id,"a").replace("\"notes\"","\"passed\":true,\"notes\"")),400);
            check(post(current,EXAM,exam(id,"grade",5).replace("\"edition\"","\"grade\":100,\"edition\"")),400);
            check(post(current,PRACTICE,practice(id,"a").replace("\"notes\"","\"notes\":\"x\",\"notes\"")),400);
        }

        @Test void publicCurriculum() throws Exception {
            var ids=catalogue();
            assertThat(ids).containsKeys("foundation","module-1","lesson-1-1","quiz-3","challenge-3");
            String path="/learning?limit=1&sort=oldest&filter=kind%3Dlesson&q=Reading";
            var first=check(send(path,null,null),200);
            assertThat(check(send(path,null,null),200).path("items")).isEqualTo(first.path("items"));
            String cursor=first.path("nextCursor").asString();
            var next=check(send(path+"&cursor="+cursor,null,null),200);
            assertThat(next.path("items")).isNotEqualTo(first.path("items"));
            check(send(path+"&cursor="+cursor+"x",null,null),400);
            check(send("/learning?limit=101",null,null),400);
            check(send("/learning?filter=key%3Da",null,null),400);
        }

        private void badges(Browser b,String... expected) throws Exception {
            var actual=new ArrayList<String>();
            for (var item:check(send(PROGRESS,b.cookie,null),200).path("items"))
                for (var badge:item.path("achievements")) actual.add(badge.asString());
            assertThat(actual).containsExactlyInAnyOrder(expected);
        }

        @Test void exactSetsAndDurableHistory() throws Exception {
            var ids=catalogue();
            var b=learner("9615");
            String id=ids.get("quiz-1");
            study(b,PROGRESS,command(ids.get("foundation"),"enroll"));
            String full=exam(id,"grade",5);
            var submissions=List.of(full.replace("[\"B\",\"A\"]","[\"A\",\"B\",\"C\"]"),
                    full,exam(id,"grade",3),exam(id,"grade",0));
            int[] scores={80,100,60,0};
            for (int i=0;i<scores.length;i++) {
                study(b,PROGRESS,command(id,"quiz"));
                var result=study(b,EXAM,submissions.get(i));
                assertThat(result.path("grade").asInt()).isEqualTo(scores[i]);
                assertThat(result.path("state").asString()).isEqualTo("passed");
                var fields=new HashSet<String>();
                result.properties().forEach(e->fields.add(e.getKey()));
                assertThat(fields).containsExactlyInAnyOrder("contentId","edition","version","state","grade","answers","achievements");
                badges(b,"assessment");
            }
            assertThat(sql.queryForObject("SELECT test_grades(?,?)",String.class,id(b),UUID.fromString(id)))
                    .isEqualTo("80,100,60,0");
        }

        @Test void course() throws Exception {
            var ids=catalogue();
            var b=learner("9601");
            var lesson=command(ids.get("lesson-1-1"),"complete");
            check(post(revision(b),PROGRESS,lesson),409);
            var enrollment=command(ids.get("foundation"),"enroll");
            var enrolled=study(b,PROGRESS,enrollment);
            assertThat(study(b,PROGRESS,enrollment)).isEqualTo(enrolled);
            study(b,PROGRESS,command(ids.get("lesson-1-1"),"begin"));
            badges(b);
            for (int i=1;i<=3;i++) {
                for (int j=1;j<=2;j++) {
                    var data=command(ids.get("lesson-"+i+"-"+j),"complete");
                    var done=study(b,PROGRESS,data);
                    assertThat(done.path("state").asString()).isEqualTo("reported");
                    assertThat(study(b,PROGRESS,data)).isEqualTo(done);
                }
                if (i==1) {
                    study(b,PROGRESS,enrollment);
                    badges(b,"lesson");
                }
                var quiz=ids.get("quiz-"+i);
                var module=ids.get("module-"+i);
                study(b,PROGRESS,command(module,"quiz"));
                study(b,EXAM,exam(quiz,"draft",2));
                var before=check(send(PROGRESS,b.cookie,null),200);
                if (i==1) assertThat(before.toString()).contains("in-progress:66").doesNotContain("complete:100");
                // The fifth question requires both B and A. A subset earns nothing.
                var result=study(b,EXAM,exam(module,"grade",5).replace("[\"B\",\"A\"]","[\"A\"]"));
                assertThat(result.path("grade").asInt()).isEqualTo(80);
                assertThat(result.path("state").asString()).isEqualTo("passed");
                check(post(revision(b),EXAM,exam(module,"grade",4)),409);
                if (i<3) badges(b,"lesson","assessment","module");
                else badges(b,"lesson","assessment","module","path");
            }
            var after=check(send(PROGRESS,b.cookie,null),200);
            int complete=0;
            for (var row:after.path("items")) if (row.path("state").asString().equals("complete:100")) complete++;
            assertThat(complete).isEqualTo(4);
        }

        @Test void retakes() throws Exception {
            var ids=catalogue();
            var b=learner("9602");
            study(b,PROGRESS,command(ids.get("foundation"),"enroll"));
            String id=ids.get("quiz-1");
            for (int n:new int[]{3,5,0}) {
                study(b,PROGRESS,command(id,"quiz"));
                check(post(revision(b),EXAM,exam(id,"grade",5).replace("\"B\"","\"A\"")),400);
                check(post(revision(b),EXAM,exam(id,"grade",5).replace("q1","bogus")),400);
                var result=study(b,EXAM,exam(id,"grade",n));
                assertThat(result.path("grade").asInt()).isEqualTo(n*20);
                assertThat(result.path("state").asString()).isEqualTo(n==3?"failed":"passed");
            }
        }

        @Test void diagnostics(CapturedOutput output) throws Exception {
            var ids=catalogue();
            var b=learner("9603");
            for (int n=1;n<=3;n++) {
                String id=ids.get("challenge-"+n);
                check(post(revision(b),PRACTICE,practice(id,"a")),409);
                study(b,PROGRESS,command(id,"start"));
                var attempt=study(b,PRACTICE,practice(id,""));
                assertThat(attempt.path("diagnostic").asString()).isEqualTo("unassessed");
                var failed=study(b,PRACTICE,practice(id,"b"));
                assertThat(failed.path("diagnostic").asString()).isEqualTo("retry");
                assertThat(failed.path("state").asString()).isEqualTo("submitted");
                if (n==1) badges(b);
                var current=revision(b);
                var key=UUID.randomUUID();
                var result=check(post(current,PRACTICE,practice(id,"a"),key),200);
                assertThat(result.path("diagnostic").asString()).isEqualTo("matched");
                assertThat(result.toString()).doesNotContain("private-study-marker","plain text");
                if (n==3) assertThat(result.toString()).contains("three-practice");
                if (n<3) badges(b,"practice");
                else badges(b,"practice","three-practice");
                var snapshot=educationSnapshot();
                assertThat(check(post(current,PRACTICE,practice(id,"a"),key),200)).isEqualTo(result);
                check(post(current,PRACTICE,practice(id,"b"),key),409);
                assertThat(educationSnapshot()).isEqualTo(snapshot);
            }
            assertThat(sql.queryForObject("SELECT test_check_storage(?)",Boolean.class,"private-study-marker")).isTrue();
            assertThat(output.getAll().contains("private-study-marker")).isFalse();
        }

        @Test void protectedProgress() throws Exception {
            var ids=catalogue();
            check(send(PROGRESS,null,null),401);
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var ops=gateway.login(gateway.active("Moderator"));
            check(send("/admin/session",ops.cookies(),null),200);
            check(send(PROGRESS,ops.cookies(),null),401);
            var hunter=active("9604","study-hunter");
            check(send(PROGRESS,hunter.cookie,null),403);
            var b=learner("9605");
            var other=learner("9606");
            var current=revision(b);
            var save=command(ids.get("lesson-1-1"),"save");
            var key=UUID.randomUUID();
            check(post(current,PROGRESS,save,key),200);
            check(post(new Browser(other.cookie,other.csrf,current.tag),PROGRESS,save,key),412);
            assertThat(check(send(PROGRESS,other.cookie,null),200).path("items").size()).isZero();
            check(send(PROGRESS+"?userId="+id(b),other.cookie,null),400);
            String challenge=ids.get("challenge-1");
            study(b,PROGRESS,command(challenge,"start"));
            study(b,PRACTICE,practice(challenge,"a"));
            check(post(revision(other),PRACTICE,practice(challenge,"a")),409);
            assertThat(evidence(other,challenge)).isEqualTo("0:0:0:0:0");
            assertThat(check(send(PROGRESS,other.cookie,null),200).path("items").size()).isZero();
            check(post(b,"/session/end",CONFIRM),200);
            check(send(PROGRESS,current.cookie,null),401);
            check(post(current,PROGRESS,save,key),403);
        }

        @Test void atomicCompletion() throws Exception {
            var ids=catalogue();
            var b=learner("9607");
            study(b,PROGRESS,command(ids.get("foundation"),"enroll"));
            var current=revision(b);
            var body=command(ids.get("lesson-1-1"),"complete");
            var snapshot=educationSnapshot();
            String counts="SELECT concat_ws(':',(SELECT count(id) FROM command_receipt),"
                    +"(SELECT count(id) FROM audit_event),(SELECT count(id) FROM outbox))";
            var before=sql.queryForObject(counts,String.class);
            for (String stage:List.of("learning.progress.v1","command_receipt","audit.recorded.v1")) {
                sql.update("INSERT INTO test_fault VALUES (?)",stage);
                try { check(post(current,PROGRESS,body),503); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(educationSnapshot()).isEqualTo(snapshot);
                assertThat(sql.queryForObject(counts,String.class)).isEqualTo(before);
            }
            var pair=race(()->post(current,PROGRESS,body),()->post(current,PROGRESS,body));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
        }

        @Test void notificationBulkReplayAndPrivacy() throws Exception {
            var b=learner("9652");
            String path="/me/notifications";
            var empty=send(path,b.cookie,null);
            assertThat(check(empty,200).get("unread").asInt()).isZero();
            var item=catalogue().get("challenge-1");
            study(b,PROGRESS,command(item,"start"));
            check(post(revision(b),PRACTICE,practice(item,"a")),200);
            projectNotices();
            var r=send(path,b.cookie,null);
            var inbox=check(r,200);
            assertThat(inbox.get("unread").asInt()).isEqualTo(1);
            var id=inbox.get("items").get(0).get("id").asString();
            String destination=path+"/"+id+"/destination";
            assertThat(check(send(destination,b.cookie,null),200).get("path").asString()).isEqualTo("/workspace/learner");
            check(send(destination,learner("9653").cookie,null),404);
            String bulk="{\"action\":\"readAll\",\"confirmed\":true}";
            check(post(new Browser(b.cookie,b.csrf,header(empty,"ETag")),path,bulk),412);
            var snapshot=new Browser(b.cookie,b.csrf,header(r,"ETag"));
            check(post(snapshot,path,bulk.replace("true","false")),400);
            UUID key=UUID.randomUUID();
            var pair=race(()->post(snapshot,path,bulk,key),()->post(snapshot,path,bulk,key));
            assertThat(check(pair.getFirst(),200)).isEqualTo(check(pair.getLast(),200));
            assertThat(check(send(path,b.cookie,null),200).get("unread").asInt()).isZero();
            assertThat(sql.queryForObject("SELECT count(*) FROM command_receipt c JOIN audit_event a ON a.id=c.id "
                +"WHERE c.idem_key=? AND a.action='notification.readall' AND a.outcome='SUCCESS'",
                Integer.class,key)).isOne();
            var individual=send(path+"?filter=id="+id,b.cookie,null);
            check(individual,200);
            var itemEditor=new Browser(b.cookie,b.csrf,header(individual,"ETag"));
            String unread="{\"action\":\"unread\",\"id\":\""+id+"\"}";
            var itemKey=UUID.randomUUID();
            check(post(learner("9655"),path,unread),404);
            check(post(itemEditor,path,unread,itemKey),200);
            var current=send(path,b.cookie,null);
            var currentSnapshot=new Browser(b.cookie,b.csrf,header(current,"ETag"));
            var competing=race(()->post(currentSnapshot,path,bulk),()->post(currentSnapshot,path,bulk));
            assertThat(competing.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            var prefs=send(path+"?filter=preferences",b.cookie,null);
            var channels=(tools.jackson.databind.node.ObjectNode)check(prefs,200).get("preferences");
            var editor=new Browser(b.cookie,b.csrf,header(prefs,"ETag"));
            channels.putArray("muted").add("Funding");
            check(post(editor,path+"/preferences",channels.toString()),400);
            channels.putArray("muted").add("Practice").add("Practice");
            check(post(editor,path+"/preferences",channels.toString()),400);
            channels.putArray("muted").add("Practice");
            channels.put("zone","Unknown");
            check(post(editor,path+"/preferences",channels.toString()),400);
            channels.put("zone","UTC");
            check(post(new Browser(b.cookie,b.csrf,header(prefs,"ETag")),path+"/preferences",channels.toString()),200);
            check(send(destination,b.cookie,null),404);
            check(post(itemEditor,path,unread,itemKey),404);
            var again=send(path+"?filter=preferences",b.cookie,null);
            channels.putArray("muted");
            check(post(editor,path+"/preferences",channels.toString()),412);
            check(post(new Browser(b.cookie,b.csrf,header(again,"ETag")),path+"/preferences",channels.toString()),200);
            check(send(destination,b.cookie,null),200);
            assertThat(check(send(path,b.cookie,null),200).get("items").size()).isOne();
        }

        @Test void individualAndBulkShareSnapshotBoundary() throws Exception {
            var b=learner("9656");
            var item=catalogue().get("challenge-1");
            study(b,PROGRESS,command(item,"start"));
            check(post(revision(b),PRACTICE,practice(item,"a")),200);
            projectNotices();
            String path="/me/notifications";
            var all=send(path,b.cookie,null);
            var id=check(all,200).get("items").get(0).get("id").asString();
            var one=send(path+"?filter=id="+id,b.cookie,null);
            var bulk=new Browser(b.cookie,b.csrf,header(all,"ETag"));
            var single=new Browser(b.cookie,b.csrf,header(one,"ETag"));
            var results=race(()->post(bulk,path,"{\"action\":\"readAll\",\"confirmed\":true}"),
                ()->post(single,path,"{\"action\":\"archive\",\"id\":\""+id+"\"}"));
            assertThat(results.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            var after=check(send(path+"?filter=id="+id,b.cookie,null),200).get("items").get(0);
            assertThat(after.get("archived").asBoolean()).isNotEqualTo(after.get("read").asBoolean());
        }

        @Test void concurrentInboxAndPreferenceInitialization() throws Exception {
            var b=learner("9654");
            var item=catalogue().get("challenge-1");
            study(b,PROGRESS,command(item,"start"));
            check(post(revision(b),PRACTICE,practice(item,"a")),200);
            projectNotices();
            String path="/me/notifications";
            var r=send(path,b.cookie,null);
            assertThat(check(r,200).get("unread").asInt()).isOne();
            var p=send(path+"?filter=preferences",b.cookie,null);
            var channels=(tools.jackson.databind.node.ObjectNode)check(p,200).get("preferences");
            channels.put("reduce",true);
            var pair=race(()->post(new Browser(b.cookie,b.csrf,header(r,"ETag")),path,
                "{\"action\":\"readAll\",\"confirmed\":true}"),
                ()->post(new Browser(b.cookie,b.csrf,header(p,"ETag")),path+"/preferences",channels.toString()));
            for (var response:pair) check(response,200);
            var after=check(send(path,b.cookie,null),200);
            assertThat(after.get("unread").asInt()).isZero();
            assertThat(after.get("preferences").get("reduce").asBoolean()).isTrue();
        }

        @Test void concurrentPractice() throws Exception {
            var id=catalogue().get("challenge-1");
            var b=learner("9608");
            study(b,PROGRESS,command(id,"start"));
            var current=revision(b);
            var key=UUID.randomUUID();
            var pair=race(()->post(current,PRACTICE,practice(id,"a"),key),()->post(current,PRACTICE,practice(id,"a"),key));
            assertThat(check(pair.getFirst(),200)).isEqualTo(check(pair.getLast(),200));
            assertThat(evidence(b,id)).isEqualTo("1:1:0:1:2");
            var snapshot=educationSnapshot();
            context.close();
            start();
            assertThat(educationSnapshot()).isEqualTo(snapshot);
            check(post(current,PRACTICE,practice(id,"a"),key),200);
        }
    }

    @Nested class CompanyTenancy {
        private Browser recruitmentTag(Browser b,String tag) { return new Browser(b.cookie,b.csrf,tag); }
        private Browser publishedHunter(String subject) throws Exception {
            var b=active(subject,"hunter-"+subject);
            publish(b,true);
            consent(b,0,true);
            return b;
        }
        private void publish(Browser b,boolean visible) throws Exception {
            var r=send("/me/profile",b.cookie,null);
            var prefs=(tools.jackson.databind.node.ObjectNode)check(r,200).get("preferences");
            prefs.put("visible",visible);
            check(post(recruitmentTag(b,header(r,"ETag")),"/me/profile",prefs.toString()),200);
        }
        private void consent(Browser b,int version,boolean on) throws Exception {
            check(post(recruitmentTag(b,"\""+version+"\""),"/me/recruitment",
                "{\"granted\":"+on+",\"confirmed\":true}"),200);
        }
        private JsonNode page(Browser b,String path) throws Exception {
            var response=send(path,b.cookie,null);
            assertThat(header(response,"Cache-Control")).contains("no-store");
            return check(response,200).get("items");
        }
        private String alias(Browser b) throws Exception {
            return check(send("/me/profile",b.cookie,null),200).at("/card/slug").asString();
        }



        private JsonNode recruitmentState(UUID org,String slug) {
            return mapper.readTree(sql.queryForObject("SELECT test_recruitment_state(?,?)::text",String.class,org,slug));
        }

        private String introduction(String slug) {
            return """
                {"slug":"%s","title":"Developer role","message":"Private introduction for the audit fixture","confirmed":true}
                """.formatted(slug);
        }

        @Test void recruitmentHistoricalMatrix() throws Exception {
            var owner=company("8610");
            var org=create(owner.sid,"matrix-team",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var b=owner.browser;
            var root="/organizations/"+org;
            var path=root+"/interests";
            int n=8611;
            for(String status:List.of("sent","declined","withdrawn","accepted","Closed")) {
                var subject=Integer.toString(n++);
                var h=publishedHunter(subject);
                var slug=alias(h);
                var talent=root+"/talent?filter=slug="+slug;
                var actor=recruitmentTag(b,page(b,talent).get(0).get("validator").asString());
                var key=UUID.randomUUID();
                var offer=check(post(actor,path,introduction(slug),key),200);
                var id=offer.get("id").asString();
                String response="/me/interests/"+id+"/responses";
                String decision=status.equals("declined")?"declined":"accepted";
                String body="{\"decision\":\""+decision+"\",\"confirmed\":true}";
                String withdraw="{\"action\":\"withdraw\",\"confirmed\":true}";
                var recipient=recruitmentTag(h,"\"1\"");
                if(status.equals("withdrawn")) {
                    check(post(recruitmentTag(b,page(b,path).get(0).get("validator").asString()),path+"/"+id,withdraw),200);
                } else if(!status.equals("sent")) {
                    check(post(recipient,response,body),200);
                }
                String move="{\"action\":\"move\",\"stage\":\"Discussion\"}";
                if(status.equals("Closed")) {
                    check(post(recruitmentTag(b,page(b,path).get(0).get("validator").asString()),path+"/"+id,
                        "{\"action\":\"move\",\"stage\":\"Closed\"}"),200);
                }
                var staff=recruitmentTag(b,page(b,path).get(0).get("validator").asString());
                var item=page(h,"/me/interests").get(0);
                assertThat(item.get("status").asString()).isEqualTo(status.equals("Closed")?"accepted":status);
                assertThat(item.toString()).doesNotContain("stage","canRespond","historical","consentVersion","recipientId");
                if(!status.equals("sent")) check(post(recruitmentTag(h,"\""+item.get("version").asLong()+"\""),response,body),409);
                if(status.equals("Closed")) check(post(staff,path+"/"+id,move),409);
                if(status.equals("sent")) {
                    manage("verification",org,null,"restricted",2);
                    assertThat(page(h,"/me/interests").size()).isZero();
                    manage("verification",org,null,"pending",3);
                    manage("verification",org,null,"verified",4);
                    assertThat(page(h,"/me/interests").size()).isOne();
                    sql.queryForObject("SELECT test_recruitment_eligibility(?,'revoke')",Object.class,slug);
                    assertThat(page(b,path).size()).isZero();
                    assertThat(send("/me/interests",h.cookie,null).statusCode()).isIn(401,403);
                    sql.queryForObject("SELECT test_recruitment_eligibility(?,'restore')",Object.class,slug);
                    sql.queryForObject("SELECT test_recruitment_eligibility(?,'restricted')",Object.class,slug);
                    assertThat(page(b,path).size()).isZero();
                    check(send("/me/interests",h.cookie,null),401);
                    sql.queryForObject("SELECT test_recruitment_eligibility(?,'active')",Object.class,slug);
                    h=login(subject);
                    assertThat(page(h,"/me/interests").size()).isOne();
                }
                var previous=recruitmentState(org,slug);
                assertThat(previous.get("binding").asInt()).isOne();
                consent(h,1,false);
                consent(h,2,false);
                assertThat(recruitmentState(org,slug).get("consent").asInt()).isEqualTo(2);
                assertThat(page(h,"/me/interests").size()).isZero();
                assertThat(page(b,path).size()).isZero();
                check(post(recruitmentTag(h,"\"1\""),response,body),403);
                check(post(staff,path+"/"+id,withdraw),403);
                check(post(staff,path+"/"+id,move),403);
                check(post(actor,path,introduction(slug),key),403);
                consent(h,2,true);
                assertThat(page(h,"/me/interests").size()).isZero();
                assertThat(page(b,path).size()).isZero();
                check(post(recruitmentTag(b,page(b,talent).get(0).get("validator").asString()),path,introduction(slug)),409);
                var after=recruitmentState(org,slug);
                assertThat(after.get("history")).isEqualTo(previous.get("history"));
                assertThat(after.get("binding").asInt()).isOne();
                assertThat(after.get("events").asInt()).isEqualTo(3);
                assertThat(after.get("audits").asInt()).isGreaterThanOrEqualTo(3);
            }
        }



        @Test void recruitmentTenantBoundaries() throws Exception {
            var first=company("8630");
            var second=company("8631");
            var a=create(first.sid,"matrix-alpha",UUID.randomUUID());
            var b=create(second.sid,"matrix-beta",UUID.randomUUID());
            var actor=first.browser;
            String left="/organizations/"+a,right="/organizations/"+b;
            manage("verification",a,null,"verified",1);
            manage("verification",b,null,"verified",1);
            var seat=manage("enroll",b,first.uid,"recruiter",0);
            var h=publishedHunter("8632");
            var slug=alias(h);
            publishedHunter("8633");
            var cursor=check(send(left+"/talent?limit=1",actor.cookie,null),200).get("nextCursor").asString();
            check(send(right+"/talent?limit=1&cursor="+cursor,actor.cookie,null),400);
            String talent="/talent?filter=slug="+slug;
            var sender=recruitmentTag(actor,page(actor,left+talent).get(0).get("validator").asString());
            check(post(sender,right+"/interests",introduction(slug)),412);
            var key=UUID.randomUUID();
            var intro=check(post(sender,left+"/interests",introduction(slug),key),200);
            check(post(sender,right+"/interests/"+intro.get("id").asString(),
                "{\"action\":\"withdraw\",\"confirmed\":true}"),403);
            var list=page(actor,left+"/collections?filter=kind=saved").get(0);
            var writer=recruitmentTag(actor,list.get("validator").asString());
            var save="{\"action\":\"save\",\"slug\":\""+slug+"\"}";
            check(post(writer,right+"/collections",save),412);
            var results=race(()->post(writer,left+"/collections",save),()->post(writer,left+"/collections",save));
            assertThat(results.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,412);
            assertThat(page(actor,right+"/collections").toString()).doesNotContain(slug);
            var rightSender=recruitmentTag(actor,page(actor,right+talent).get(0).get("validator").asString());
            check(post(rightSender,right+"/interests",introduction(slug),key),200);
            manage("remove",b,seat,null,1);
            check(post(rightSender,right+"/interests",introduction(slug),key),403);
            assertThat(page(h,"/me/interests").size()).isOne();
            assertThat(page(actor,left+"/interests").size()).isOne();
            var failed=company("8634");
            var denied=create(failed.sid,"matrix-failed",UUID.randomUUID());
            manage("verification",denied,null,"failed",1);
            check(send("/organizations/"+denied+"/talent",failed.browser.cookie,null),403);
        }
        @Test void recruitmentDisplacementHistory() throws Exception {
            var owner=company("8620");
            var org=create(owner.sid,"displacement-team",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var b=owner.browser;
            var root="/organizations/"+org;
            String lists=root+"/collections",compare=lists+"?filter=kind=comparison";
            var people=new java.util.ArrayList<Browser>();
            for(int i=1;i<=5;i++) {
                var h=publishedHunter("862"+i);
                people.add(h);
                if(i<5) selectCandidate(b,lists,"compare",alias(h));
            }
            var d=people.get(3);
            var slug=alias(d);
            selectCandidate(b,lists,"save",slug);
            var tag=check(send(lists,b.cookie,null),200).get("createValidator").asString();
            check(post(recruitmentTag(b,tag),lists,"{\"action\":\"create\",\"title\":\"Team\",\"description\":\"Group\"}"),200);
            var group=page(b,lists+"?filter=kind=custom").get(0);
            check(post(recruitmentTag(b,group.get("validator").asString()),lists,
                "{\"action\":\"addMember\",\"collectionId\":\""+group.get("id").asString()+"\",\"slug\":\""+slug+"\"}"),200);
            var person=page(b,root+"/talent?filter=slug="+slug).get(0);
            check(post(recruitmentTag(b,person.get("validator").asString()),root+"/interests",introduction(slug)),200);
            var before=recruitmentState(org,slug);
            assertThat(before.get("retained").asInt()).isEqualTo(4);
            assertThat(before.get("memberships").asInt()).isOne();
            assertThat(before.get("saved").asBoolean()).isTrue();
            consent(d,1,false);
            assertThat(recruitmentState(org,slug).get("retained").asInt()).isEqualTo(4);
            assertThat(page(b,compare).get(0).get("candidates").size()).isEqualTo(3);
            selectCandidate(b,lists,"compare",alias(people.getLast()));
            var after=recruitmentState(org,slug);
            for(String field:List.of("retained","saved","memberships","relationship","history","binding"))
                assertThat(after.get(field)).isEqualTo(before.get(field));
            assertThat(after.get("compared").asBoolean()).isFalse();
            assertThat(after.get("displacements").asInt()).isOne();
            consent(d,2,true);
            assertThat(page(b,compare).toString()).doesNotContain(slug);
            consent(people.get(0),1,false);
            consent(people.get(1),1,false);
            selectCandidate(b,lists,"compare",slug);
            assertThat(recruitmentState(org,alias(people.get(0))).get("compared").asBoolean()).isFalse();
            consent(people.get(1),2,true);
            assertThat(page(b,compare).get(0).get("candidates").size()).isEqualTo(4);
        }

        private void selectCandidate(Browser b,String path,String action,String slug) throws Exception {
            var list=page(b,path+"?filter=kind="+(action.equals("compare")?"comparison":"saved")).get(0);
            check(post(recruitmentTag(b,list.get("validator").asString()),path,
                "{\"action\":\""+action+"\",\"slug\":\""+slug+"\"}"),200);
        }
        @Test void recruitmentReadAndRestorationRaces() throws Exception {
            var owner=company("8410");
            var org=create(owner.sid,"recruit-six",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var b=owner.browser;
            var root="/organizations/"+org;
            var path=root+"/collections";
            var people=new java.util.ArrayList<Browser>();
            for(int i=1;i<=5;i++) {
                var h=publishedHunter("841"+i);
                people.add(h);
                if(i<5) {
                    var list=page(b,path+"?filter=kind=comparison").get(0);
                    check(post(recruitmentTag(b,list.get("validator").asString()),path,
                        "{\"action\":\"compare\",\"slug\":\""+alias(h)+"\"}"),200);
                }
            }
            var recipient=people.getFirst();
            var slug=alias(recipient);
            var candidate=page(b,root+"/talent?filter=slug="+slug).get(0);
            var offer=check(post(recruitmentTag(b,candidate.get("validator").asString()),root+"/interests","""
                {"slug":"%s","title":"Developer role","message":"Please consider this opportunity","confirmed":true}
                """.formatted(slug)),200);
            var event=sql.queryForObject("SELECT id FROM outbox WHERE aggregate_key=? AND event_type='interest.changed.v1'",
                UUID.class,offer.get("id").asString());
            var dispatch=context.getBean(com.mergebase.audit.application.Dispatch.class);
            var job=dispatch.claim(event);
            var effects=new java.util.concurrent.atomic.AtomicInteger();
            assertThat(dispatch.consume(job,effects::incrementAndGet)).isTrue();
            assertThat(dispatch.consume(job,effects::incrementAndGet)).isFalse();
            assertThat(effects.get()).isOne();

            var reads=race(()->send("/me/interests",recipient.cookie,null),
                ()->post(recruitmentTag(recipient,"\"1\""),"/me/recruitment","{\"granted\":false,\"confirmed\":true}"));
            var items=check(reads.get(0),200).get("items");
            assertThat(items.size()).isIn(0,1);
            if(items.size()==1) assertThat(items.get(0).get("id")).isEqualTo(offer.get("id"));
            check(reads.get(1),200);
            assertThat(page(recipient,"/me/interests").size()).isZero();
            var reduced=page(b,path+"?filter=kind=comparison").get(0);
            assertThat(reduced.get("candidates").size()).isEqualTo(3);
            var replacement=alias(people.getLast());
            var writes=race(()->post(recruitmentTag(recipient,"\"2\""),"/me/recruitment",
                    "{\"granted\":true,\"confirmed\":true}"),
                ()->post(recruitmentTag(b,reduced.get("validator").asString()),path,
                    "{\"action\":\"compare\",\"slug\":\""+replacement+"\"}"));
            check(writes.get(0),200);
            assertThat(writes.get(1).statusCode()).isIn(200,409);
            boolean displaced=writes.get(1).statusCode()==200;
            var members=page(b,path+"?filter=kind=comparison").get(0).get("candidates");
            assertThat(members.size()).isEqualTo(4);
            assertThat(members.toString()).contains(displaced?replacement:slug).doesNotContain(displaced?slug:replacement);
            assertThat(page(recipient,"/me/interests").size()).isZero();
        }
        @Test void introductionOrderingAndReplay() throws Exception {
            var owner=company("8281");
            var org=create(owner.sid,"recruit-four",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var base="/organizations/"+org;
            var b=owner.browser;
            var path=base+"/interests";
            for (int i=0;i<4;i++) {
                var h=publishedHunter("828"+(i+2));
                var slug=alias(h);
                var item=page(b,base+"/talent?filter=slug="+slug).get(0);
                assertThat(item.has("_binding")).isFalse();
                var sender=recruitmentTag(b,item.get("validator").asString());
                var body="""
                    {"slug":"%s","title":"Developer role","message":"Please consider this opportunity","confirmed":true}
                    """.formatted(slug);
                var recipient=recruitmentTag(h,"\"1\"");
                String withdraw="{\"granted\":false,\"confirmed\":true}";
                if (i==0) {
                    var results=race(()->post(sender,path,body),()->post(recipient,"/me/recruitment",withdraw));
                    assertThat(results.get(0).statusCode()).isIn(200,403);
                    check(results.get(1),200);
                    assertThat(page(h,"/me/interests").size()).isZero();
                    continue;
                }
                var sends=race(()->post(sender,path,body),()->post(sender,path,body));
                assertThat(sends.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,409);
                var intro=page(h,"/me/interests").get(0);
                var id=intro.get("id").asString();
                var response="/me/interests/"+id+"/responses";
                var accept="{\"decision\":\"accepted\",\"confirmed\":true}";
                var decline="{\"decision\":\"declined\",\"confirmed\":true}";
                if (i==1) {
                    var replies=race(()->post(recipient,response,accept),()->post(recipient,response,decline));
                    assertThat(replies.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,412);
                } else if (i==2) {
                    var replies=race(()->post(recipient,response,accept),()->post(recipient,"/me/recruitment",withdraw));
                    assertThat(replies.get(0).statusCode()).isIn(200,403);
                    check(replies.get(1),200);
                    consent(h,2,true);
                    assertThat(page(h,"/me/interests").size()).isZero();
                    check(post(recipient,response,decline),403);
                } else {
                    var current=page(b,path+"?filter=status=sent").get(0);
                    var actor=recruitmentTag(b,current.get("validator").asString());
                    var replies=race(()->post(recipient,response,accept),
                        ()->post(actor,path+"/"+id,"{\"action\":\"withdraw\",\"confirmed\":true}"));
                    assertThat(replies.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,412);
                    assertThat(page(h,"/me/interests").get(0).get("status").asString()).isIn("accepted","withdrawn");
                }
            }
        }

        @Test void tenantListsCursorsAndRevocation() throws Exception {
            var owner=company("8300");
            var other=company("8301");
            var org=create(owner.sid,"recruit-five",UUID.randomUUID());
            var base="/organizations/"+org;
            var b=owner.browser;
            var lists=base+"/collections";
            var talent=base+"/talent";
            check(send(talent,b.cookie,null),403);
            manage("verification",org,null,"verified",1);
            var seat=manage("enroll",org,other.uid,"viewer",0);
            check(send(lists,other.browser.cookie,null),403);
            var h=publishedHunter("8302");
            var slug=alias(h);
            var second=publishedHunter("8303");
            var firstPage=check(send(talent+"?limit=1",b.cookie,null),200);
            var cursor=firstPage.get("nextCursor").asString();
            check(send(talent+"?limit=1&cursor="+cursor+"&sort=oldest",b.cookie,null),400);
            check(send(talent+"?limit=1&cursor="+cursor+"a",b.cookie,null),400);
            var next=page(b,talent+"?limit=1&cursor="+cursor);
            assertThat(next.get(0).get("slug")).isNotEqualTo(firstPage.at("/items/0/slug"));
            check(send(talent+"?filter=availability=true",b.cookie,null),400);
            var command="{\"action\":\"create\",\"title\":\"Team\",\"description\":\"People\"}";
            var creation=check(send(lists,b.cookie,null),200).get("createValidator").asString();
            var writer=recruitmentTag(b,creation);
            var results=race(()->post(writer,lists,command),()->post(writer,lists,command));
            assertThat(results.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,412);
            var list=page(b,lists+"?filter=kind=custom").get(0);
            var id=list.get("id").asString();
            var tag=list.get("validator").asString();
            String archive="{\"action\":\"archive\",\"confirmed\":true,\"collectionId\":\""+id+"\"}";
            check(post(recruitmentTag(b,tag),lists,archive),200);
            var archived=page(b,lists+"?filter=kind=custom").get(0);
            check(post(recruitmentTag(b,archived.get("validator").asString()),lists,archive),409);
            var before=page(b,talent+"?filter=slug="+slug).get(0);
            consent(h,1,false);
            consent(h,2,true);
            var after=page(b,talent+"?filter=slug="+slug).get(0);
            assertThat(after.get("validator")).isNotEqualTo(before.get("validator"));
            manage("remove",org,seat,null,1);
            manage("verification",org,null,"restricted",2);
            check(send(talent+"?limit=1&cursor="+cursor,b.cookie,null),403);
        }
        @Test void consentBindingAndCurrentInbox() throws Exception {
            var owner=company("8101");
            var org=create(owner.sid,"recruit-one",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var b=publishedHunter("8102");
            var base="/organizations/"+org;
            var slug=alias(b);
            var candidate=page(owner.browser,base+"/talent?filter=slug="+slug).get(0);
            var sender=recruitmentTag(owner.browser,candidate.get("validator").asString());
            var key=UUID.randomUUID();
            var body="""
                {"slug":"%s","title":"Java developer","message":"Please consider this opportunity","confirmed":true}
                """.formatted(slug);
            var offer=check(post(sender,base+"/interests",body,key),200);
            String path="/me/interests/"+offer.get("id").asString()+"/responses";
            var accept="{\"decision\":\"accepted\",\"confirmed\":true}";
            consent(b,1,true);
            assertThat(page(b,"/me/interests").size()).isOne();
            publish(b,false);
            assertThat(page(b,"/me/interests").size()).isZero();
            publish(b,true);
            assertThat(page(b,"/me/interests").size()).isOne();
            var reply=UUID.randomUUID();
            check(post(recruitmentTag(b,"\"1\""),path,accept,reply),200);
            assertThat(page(b,"/me/interests").get(0).has("stage")).isFalse();
            consent(b,1,false);
            assertThat(page(b,"/me/interests").size()).isZero();
            consent(b,2,true);
            assertThat(page(b,"/me/interests").size()).isZero();
            assertThat(page(owner.browser,base+"/interests").size()).isZero();
            assertThat(page(owner.browser,base+"/talent?filter=slug="+slug).size()).isOne();
            check(post(recruitmentTag(b,"\"1\""),path,accept,reply),403);
            check(post(sender,base+"/interests",body,key),409);
            check(post(sender,base+"/interests",body),409);
        }

        @Test void retainedCapacityAndDisplacement() throws Exception {
            var owner=company("8110");
            var org=create(owner.sid,"recruit-two",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var path="/organizations/"+org+"/collections";
            var b=owner.browser;
            var people=new java.util.ArrayList<Browser>();
            for (int i=1;i<=5;i++) {
                var hunter=publishedHunter("811"+i);
                people.add(hunter);
                var list=page(b,path+"?filter=kind=comparison").get(0);
                var command="{\"action\":\"compare\",\"slug\":\""+alias(hunter)+"\"}";
                check(post(recruitmentTag(b,list.get("validator").asString()),path,command),i==5?409:200);
                if (i==5) {
                    consent(people.getFirst(),1,false);
                    var reduced=page(b,path+"?filter=kind=comparison").get(0);
                    assertThat(reduced.get("candidates").size()).isEqualTo(3);
                    var replacement=recruitmentTag(b,reduced.get("validator").asString());
                    var before=sql.queryForObject("SELECT test_recruitment_snapshot()",String.class);
                    sql.update("INSERT INTO test_fault VALUES ('recruitment.displace')");
                    try { check(post(replacement,path,command),503); }
                    finally { sql.update("DELETE FROM test_fault WHERE action='recruitment.displace'"); }
                    assertThat(sql.queryForObject("SELECT test_recruitment_snapshot()",String.class)).isEqualTo(before);
                    var attempts=race(()->post(replacement,path,command),()->post(replacement,path,command));
                    assertThat(attempts.stream().map(HttpResponse::statusCode).sorted().toList()).containsExactly(200,412);
                    consent(people.getFirst(),2,true);
                    var restored=page(b,path+"?filter=kind=comparison").get(0);
                    assertThat(restored.get("candidates").size()).isEqualTo(4);
                    assertThat(restored.toString()).doesNotContain(alias(people.getFirst()));
                }
            }
        }

        private static final String SEATS="/me/organizations";
        private static final String BODY="""
            {"name":"Studio Labs","industry":"Software","size":"Small","region":"North",
             "website":"https://example.invalid","technology":"Java","goals":"Learn","sponsorship":"None","published":true}
            """;
        private record Member(Browser browser,UUID uid,UUID sid) {}

        private Member company(String subject) throws Exception {
            var b=login(subject);
            var r=post(b,"/me/onboarding","""
                {"name":"Test","handle":"studio-%s","stage":"Review","company":"Fictional",
                 "roles":["Company"],"active":"Company","skills":["Git"],"objectives":["Practice"],
                 "answers":{"Company.Discovery goal":"Learning","Company.Hiring interest":"None"}}
                """.formatted(subject));
            check(r,200);
            var active=authenticated(post(new Browser(b.cookie,b.csrf,header(r,"ETag")),"/me/completion",CONFIRM));
            var p=context.getBean(Identity.class).resolve(active.cookie.split("=")[1],false).orElseThrow();
            return new Member(active,p.session().accountId(),p.sessionId());
        }

        private UUID create(UUID sid,String slug,UUID key) {
            return sql.queryForObject("SELECT test_provision(?,?,?,?)",UUID.class,sid,slug,"Company "+slug,key);
        }

        private UUID manage(String task,UUID org,UUID target,String choice,long expected) {
            return sql.queryForObject("SELECT test_seat(?,?,?,?,?)",UUID.class,task,org,target,choice,expected);
        }

        private String snapshot() {
            return sql.queryForObject("""
                SELECT jsonb_build_array(test_company_snapshot(),(SELECT count(*) FROM command_receipt),
                    (SELECT count(*) FROM audit_event),(SELECT count(*) FROM outbox))::text
                """,String.class);
        }

        private Browser source(Member member) throws Exception {
            var b=member.browser;
            var r=send(SEATS,b.cookie,null);
            check(r,200);
            return new Browser(b.cookie,b.csrf,header(r,"ETag"));
        }

        private String edit(UUID org) { return "/organizations/"+org+"/profile"; }

        private JsonNode seats(Member member,String query) throws Exception {
            return check(send(SEATS+query,member.browser.cookie,null),200).path("items");
        }

        private void refused(org.assertj.core.api.ThrowableAssert.ThrowingCallable call) {
            assertThatThrownBy(call).isInstanceOf(DataAccessException.class);
        }

        @Test void bootstrapAndSlugContention() throws Exception {
            var a=company("4101");
            var b=company("4102");
            var key=UUID.randomUUID();
            var ordinary=active("4103","ordinary-tenant");
            var sid=context.getBean(Identity.class).resolve(ordinary.cookie.split("=")[1],false).orElseThrow().sessionId();
            var before=snapshot();
            refused(() -> create(UUID.randomUUID(),"fake",key));
            refused(() -> create(sid,"fake",key));
            refused(() -> create(a.sid,"No Space",key));
            check(send(SEATS,ordinary.cookie,null),403);
            assertThat(snapshot()).isEqualTo(before);
            var org=create(a.sid,"stable",key);
            assertThat(create(a.sid,"stable",key)).isEqualTo(org);
            refused(() -> create(a.sid,"other",key));
            refused(() -> create(b.sid,"stable",UUID.randomUUID()));
            var seat=seats(a,"").get(0);
            assertThat(seat.path("role").asString()).isEqualTo("owner");
            assertThat(seat.path("verification").asString()).isEqualTo("pending");
            assertThat(seat.path("id").asString()).isEqualTo(org.toString());
            assertThat(sql.queryForObject("""
                SELECT count(*) FROM audit_event WHERE user_id=? AND org_id=? AND actor_kind='USER'
                AND action IN ('company.create','membership.owner')
                """,Integer.class,a.uid,org)).isEqualTo(2);
            var gate=new CyclicBarrier(2);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var attempts=List.of(a,b).stream().map(m -> pool.submit(() -> {
                    gate.await(5,TimeUnit.SECONDS);
                    try { create(m.sid,"contested",UUID.randomUUID()); return true; }
                    catch (org.springframework.dao.DuplicateKeyException expected) { return false; }
                })).toList();
                assertThat(List.of(attempts.getFirst().get(),attempts.getLast().get())).containsExactlyInAnyOrder(true,false);
            }
            assertThat(seats(a,"").size()+seats(b,"").size()).isEqualTo(2);
        }

        @Test void profilesPublicationAndTenantReceipts() throws Exception {
            var owner=company("4201");
            var one=create(owner.sid,"first-studio",UUID.randomUUID());
            var two=create(owner.sid,"second-studio",UUID.randomUUID());
            check(send("/companies/first-studio",null,null),404);
            var b=source(owner);
            var key=UUID.randomUUID();
            for (String field:List.of("verification","owner","id","org_id","members","slug"))
                check(post(b,edit(one),BODY.replace("{","{\""+field+"\":\"invalid\",")),400);
            check(post(b,edit(one),BODY.replace("https://","http://")),400);
            check(post(b,edit(one),BODY.replace("https://","https://user@")),400);
            check(post(b,edit(one),BODY.replace("{","{\"name\":\"duplicate\",")),400);
            check(send(edit(one),b.cookie,BODY,"Origin",ORIGIN),403);
            var blocked=send(edit(one),b.cookie,BODY,"Origin","https://other.invalid","X-CSRF-Token",b.csrf);
            assertThat(blocked.statusCode()).isEqualTo(403);
            assertThat(blocked.headers().firstValue("Access-Control-Allow-Origin")).isEmpty();
            var preflight=http.send(HttpRequest.newBuilder(URI.create(base+edit(one))).header("Origin",ORIGIN)
                    .header("Access-Control-Request-Method","POST")
                    .header("Access-Control-Request-Headers","x-csrf-token,if-match,idempotency-key")
                    .method("OPTIONS",HttpRequest.BodyPublishers.noBody()).build(),BodyHandlers.ofString());
            assertThat(header(preflight,"Access-Control-Allow-Origin")).isEqualTo(ORIGIN);
            assertThat(header(preflight,"Access-Control-Allow-Credentials")).isEqualTo("true");
            var first=post(b,edit(one),BODY,key);
            check(first,200);
            assertThat(check(send("/companies/first-studio",null,null),200)).isEqualTo(mapper.readTree(BODY));
            check(post(b,edit(one),BODY,key),200);
            check(post(b,edit(one),BODY.replace("North","South"),key),409);
            check(post(b,edit(two),BODY,key),412);
            check(post(source(owner),edit(two),BODY,key),200);
            assertThat(sql.queryForObject("""
                SELECT count(DISTINCT a.org_id) FROM command_receipt r JOIN audit_event a ON a.id=r.id
                WHERE r.org_id=a.org_id AND r.idem_key=? AND a.user_id=? AND a.actor_kind='USER'
                AND a.metadata='{"source":"INTERNAL"}'::jsonb AND a.action='company.edit'
                """,Integer.class,key,owner.uid)).isEqualTo(2);
            assertThat(sql.queryForObject("""
                SELECT count(*) FROM outbox WHERE aggregate_key=? AND event_type='organization.changed.v1'
                AND aggregate_version=2 AND envelope->>'correlationId'=?
                """,Integer.class,one.toString(),header(first,"X-Correlation-ID"))).isOne();
            check(post(source(owner),edit(one),BODY.replace("true","false")),200);
            check(send("/companies/first-studio",null,null),404);
        }

        @Test void membershipContinuityAndRevocation() throws Exception {
            var a=company("4301");
            var b=company("4302");
            var c=company("4303");
            var one=create(a.sid,"alpha-team",UUID.randomUUID());
            var two=create(b.sid,"beta-team",UUID.randomUUID());
            var seat=manage("enroll",one,b.uid,"recruiter",0);
            var other=manage("enroll",two,c.uid,"viewer",0);
            refused(() -> manage("enroll",one,b.uid,"viewer",0));
            refused(() -> manage("role",two,seat,"viewer",1));
            refused(() -> manage("remove",one,other,null,1));
            refused(() -> manage("role",one,seat,"owner",1));
            var owner=sql.queryForObject("""
                SELECT split_part(resource_key,':',2)::uuid FROM audit_event WHERE action='membership.owner' AND org_id=?
                """,UUID.class,one);
            refused(() -> manage("remove",one,owner,null,1));
            refused(() -> manage("role",one,owner,"viewer",1));
            refused(() -> manage("transfer",one,other,"owner",1));
            assertThat(seats(b,"?filter=role%3Drecruiter").get(0).path("id").asString()).isEqualTo(one.toString());
            assertThat(seats(b,"").size()).isEqualTo(2);
            check(post(source(b),edit(one),BODY),403);
            manage("role",one,seat,"viewer",1);
            assertThat(seats(b,"?filter=role%3Dviewer").size()).isOne();
            assertThat(seats(b,"?filter=role%3Drecruiter").size()).isZero();
            check(post(source(b),edit(one),BODY),403);
            manage("remove",one,seat,null,2);
            assertThat(seats(b,"").size()).isOne();
            assertThat(seats(b,"").get(0).path("id").asString()).isEqualTo(two.toString());
            assertThat(id(b.browser)).isEqualTo(b.uid);
            check(post(source(b),edit(one),BODY),403);
            refused(() -> manage("role",one,seat,"recruiter",3));
            assertThat(manage("restore",one,seat,"viewer",3)).isEqualTo(seat);
            assertThat(sql.queryForObject("""
                SELECT count(*) FROM audit_event WHERE org_id=? AND actor_kind='SYSTEM' AND resource_key=?
                """,Integer.class,one,"membership:"+seat)).isEqualTo(4);
            assertThat(sql.queryForObject("""
                SELECT count(*) FROM outbox WHERE aggregate_key=? AND event_type='membership.changed.v1'
                """,Integer.class,seat.toString())).isEqualTo(4);
        }

        @Test void lifecycleBlocksReplayAndPublication() throws Exception {
            var a=company("4401");
            var org=create(a.sid,"state-team",UUID.randomUUID());
            var key=UUID.randomUUID();
            var b=source(a);
            check(post(b,edit(org),BODY,key),200);
            refused(() -> manage("verification",org,null,"restricted",2));
            manage("verification",org,null,"verified",2);
            manage("verification",org,null,"restricted",3);
            assertThat(seats(a,"").size()).isZero();
            check(send("/companies/state-team",null,null),404);
            check(post(b,edit(org),BODY,key),403);
            refused(() -> manage("verification",org,null,"verified",4));
            manage("verification",org,null,"pending",4);
            manage("verification",org,null,"failed",5);
            assertThat(seats(a,"").get(0).path("verification").asString()).isEqualTo("failed");
            refused(() -> manage("verification",org,null,"verified",6));
        }

        @Test void scopedPagesAndRequestIsolation() throws Exception {
            var a=company("4501");
            var b=company("4502");
            var first=create(a.sid,"page-one",UUID.randomUUID());
            var second=create(a.sid,"page-two",UUID.randomUUID());
            var separate=create(b.sid,"private-team",UUID.randomUUID());
            String query="?limit=1&sort=oldest&q=company%20page";
            var page=check(send(SEATS+query,a.browser.cookie,null),200);
            assertThat(page.path("items").get(0).path("id").asString()).isEqualTo(first.toString());
            var next=query+"&cursor="+page.path("nextCursor").asString();
            assertThat(seats(a,next).get(0).path("id").asString()).isEqualTo(second.toString());
            check(send(SEATS+next,b.browser.cookie,null),400);
            check(send(SEATS+next+"x",a.browser.cookie,null),400);
            check(send(SEATS+next.replace("oldest","newest"),a.browser.cookie,null),400);
            for (String bad:List.of("?limit=101","?limit=1&limit=2","?org="+separate,"?filter=owner%3Dtrue"))
                check(send(SEATS+bad,a.browser.cookie,null),400);
            var before=snapshot();
            var actor=source(a);
            check(send(edit(separate),actor.cookie,BODY,"Origin",ORIGIN,"X-CSRF-Token",actor.csrf,
                    "Idempotency-Key",UUID.randomUUID().toString(),"If-Match",actor.tag,"X-Role","owner",
                    "X-Organization",separate.toString(),"X-Account-Id",b.uid.toString()),403);
            assertThat(snapshot()).isEqualTo(before);
            for (int i=0;i<3;i++) {
                var pair=race(() -> send(SEATS,a.browser.cookie,null),() -> send(SEATS,b.browser.cookie,null));
                assertThat(check(pair.getFirst(),200).toString()).doesNotContain(separate.toString());
                assertThat(check(pair.getLast(),200).toString()).doesNotContain(first.toString(),second.toString());
            }
            check(post(actor,edit(first),BODY),200);
            check(send(SEATS+next,a.browser.cookie,null),400);
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var operator=gateway.login(gateway.active("Restricted Superadmin"));
            check(send(SEATS,operator.cookies(),null),401);
            check(send(SEATS,a.browser.cookie+"; "+operator.cookies(),null),200);
            check(send("/admin/session",a.browser.cookie,null),401);
        }

        @Test void rollbackAndPrivileges() throws Exception {
            var a=company("4601");
            var b=company("4602");
            var before=snapshot();
            for (String failure:List.of("organization","membership","company.create","membership.owner",
                    "command_receipt","organization.changed.v1","membership.changed.v1","audit.recorded.v1")) {
                sql.update("INSERT INTO test_fault VALUES (?)",failure);
                try { refused(() -> create(a.sid,"rollback",UUID.randomUUID())); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(snapshot()).isEqualTo(before);
            }
            var org=create(a.sid,"rollback",UUID.randomUUID());
            var seat=manage("enroll",org,b.uid,"viewer",0);
            var src=source(a);
            before=snapshot();
            for (String change:List.of("role","remove")) {
                sql.update("INSERT INTO test_fault VALUES (?)","membership."+change);
                try { refused(() -> manage(change,org,seat,change.equals("role")?"recruiter":null,1)); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(snapshot()).isEqualTo(before);
            }
            for (String fault:List.of("company.edit","organization.changed.v1","command_receipt","audit.recorded.v1")) {
                sql.update("INSERT INTO test_fault VALUES (?)",fault);
                try { check(post(src,edit(org),BODY),503); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(snapshot()).isEqualTo(before);
            }
            for (String table:List.of("organization","membership"))
                for (String statement:List.of("SELECT * FROM "+table,"UPDATE "+table+" SET version=1 WHERE false",
                        "DELETE FROM "+table+" WHERE false","INSERT INTO "+table+" DEFAULT VALUES"))
                    forbidden(statement);
            forbidden("SELECT manage_company('enroll',null,null,'viewer',0,null)");
            forbidden("SELECT provision_company(null,'bad','bad',null,null)");
            forbidden("SELECT company_context('bad',null,null,null)");
            forbidden("SELECT company_owner('bad',null,null,null)");
            forbidden("SELECT edit_company('bad',null,null,null,null,null,5)");
            assertThat(snapshot()).isEqualTo(before);
        }

        private void forbidden(String statement) {
            assertThatThrownBy(() -> sql.execute(statement)).rootCause().isInstanceOfSatisfying(java.sql.SQLException.class,
                    problem -> assertThat(problem.getSQLState()).isEqualTo("42501"));
        }

        private int contenders(String task,UUID tenant,UUID target,String role,int expected) throws Exception {
            var ready=new CyclicBarrier(2);
            var pids=ConcurrentHashMap.<Integer>newKeySet();
            Callable<Integer> run=() -> {
                try (var conn=sql.getDataSource().getConnection();
                     var call=conn.prepareStatement("SELECT test_seat(?,?,?,?,?)")) {
                    conn.setAutoCommit(false);
                    pids.add(conn.unwrap(org.postgresql.PGConnection.class).getBackendPID());
                    try (var setup=conn.createStatement()) { setup.execute("SET LOCAL lock_timeout='2s'"); }
                    call.setQueryTimeout(5);
                    call.setString(1,task);
                    call.setObject(2,tenant);
                    call.setObject(3,target);
                    call.setString(4,role);
                    call.setLong(5,expected);
                    ready.await(5,TimeUnit.SECONDS);
                    try {
                        try (var result=call.executeQuery()) { assertThat(result.next()).isTrue(); }
                        conn.commit();
                        return 1;
                    } catch (java.sql.SQLException denied) {
                        conn.rollback();
                        assertThat(denied.getSQLState()).isEqualTo(task.equals("enroll")?"23505":"P0001");
                        return 0;
                    }
                }
            };
            try (var pool=Executors.newFixedThreadPool(2)) {
                var first=pool.submit(run);
                var second=pool.submit(run);
                int winners=first.get(12,TimeUnit.SECONDS)+second.get(12,TimeUnit.SECONDS);
                assertThat(pids).hasSize(2);
                return winners;
            }
        }

        @Test void twoConnectionSeatRacesAndRestriction() throws Exception {
            var owner=company("4801");
            var peer=company("4802");
            var tenant=create(owner.sid,"seat-race",UUID.randomUUID());
            assertThat(contenders("enroll",tenant,peer.uid,"viewer",0)).isOne();
            var member=sql.queryForObject("""
                SELECT split_part(resource_key,':',2)::uuid FROM audit_event WHERE org_id=? AND action='membership.enroll'
                """,UUID.class,tenant);
            var primary=sql.queryForObject("""
                SELECT split_part(resource_key,':',2)::uuid FROM audit_event WHERE org_id=? AND action='membership.owner'
                """,UUID.class,tenant);
            assertThat(contenders("role",tenant,member,"recruiter",1)).isOne();
            assertThat(seats(peer,"").get(0).path("role").asString()).isEqualTo("recruiter");
            assertThat(contenders("remove",tenant,member,null,2)).isOne();
            assertThat(contenders("remove",tenant,primary,null,1)).isZero();
            assertThat(seats(peer,"").size()).isZero();
            assertThat(seats(owner,"").get(0).path("members").toString()).isEqualTo("[\"owner\"]");
            manage("verification",tenant,null,"verified",1);
            var current=source(owner);
            var key=UUID.randomUUID();
            var pair=race(() -> post(current,edit(tenant),BODY,key),() -> {
                try { manage("verification",tenant,null,"restricted",2); }
                catch (DataAccessException changed) { manage("verification",tenant,null,"restricted",3); }
                return send(SEATS,owner.browser.cookie,null);
            });
            assertThat(pair.getFirst().statusCode()).isIn(200,403);
            assertThat(check(pair.getLast(),200).path("items").size()).isZero();
            check(post(current,edit(tenant),BODY,key),403);
            check(send("/companies/seat-race",null,null),404);
        }

        @Test void currentAuthorityAndInternalOnlyProvisioning() throws Exception {
            var owner=company("5101");
            var outsider=company("5102");
            var key=UUID.randomUUID();
            var before=snapshot();
            for (String slug:List.of("-start","end-","double--gap","a".repeat(101),"bad_name","Mixed"))
                refused(() -> create(owner.sid,slug,key));
            sql.update("INSERT INTO test_fault VALUES ('expire-creator')");
            try { refused(() -> create(owner.sid,"expired-at-write",key)); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(snapshot()).isEqualTo(before);
            var org=create(owner.sid,"a".repeat(100),key);
            var src=source(owner);
            check(post(src,edit(org),BODY,key),200);
            var other=create(outsider.sid,"own-company",key);
            var alternate=source(outsider);
            check(post(alternate,edit(other),BODY,key),200);
            before=snapshot();
            check(post(alternate,edit(org),BODY,key),403);
            check(send(SEATS,null,null),401);
            check(send(edit(org),null,BODY),403);
            var staff=new GatewayFixture(sql,http,base,mapper);
            var operator=staff.login(staff.active("Restricted Superadmin"));
            before=snapshot();
            check(send(edit(org),operator.cookies(),BODY,"Origin",ORIGIN,"X-CSRF-Token",operator.csrf(),
                    "Idempotency-Key",key.toString(),"If-Match",src.tag),403);
            for (String path:List.of("/organizations","/organizations/"+org+"/members",
                    "/organizations/"+org+"/verification","/organizations/"+org+"/invitations")) {
                var r=post(alternate,path,BODY);
                assertThat(r.statusCode()).isIn(401,403);
            }
            assertThat(snapshot()).isEqualTo(before);
            control(owner.uid,"company-off");
            assertThat(post(src,edit(org),BODY,key).statusCode()).isIn(401,403);
            refused(() -> create(owner.sid,"inactive-role",key));
            control(outsider.uid,"restrict");
            assertThat(post(alternate,edit(other),BODY,key).statusCode()).isIn(401,403);
            refused(() -> create(outsider.sid,"restricted-account",key));
            assertThat(snapshot()).isEqualTo(before);
        }

        @Test void cursorRotationAndRevocation() throws Exception {
            var a=company("5201");
            var b=company("5202");
            var one=create(a.sid,"cursor-first",UUID.randomUUID());
            var two=create(b.sid,"cursor-second",UUID.randomUUID());
            var membership=manage("enroll",one,b.uid,"viewer",0);
            var path=SEATS+"?limit=1&sort=oldest";
            var first=check(send(path,b.browser.cookie,null),200).path("nextCursor").asString();
            assertThat(first).isNotBlank();
            for (String bad:List.of("invalid",first+"=",first.substring(1),"x".repeat(513)))
                check(send(path+"&cursor="+bad,b.browser.cookie,null),400);
            check(send(path+"&cursor="+first,b.browser.cookie,null),200);
            context.close();
            start();
            check(send(path+"&cursor="+first,b.browser.cookie,null),400);
            var fresh=check(send(path,b.browser.cookie,null),200).path("nextCursor").asString();
            check(send(path+"&cursor="+fresh,b.browser.cookie,null),200);
            manage("remove",one,membership,null,1);
            check(send(path+"&cursor="+fresh,b.browser.cookie,null),400);
            assertThat(seats(b,"").get(0).path("id").asString()).isEqualTo(two.toString());
            manage("verification",one,null,"verified",1);
            manage("verification",one,null,"restricted",2);
            refused(() -> manage("restore",one,membership,"owner",2));
            refused(() -> manage("restore",one,membership,"viewer",2));
            assertThat(seats(b,"").size()).isOne();
        }

        @Test void profileContractFingerprintAndConfidentiality(CapturedOutput log) throws Exception {
            var a=company("5301");
            var org=create(a.sid,"sensitive",UUID.randomUUID());
            var marker="private-"+UUID.randomUUID();
            var body=BODY.replace("Studio Labs",marker).replace("true","false");
            var b=source(a);
            var key=UUID.randomUUID();
            check(post(b,edit(org),body,key),200);
            var after=snapshot();
            for (String field:List.of(marker,"Software","Small","North","example.invalid","Java","Learn","None","false"))
                check(post(b,edit(org),body.replace(field,field.equals("false")?"true":"changed"),key),409);
            check(post(source(a),edit(org),body,key),409);
            check(post(b,edit(org),body.replace(marker," "+marker+" "),key),200);
            check(post(b,edit(org),body.replace(marker,"x".repeat(2001))),400);
            check(post(b,edit(org),body.replace("\"size\":\"Small\",","")),400);
            check(post(b,edit(org),body.replace("\"Small\"","true")),400);
            check(post(b,edit(org),"x".repeat(65537)),413);
            check(send("/companies/sensitive",null,null),404);
            check(send("/companies/absent",null,null),404);
            assertThat(snapshot()).isEqualTo(after);
            for (String value:List.of(marker,a.browser.cookie.split("=")[1],secret,System.getenv("MB_IDENTITY_PROOF"))) {
                assertThat(sql.queryForObject("""
                    SELECT NOT EXISTS (SELECT FROM audit_event a WHERE strpos(a::text,?)>0)
                    AND NOT EXISTS (SELECT FROM outbox e WHERE strpos(e.envelope::text,?)>0)
                    AND NOT EXISTS (SELECT FROM command_receipt r WHERE strpos(r::text,?)>0)
                    """,Boolean.class,value,value,value)).isTrue();
                assertThat(log.getAll().contains(value)).isFalse();
            }
            check(post(source(a),edit(org),BODY.replace("\"website\":\"https://example.invalid\",","")),200);
            var publicBody=check(send("/companies/sensitive",null,null),200);
            assertThat(publicBody.propertyNames()).containsExactlyInAnyOrder("name","industry","size","region",
                    "technology","goals","sponsorship","published");
            assertThat(seats(a,"").get(0).path("label").asString()).isEqualTo("Company sensitive");
        }

        @Test void revocationSerializesWithProfileAndRestriction() throws Exception {
            var a=company("5401");
            var peer=company("5402");
            var org=create(a.sid,"serial",UUID.randomUUID());
            var member=manage("enroll",org,peer.uid,"viewer",0);
            var old=source(a);
            var peerView=source(peer);
            // Hold the tenant row in one connection. Observe the HTTP transaction waiting on a second.
            try (var executor=Executors.newSingleThreadExecutor(); var c=sql.getDataSource().getConnection()) {
                c.setAutoCommit(false);
                try (var command=c.prepareStatement("SELECT test_seat('remove',?,?,NULL,1)");
                     var waiting=c.createStatement()) {
                    command.setObject(1,org);
                    command.setObject(2,member);
                    command.execute();
                    var pending=executor.submit(() -> post(old,edit(org),BODY));
                    long deadline=System.nanoTime()+TimeUnit.MILLISECONDS.toNanos(1500);
                    boolean blocked=false;
                    while (!blocked && System.nanoTime()<deadline) {
                        try (var rows=waiting.executeQuery("""
                                SELECT EXISTS(SELECT FROM pg_locks WHERE NOT granted
                                    AND pg_backend_pid()=ANY(pg_blocking_pids(pid)))
                                """)) {
                            rows.next();
                            blocked=rows.getBoolean(1);
                        }
                        if (!blocked) Thread.sleep(10);
                    }
                    c.commit();
                    assertThat(blocked).isTrue();
                    check(pending.get(10,TimeUnit.SECONDS),412);
                } finally { c.rollback(); }
            }
            check(post(peerView,edit(org),BODY),403);
            check(post(source(a),edit(org),BODY),200);
            manage("verification",org,null,"verified",2);
            var pair=race(() -> send(SEATS,a.browser.cookie,null),() -> {
                manage("verification",org,null,"restricted",3);
                return send(SEATS,a.browser.cookie,null);
            });
            assertThat(pair.getFirst().statusCode()).isIn(200,400);
            assertThat(check(pair.getLast(),200).path("items").size()).isZero();
            check(send("/companies/serial",null,null),404);
        }

        @Test void restrictedRoutineAndHistoryGuards() throws Exception {
            forbidden("CREATE TABLE mergebase.shadow(id integer)");
            forbidden("UPDATE flyway_schema_history SET success=false WHERE false");
            forbidden("DELETE FROM audit_event WHERE false");
            forbidden("SELECT company_evidence(null,null,null,null,null,null,1,null)");
            try (var connection=sql.getDataSource().getConnection(); var stmt=connection.createStatement()) {
                connection.setAutoCommit(false);
                try {
                    stmt.execute("SET LOCAL search_path=pg_temp,pg_catalog");
                    try (var rows=stmt.executeQuery("SELECT count(*) FROM mergebase.public_company('not-public')")) {
                        rows.next();
                        assertThat(rows.getInt(1)).isZero();
                    }
                    assertThatThrownBy(() -> stmt.execute("SELECT * FROM mergebase.company_context('invalid',null,null,null)"))
                            .isInstanceOfSatisfying(java.sql.SQLException.class,e->assertThat(e.getSQLState()).isEqualTo("42501"));
                } finally { connection.rollback(); }
            }
        }

        private static final String INSTALL="/repositories/installations";

        private String registration(Member owner,UUID tenant,long installation) {
            github.mode="ok";
            github.installation=installation;
            github.subject=installation-1000;
            var challenge=sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,owner.sid,tenant,installation);
            return "{\"installationId\":\""+installation+"\",\"state\":\""+challenge+"\"}";
        }
        private HttpResponse<String> hook(String delivery,String data) throws Exception {
            return send("/hooks/github",null,data,"X-Hub-Signature-256",github.sign(data),
                    "X-GitHub-Event","repository","X-GitHub-Delivery",delivery);
        }
        private String payload(long install) {
            return "{\"action\":\"edited\",\"installation\":{\"id\":"+install+"},\"repository\":{\"id\":"
                    +(AppFixture.REPO+install-7001)+",\"owner\":{\"id\":88}}}";
        }
        private String evidence(String id) {
            return sql.queryForObject("SELECT test_delivery(?)",String.class,id);
        }
        private String listing() throws Exception { return check(send("/repositories",null,null),200).toString(); }

        private static final String DRAFTS="/me/drafts", PROPOSE="/proposals", OWN="/me/proposals";
        private record Project(Member owner,String issue,long install,String setup,UUID key,UUID org) {}

        private Project project(int subject) throws Exception {
            var owner=company(""+subject);
            var org=create(owner.sid,"govern-"+subject,UUID.randomUUID());
            long install=subject+1000L;
            var setup=registration(owner,org,install);
            var key=UUID.randomUUID();
            check(post(owner.browser,INSTALL,setup,key),200);
            String issue=sql.queryForObject("SELECT test_ticket(?)",UUID.class,AppFixture.REPO+install-7001).toString();
            return new Project(owner,issue,install,setup,key,org);
        }

        private Browser role(Browser b,String name) throws Exception {
            control(id(b),name);
            var r=send("/session",b.cookie,null);
            check(r,200);
            return authenticated(post(new Browser(b.cookie,b.csrf,header(r,"ETag")),"/session/role","{\"role\":\""+name+"\"}"));
        }

        private Browser funder(int n) throws Exception { return role(active(""+n,"fund-"+n),"Funder"); }

        private String proposal(String issue) {
            return """
                    {"issueId":"%s","spec":{"title":"Implement a useful adapter","problem":"synthetic-governance-marker",
                    "background":"Example","solution":"Add adapter","deliverables":["Adapter"],"criteria":["Compiles"],
                    "tests":"Unit tests","constraints":"Local","exclusions":"Hosting","skills":"Java","contribution":"PR",
                    "docs":"Readme","tech":["Example SDK"],"language":"Java","difficulty":"Intermediate"},
                    "terms":{"mode":"limited-competition","slots":3,"durationDays":14,"rewardMinor":2505}}
                    """.formatted(issue);
        }

        private String verdict(String state) {
            return """
                    {"decision":"%s","edition":1,"summary":"Documented decision","findings":"Reviewed scope","confirmed":true}
                    """.formatted(state);
        }

        private Browser tagged(Browser b,String path) throws Exception {
            var r=send(path,b.cookie,null);
            check(r,200);
            return new Browser(b.cookie,b.csrf,header(r,"ETag"));
        }

        private String recordState(String pid,String action) {
            return sql.queryForObject("SELECT test_governance_check(?,?)",String.class,UUID.fromString(pid),action);
        }

        private String submit(Browser b,Project project) throws Exception {
            return check(post(b,PROPOSE,proposal(project.issue)),200).path("id").asString();
        }

        private static final String FUND="{\"edition\":1,\"confirmed\":true}";
        private String finance(UUID id,String mode) {
            return sql.queryForObject("SELECT test_finance(?,?)",String.class,id,mode);
        }
        private HttpResponse<String> payment(UUID id,UUID event,String status,int amount) throws Exception {
            return snapshot(id,event,status,amount,id,"USD");
        }
        private HttpResponse<String> snapshot(UUID id,UUID event,String status,int amount,UUID operation,String currency) throws Exception {
            String data="""
                {"event":"%s","funding":"%s","operation":"sim-%s","amount":%d,"currency":"%s","state":"%s"}
                """.formatted(event,id,operation,amount,currency,status);
            var mac=javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(Base64.getDecoder().decode(paymentKey),"HmacSHA256"));
            var signature=mac.doFinal(("payment-sim.v1:"+event+":"+data).getBytes(UTF_8));
            return send("/hooks/payments",null,data,"Provider-Delivery",event.toString(),
                    "Provider-Signature","sim-v1="+HexFormat.of().formatHex(signature));
        }

        private String approve(Browser b,Project p,Browser reviewer) throws Exception {
            String path=PROPOSE+"/"+submit(b,p);
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            return path;
        }
        private UUID initiate(Browser b,String path) throws Exception { return initiate(b,path,2756); }
        private UUID initiate(Browser b,String path,int gross) throws Exception {
            var receipt=check(post(tagged(b,path+"/consent"),path+"/funding",FUND),202);
            assertThat(receipt.get("state").asString()).isEqualTo("pending");
            assertThat(receipt.get("amount").get("minorUnits").asInt()).isEqualTo(gross);
            return UUID.fromString(receipt.get("id").asString());
        }

        private UUID failedAttempt(Browser a,String path) throws Exception {
            var id=initiate(a,path);
            check(payment(id,UUID.randomUUID(),"failed",2756),202);
            assertThat(finance(id,"read")).startsWith("failed:clear:0:0:");
            return id;
        }

        private static final String MARKET="/opportunities", LIB="/me/library";
        private static final String ASK="""
                {"why":"private-purpose","impact":"private-impact","suggestedMinor":3500}
                """;
        private String inspect(Project p,String action) {
            return sql.queryForObject("SELECT test_market(?,?)",String.class,UUID.fromString(p.issue),action);
        }
        private String ask(Project p) { return "/issues/"+p.issue+"/requests"; }
        private JsonNode browse(String query) throws Exception {
            return check(send(MARKET+"?"+query,null,null),200);
        }

        private String arenaId(UUID fid,String operation) {
            return sql.queryForObject("SELECT test_competition(?,?)",String.class,fid,operation);
        }
        private UUID arena(int n,int slots) throws Exception {
            var p=project(n);
            var sponsor=funder(n+100);
            var reviewer=role(p.owner.browser,"Maintainer");
            var mode=slots==0?"open-race":slots==1?"exclusive-assignment":"limited-competition";
            var body=proposal(p.issue).replace("limited-competition",mode).replace("\"slots\":3","\"slots\":"+slots);
            String path=PROPOSE+"/"+check(post(sponsor,PROPOSE,body),200).path("id").asString();
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            var fid=initiate(sponsor,path);
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            return fid;
        }
        private Browser hunter(int n) throws Exception { return active(""+n,"hunter-"+n); }
        private Browser ready(Browser b,String bid) throws Exception { return tagged(b,"/bounties/"+bid+"/eligibility"); }
        private HttpResponse<String> play(Browser b,String bid,String action,UUID key) throws Exception {
            long start=System.nanoTime();
            var response=post(b,"/bounties/"+bid+"/participations","{\"action\":\""+action+"\",\"edition\":1}",key);
            System.out.printf("B10 %s %d %d us%n",action,response.statusCode(),(System.nanoTime()-start)/1000);
            return response;
        }
        private void move(Browser b,String bid,String action,int status) throws Exception {
            check(play(ready(b,bid),bid,action,UUID.randomUUID()),status);
        }
        private String eligibility(Browser b,String bid) throws Exception {
            return check(send("/bounties/"+bid+"/eligibility",b.cookie,null),200).path("code").asString();
        }
        private int sweep() {
            long start=System.nanoTime();
            int changed=context.getBean(com.mergebase.competition.application.Competition.class).sweep();
            System.out.printf("B10 sweep %d %d us%n",changed,(System.nanoTime()-start)/1000);
            return changed;
        }

        private String competitionEvidence() {
            return sql.queryForObject("SELECT test_competition_snapshot()",String.class);
        }

        @Test void competitionConcurrentRestriction() throws Exception {
            var fid=arena(6918,0);
            String bid=arenaId(fid,"read");
            var h=hunter(7130);
            var account=id(h);
            var evidence=ready(h,bid);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var barrier=new CyclicBarrier(2);
                var suspend=pool.submit(()->{
                    barrier.await(5,TimeUnit.SECONDS);
                    control(account,"restrict");
                    return true;
                });
                var claim=pool.submit(()->{
                    barrier.await(5,TimeUnit.SECONDS);
                    return play(evidence,bid,"claim",UUID.randomUUID()).statusCode();
                });
                assertThat(suspend.get()).isTrue();
                int code=claim.get();
                assertThat(code).isIn(200,401,403);
                assertThat(arenaId(fid,"counts")).isEqualTo(code==200?"1:0:0":"0:0:0");
                assertThat(play(evidence,bid,"claim",UUID.randomUUID()).statusCode()).isIn(401,403);
            }
        }

        @Test void competitionInterruptedPromotionAndRevocation() throws Exception {
            var fid=arena(6917,1);
            String bid=arenaId(fid,"read");
            var a=hunter(7127);
            var b=hunter(7128);
            var c=hunter(7129);
            move(a,bid,"claim",200);
            var key=UUID.randomUUID();
            var initial=ready(b,bid);
            var entry=check(play(initial,bid,"join",key),200);
            assertThat(check(play(initial,bid,"join",key),200)).isEqualTo(entry);
            move(c,bid,"join",200);
            move(a,bid,"withdraw",200);
            var before=competitionEvidence();
            sql.update("INSERT INTO test_fault VALUES ('queue_entry.changed.v1')");
            try { assertThatThrownBy(()->sweep()).isInstanceOf(DataAccessException.class); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(competitionEvidence()).isEqualTo(before);
            assertThat(arenaId(fid,"counts")).isEqualTo("0:0:1");
            sweep();
            assertThat(eligibility(b,bid)).isEqualTo("offer");
            assertThat(eligibility(c,bid)).isEqualTo("waiting");
            var conditional=ready(b,bid);
            control(id(b),"restrict");
            assertThat(play(conditional,bid,"accept",UUID.randomUUID()).statusCode()).isIn(401,403);
            assertThat(play(initial,bid,"join",key).statusCode()).isIn(401,403);
            assertThat(arenaId(fid,"counts")).isEqualTo("0:1:1");
        }

        private record Journey(Project project,Browser lin,Browser ada,UUID fid,String claim,String path,int number) {}
        private String resolutionFixture(UUID target,String task,UUID staff) {
            return sql.queryForObject("SELECT test_resolution_control(?,?,?)",String.class,target,task,staff);
        }

        @Test void disputeAcknowledgmentIsScopedAndNonFinancial() throws Exception {
            var j=journey(7361);
            UUID bid=UUID.fromString(arenaId(j.fid,"read"));
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var op=new ResolutionProbe(context,gateway,bid,"acknowledge",UUID.randomUUID());
            var wrong=new ResolutionProbe(context,gateway,bid,"reserve",UUID.randomUUID());
            String balances=finance(j.fid,"balances");
            UUID dispute=UUID.fromString(resolutionFixture(bid,"open",null));
            var report=op.report("disputes",dispute);
            assertThat(report.toString()).doesNotContain("person","opened_by","evidence","Simulated inquiry");
            String tag=report.get("fields").get("tag").asString();
            UUID key=UUID.randomUUID();
            assertThat(wrong.acknowledge(dispute,tag,key)).isEqualTo(403);
            assertThat(op.acknowledge(dispute,tag,key)).isEqualTo(200);
            assertThat(op.acknowledge(dispute,tag,key)).isEqualTo(200);
            assertThat(op.acknowledge(dispute,tag,UUID.randomUUID())).isEqualTo(412);
            assertThat(resolutionFixture(dispute,"ack",null)).isEqualTo("open:2:true");
            assertThat(finance(j.fid,"balances")).isEqualTo(balances);
            assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("0:0:0:0:0:0:active");
        }

        @Test void thresholdDoesNotReleaseOrRebindAuthority() throws Exception {
            var j=journey(7362);
            submitAttempt(j);
            UUID bid=UUID.fromString(arenaId(j.fid,"due"));
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var op=new ResolutionProbe(context,gateway,bid,"release",UUID.randomUUID());
            var claim=UUID.fromString(j.claim);
            var body=Map.of("code","prolonged","reason","Independent recovery review");
            assertThatThrownBy(()->op.internal("release",claim,resolutionTag(bid),body,UUID.randomUUID()))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            resolutionFixture(bid,"deadline",null);
            var tag=resolutionTag(bid);
            resolutionFixture(bid,"revoke",op.staff());
            assertThatThrownBy(()->resolutionFixture(bid,"replace",op.staff())).isInstanceOf(DataAccessException.class);
            assertThatThrownBy(()->op.internal("release",claim,tag,body,UUID.randomUUID()))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            var independent=new ResolutionProbe(context,gateway,bid,"release",UUID.randomUUID());
            assertThat(independent.internal("release",claim,tag,body,UUID.randomUUID()).status()).isEqualTo("released");
        }

        @Test void releasedSubmissionCanWinWithoutReplacementCapacity() throws Exception {
            for(int slots:List.of(0,1,3)) {
                int n=7363+slots;
                var j=journey(n,slots);
                String id=submitAttempt(j);
                UUID bid=UUID.fromString(arenaId(j.fid,"read"));
                var waiter=hunter(7800+slots);
                if(slots==1) move(waiter,bid.toString(),"join",200);
                var gateway=new GatewayFixture(sql,http,base,mapper);
                var release=new ResolutionProbe(context,gateway,bid,"release",UUID.randomUUID());
                var judge=new ResolutionProbe(context,gateway,bid,"resolve",UUID.randomUUID());
                String tag=resolutionTag(bid);
                var reason=Map.of("code","provider","reason","Independent outage assessment");
                var claim=UUID.fromString(j.claim);
                sql.update("INSERT INTO test_fault VALUES ('claim.changed.v1')");
                try {
                    assertThatThrownBy(()->release.internal("release",claim,tag,reason,UUID.randomUUID()))
                            .isInstanceOf(RuntimeException.class);
                } finally { sql.update("DELETE FROM test_fault"); }
                assertThat(resolutionTag(bid)).isEqualTo(tag);
                try(var pool=Executors.newFixedThreadPool(2)) {
                    var barrier=new CyclicBarrier(2);
                    var a=pool.submit(()->{barrier.await();return release.internal("release",claim,tag,reason,UUID.randomUUID());});
                    var b=pool.submit(()->{barrier.await();return sweep();});
                    assertThat(a.get().status()).isEqualTo("released");
                    b.get();
                }
                assertThat(resolutionFixture(bid,"seat",null)).isEqualTo(slots==0?"0":"1");
                if(slots==1) {
                    sweep();
                    assertThat(eligibility(waiter,bid.toString())).isEqualTo("waiting");
                } else {
                    move(waiter,bid.toString(),"claim",200);
                    assertThat(resolutionFixture(bid,"seat",null)).isEqualTo(slots==0?"0":"2");
                }
                pulls.mode="merged";
                check(decide(j,id,"accept"),200);
                projectReviews();
                assertThat(ownerProfile(j.lin).at("/card/dimensions/0/count").asInt()).isOne();
                String review=revisions(j).get(0).get("review").get("id").asString();
                var body=Map.of("reason","One eligible submission","review",review,"tie",false,
                        "findings",Map.of(review,List.of("Verified required compilation")));
                assertThatThrownBy(()->judge.internal("resolve",bid,resolutionTag(bid),body,UUID.randomUUID()))
                        .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
                arenaId(j.fid,"due");
                assertThat(resolutionFixture(bid,"seat",null)).isEqualTo("0");
                sweep();
                assertThat(judge.internal("resolve",bid,resolutionTag(bid),body,UUID.randomUUID()).status()).isEqualTo("resolved");
                assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:0:0:0:0:0:active");
            }
        }

        private Journey journey(int n) throws Exception { return journey(n,3); }
        private Journey journey(int n,int slots) throws Exception {
            var p=project(n);
            var studio=funder(n+100);
            var ada=role(p.owner.browser,"Maintainer");
            var mode=slots==0?"open-race":slots==1?"exclusive-assignment":"limited-competition";
            var body=proposal(p.issue).replace("limited-competition",mode).replace("\"slots\":3","\"slots\":"+slots);
            int gross=n==7367?11000:2756;
            if(n==7367) body=body.replace("2505","10000");
            String path=PROPOSE+"/"+check(post(studio,PROPOSE,body),200).path("id").asString();
            check(post(tagged(ada,path+"/consent"),path+"/consent",verdict("Granted")),200);
            var fid=initiate(studio,path,gross);
            check(payment(fid,UUID.randomUUID(),"confirmed",gross),202);
            String bid=arenaId(fid,"read");
            var lin=hunter(n+200);
            var receipt=check(play(ready(lin,bid),bid,"claim",UUID.randomUUID()),200);
            String claim=receipt.get("id").asString();
            pulls.author=""+(n+200);
            pulls.mergeTime=null;
            pulls.mode="open";
            pulls.head="a".repeat(40);
            return new Journey(p,lin,ada,fid,claim,"/claims/"+claim+"/attempts",n);
        }
        private String attempt(Journey j) {
            return """
                {"edition":1,"reference":"https://github.com/org/project/pull/%d","summary":"Adapter",
                 "tests":"Unit suite","docs":"Updated README"}
                """.formatted(j.number).strip();
        }
        private String reviewBody(String decision) {
            return """
                {"decision":"%s","confirmed":true,"compliant":%s,"summary":"Independent review","findings":"1. Compilation checked"}
                """.formatted(decision,decision.equals("accept"));
        }
        private String submitAttempt(Journey j) throws Exception {
            return check(post(tagged(j.lin,j.path),j.path,attempt(j)),200).get("id").asString();
        }
        private HttpResponse<String> decide(Journey j,String id,String decision) throws Exception {
            return post(tagged(j.ada,j.path),"/attempts/"+id+"/reviews",reviewBody(decision));
        }
        private JsonNode revisions(Journey j) throws Exception {
            return check(send(j.path,j.lin.cookie,null),200).get("items");
        }
        private static final String PROFILE_PATH="/me/profile";
        private JsonNode ownerProfile(Browser user) throws Exception {
            return check(send(PROFILE_PATH,user.cookie,null),200);
        }
        private UUID synthetic(UUID id,String task) {
            return sql.queryForObject("SELECT test_reputation(?,?)",UUID.class,id,task);
        }
        private UUID acceptedEvidence(Journey j) throws Exception {
            var id=submitAttempt(j);
            pulls.mode="merged";
            check(decide(j,id,"accept"),200);
            var projector=context.getBean(com.mergebase.reputation.application.Profiles.class);
            UUID review=UUID.fromString(revisions(j).get(0).get("review").get("id").asString());
            UUID event=sql.queryForObject("SELECT id FROM outbox WHERE aggregate_key=? AND event_type='technical_review.changed.v1'",
                    UUID.class,review.toString());
            var dispatch=context.getBean(com.mergebase.audit.application.Dispatch.class);
            assertThat(dispatch.consume(dispatch.claim(event),()->{})).isTrue();
            sql.update("INSERT INTO test_fault VALUES ('evidence.changed.v1')");
            try { assertThatThrownBy(projector::project).isInstanceOf(org.springframework.dao.DataAccessException.class); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(sql.queryForList("SELECT consumer FROM consumer_receipt WHERE event_id=?",String.class,event))
                    .containsExactly("audit.dispatch.v1");
            assertThat(ownerProfile(j.lin).at("/card/work").size()).isZero();
            try (var pool=java.util.concurrent.Executors.newFixedThreadPool(2)) {
                var first=pool.submit(()->projector.project());
                var second=pool.submit(()->projector.project());
                assertThat(first.get()+second.get()).isPositive();
            }
            assertThat(projector.project()).isZero();
            assertThat(sql.queryForList("SELECT consumer FROM consumer_receipt WHERE event_id=?",String.class,event))
                    .containsExactlyInAnyOrder("audit.dispatch.v1","reputation.projector.v1");
            var card=ownerProfile(j.lin).get("card");
            assertThat(card.get("work").size()).isEqualTo(1);
            assertThat(card.get("dimensions").get(0).get("score").isNull()).isTrue();
            return UUID.fromString(card.get("work").get(0).get("id").asString());
        }
        private void projectReviews() {
            var projector=context.getBean(com.mergebase.reputation.application.Profiles.class);
            for (int batch=0;batch<50;batch++) if (projector.project()==0) return;
            throw new AssertionError("Projector did not drain");
        }

        private void supportCounts(Browser owner,String path,int total,int experience,int shown,int publicRepos)
                throws Exception {
            var card=ownerProfile(owner).get("card");
            assertThat(card.at("/dimensions/0/count").asInt()).isEqualTo(total);
            assertThat(card.at("/dimensions/2/count").asInt()).isEqualTo(experience);
            for (var visible:List.of(check(send(path,null,null),200),check(send(path+"/passport",null,null),200).get("card"))) {
                assertThat(visible.get("work").size()).isEqualTo(shown);
                assertThat(visible.at("/dimensions/0/count").asInt()).isEqualTo(shown);
                assertThat(visible.at("/dimensions/2/count").asInt()).isEqualTo(publicRepos);
                assertThat(visible.toString()).doesNotContain("synthetic","correction","fixture-only","reviewer");
            }
        }

        @Test void reputationTwoRepositoryLifecycle() throws Exception {
            var a=journey(7383);
            UUID first=acceptedEvidence(a);
            var original=ownerProfile(a.lin);
            var initial=original.get("card");
            var path="/developers/"+initial.get("slug").asString();
            var finances=finance(a.fid,"balances");
            try (var pool=Executors.newFixedThreadPool(2)) {
                var one=pool.submit(()->synthetic(first,"provision"));
                var two=pool.submit(()->synthetic(first,"provision"));
                assertThat(one.get()).isEqualTo(two.get());
            }
            assertThat(ownerProfile(a.lin).get("card")).isEqualTo(initial);
            var b=journey(7384);
            var secondRepo=acceptedEvidence(b);
            UUID second=synthetic(first,"support");
            synthetic(first,"support:"+secondRepo);
            var prefs=(tools.jackson.databind.node.ObjectNode)original.get("preferences");
            prefs.put("visible",true);
            var flags=(tools.jackson.databind.node.ObjectNode)prefs.get("publication");
            flags.put("history",true).put("passport",true);
            check(post(tagged(a.lin,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            supportCounts(a.lin,path,3,2,3,2);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var replay=pool.submit(()->synthetic(first,"replay"));
                synthetic(first,"invalidate");
                assertThat(replay.get()).isEqualTo(first);
            }
            supportCounts(a.lin,path,2,2,2,2);
            synthetic(second,"invalidate");
            supportCounts(a.lin,path,1,1,1,1);
            synthetic(first,"support");
            supportCounts(a.lin,path,2,2,2,2);
            assertThat(synthetic(first,"terminal")).isEqualTo(first);
            assertThat(synthetic(second,"terminal")).isEqualTo(second);
            synthetic(first,"stale");
            supportCounts(a.lin,path,2,2,1,1);
            // The second journey selected B in the single-installation provider fixture.
            github.installation=a.project.install;
            github.subject=a.project.install-1000;
            withEarlierDeliveriesLocked(()->refresh(a.project,"ok"));
            supportCounts(a.lin,path,2,2,2,2);
            assertThat(finance(a.fid,"balances")).isEqualTo(finances);
            for (int n=3;n<=20;n++) {
                synthetic(first,"support");
                if (Set.of(4,5,19,20).contains(n)) {
                    var dim=check(send(path,null,null),200).at("/dimensions/0");
                    assertThat(dim.get("count").asInt()).isEqualTo(n);
                    assertThat(dim.get("score").isNull()).isTrue();
                    assertThat(dim.get("sufficiency").asString()).isEqualTo(n<5?"Limited evidence":
                            n<20?"Established evidence":"Extended evidence");
                }
            }
        }

        @Test void reputationPrivacyMatrix() throws Exception {
            var user=hunter(7585);
            var original=ownerProfile(user);
            var path="/developers/"+original.at("/card/slug").asString();
            var prefs=(tools.jackson.databind.node.ObjectNode)original.get("preferences");
            var flags=(tools.jackson.databind.node.ObjectNode)prefs.get("publication");
            prefs.put("visible",true);
            flags.put("learning",true).put("milestones",true).put("passport",true);
            var legacy=(tools.jackson.databind.node.ObjectNode)check(send("/me/settings",user.cookie,null),200);
            legacy.set("publication",flags);
            String update=legacy.toString();
            check(post(tagged(user,"/me/settings"),"/me/settings",update),200);
            assertThat(check(send("/me/settings",user.cookie,null),200).has("publication")).isFalse();
            check(send(path,null,null),404);
            var writer=tagged(user,PROFILE_PATH);
            var key=UUID.randomUUID();
            check(post(writer,PROFILE_PATH,prefs.toString(),key),200);
            var response=send(path,null,null);
            assertThat(header(response,"Cache-Control")).contains("no-store");
            var card=check(response,200);
            assertThat(card.has("learning") && card.has("milestones")).isTrue();
            assertThat(card.has("dimensions") || card.has("work")).isFalse();
            assertThat(card.toString()).doesNotContain(id(user).toString());
            var travel=path+"/passport";
            var hidden=check(send(travel,null,null),200);
            assertThat(hidden.toString()).doesNotContain("learning","milestones");
            flags.put("education",true).put("learning",false);
            check(post(writer,PROFILE_PATH,prefs.toString(),key),409);
            check(post(tagged(user,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            var filtered=check(send(travel,null,null),200).get("card");
            assertThat(filtered.has("learning")).isFalse();
            assertThat(filtered.has("milestones")).isTrue();
            var stale=tagged(user,PROFILE_PATH);
            String publish=prefs.toString();
            prefs.put("visible",false);
            var pair=race(()->post(stale,PROFILE_PATH,publish),()->post(stale,PROFILE_PATH,prefs.toString()));
            assertThat(pair.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            if (ownerProfile(user).at("/preferences/visible").asBoolean())
                check(post(tagged(user,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            check(post(stale,PROFILE_PATH,publish),412);
            check(post(tagged(user,"/me/settings"),"/me/settings",update),200);
            check(send(path,null,null,"If-None-Match",header(response,"ETag")),404);
            check(send(travel,null,null),404);
            check(post(tagged(user,PROFILE_PATH),PROFILE_PATH,publish),200);
            control(id(user),"restrict");
            check(send(path,null,null),404);
            check(send(travel,null,null),404);
        }




        @Test void noticeIntroductionConsentBinding() throws Exception {
            var owner=company("8720");
            var org=create(owner.sid,"notice-recruit",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var h=publishedHunter("8721");
            String slug=alias(h),root="/organizations/"+org;
            var person=page(owner.browser,root+"/talent?filter=slug="+slug).get(0);
            var sender=recruitmentTag(owner.browser,person.get("validator").asString());
            var interest=check(post(sender,root+"/interests",introduction(slug)),200);
            projectNotices();
            String path="/me/notifications?filter=Recruitment";
            assertThat(page(h,path).size()).isOne();
            var notice=page(h,path).get(0);
            manage("verification",org,null,"restricted",2);
            assertThat(page(h,path).size()).isZero();
            manage("verification",org,null,"pending",3);
            manage("verification",org,null,"verified",4);
            assertThat(page(h,path).size()).isOne();
            publish(h,false);
            assertThat(page(h,path).size()).isZero();
            publish(h,true);
            assertThat(page(h,path).size()).isOne();
            var seatHolder=company("8722");
            var seat=manage("enroll",org,seatHolder.uid,"recruiter",0);
            projectNotices();
            String memberships="/me/notifications?filter=Organization";
            assertThat(page(seatHolder.browser,memberships).size()).isOne();
            manage("remove",org,seat,null,1);
            assertThat(page(seatHolder.browser,memberships).size()).isZero();
            assertThat(notice.get("title").asString()).isEqualTo("Introduction received");
            check(post(recruitmentTag(h,"\"1\""),"/me/interests/"+interest.get("id").asString()+"/responses",
                "{\"decision\":\"accepted\",\"confirmed\":true}"),200);
            projectNotices();
            assertThat(page(owner.browser,path).size()).isOne();
            consent(h,1,false);
            assertThat(page(owner.browser,path).size()).isZero();
            consent(h,2,true);
            assertThat(page(owner.browser,path).size()).isZero();
            check(post(sender,root+"/interests",introduction(slug)),409);
        }

        @Test void governanceNoticeDoesNotInitiateFunding() throws Exception {
            var p=project(8840);
            var sponsor=funder(8940);
            var reviewer=role(p.owner.browser,"Maintainer");
            var path=PROPOSE+"/"+check(post(sponsor,PROPOSE,proposal(p.issue)),200).get("id").asString();
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            projectNotices();
            assertThat(page(sponsor,"/me/notifications?filter=Governance").toString()).contains("Maintainer decision updated");
            var fid=initiate(sponsor,path);
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            projectNotices();
            assertThat(page(sponsor,"/me/notifications?filter=Marketplace").toString()).contains("Bounty status updated");
            var spec="/bounties/"+arenaId(fid,"read")+"/specification";
            check(send(spec,null,null),200);
            refresh(p,"transfer");
            check(send(spec,null,null),404);
            assertThat(page(sponsor,"/me/notifications?filter=Marketplace").size()).isZero();
            assertThat(page(sponsor,"/me/notifications?filter=Governance").size()).isZero();
        }

        @Test void queueNotificationDoesNotAcceptOffer() throws Exception {
            var fid=arena(8820,1);
            String bid=arenaId(fid,"read");
            var holder=hunter(9031);
            var waiting=hunter(9032);
            move(holder,bid,"claim",200);
            move(waiting,bid,"join",200);
            move(holder,bid,"withdraw",200);
            sweep();
            projectNotices();
            assertThat(page(waiting,"/me/notifications?filter=Claims").toString()).contains("Queue offer available");
            assertThat(eligibility(waiting,bid)).isEqualTo("offer");
        }

        @Test void publicSpecificationAndReviewNotice() throws Exception {
            var j=journey(8770);
            String path="/bounties/"+arenaId(j.fid,"read")+"/specification";
            var spec=check(send(path,null,null),200);
            assertThat(spec.has("title") && spec.has("problem")).isTrue();
            var attempt=submitAttempt(j);
            projectNotices();
            assertThat(page(j.ada,"/me/notifications?filter=Reviews").toString()).contains("Contribution awaiting review");
            pulls.mode="merged";
            check(decide(j,attempt,"accept"),200);
            projectNotices();
            assertThat(page(j.lin,"/me/notifications?filter=Reviews").toString()).contains("Contribution accepted");
            inspect(j.project,"hide");
            check(send(path,null,null),404);
            assertThat(page(j.lin,"/me/notifications?filter=Reviews").size()).isZero();
        }

        @Test void recruitmentProfessionalJourney() throws Exception {
            var j=journey(8150);
            acceptedEvidence(j);
            var owner=company("8191");
            var recruiter=company("8192");
            var org=create(owner.sid,"recruit-three",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var seat=manage("enroll",org,recruiter.uid,"recruiter",0);
            var root="/organizations/"+org;
            var b=recruiter.browser;
            var slug=alias(j.lin);
            var talent=root+"/talent?filter=slug="+slug;
            var interests=root+"/interests";
            var lists=root+"/collections";
            var prefs=(tools.jackson.databind.node.ObjectNode)ownerProfile(j.lin).get("preferences");
            prefs.put("visible",true);
            ((tools.jackson.databind.node.ObjectNode)prefs.get("publication")).put("history",true);
            check(post(tagged(j.lin,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            assertThat(page(b,talent).size()).isZero();
            consent(j.lin,0,true);
            var person=page(b,talent).get(0);
            assertThat(person.get("work").size()).isOne();
            assertThat(person.toString()).doesNotContain("Reliability","proof","financial","email","subject");
            for (String kind:List.of("saved","comparison")) {
                var source=page(b,lists+"?filter=kind="+kind).get(0);
                String action=kind.equals("saved")?"save":"compare";
                check(post(recruitmentTag(b,source.get("validator").asString()),lists,
                    "{\"action\":\""+action+"\",\"slug\":\""+slug+"\"}"),200);
            }
            var creation=check(send(lists,b.cookie,null),200).get("createValidator").asString();
            check(post(recruitmentTag(b,creation),lists,
                "{\"action\":\"create\",\"title\":\"Studio\",\"description\":\"Project\"}"),200);
            var custom=page(b,lists+"?filter=kind=custom").get(0);
            check(post(recruitmentTag(b,custom.get("validator").asString()),lists,
                "{\"action\":\"addMember\",\"collectionId\":\""+custom.get("id").asString()+"\",\"slug\":\""+slug+"\"}"),200);
            var body="""
                {"slug":"%s","title":"Developer role","message":"Please consider this opportunity","confirmed":true}
                """.formatted(slug);
            var sender=recruitmentTag(b,person.get("validator").asString());
            check(post(sender,interests,body),200);
            var id=page(j.lin,"/me/interests").get(0).get("id").asString();
            check(post(recruitmentTag(j.lin,"\"1\""),"/me/interests/"+id+"/responses",
                "{\"decision\":\"accepted\",\"confirmed\":true}"),200);
            var accepted=page(b,interests).get(0);
            check(post(recruitmentTag(b,accepted.get("validator").asString()),interests+"/"+id,
                "{\"action\":\"move\",\"stage\":\"Discussion\"}"),200);
            inspect(j.project,"hide");
            assertThat(page(b,talent).get(0).get("work").size()).isZero();
            assertThat(page(b,talent).get(0).get("repositoryExperience").asInt()).isZero();
            consent(j.lin,1,false);
            assertThat(page(b,lists).toString()).doesNotContain(slug);
            assertThat(page(b,interests).size()).isZero();
            consent(j.lin,2,true);
            assertThat(page(b,lists+"?filter=kind=custom").toString()).contains(slug);
            check(post(sender,interests,body),409);
            publish(j.lin,false);
            assertThat(ownerProfile(j.lin).get("consentVersion").asInt()).isEqualTo(3);
            manage("remove",org,seat,null,1);
            check(send(lists,b.cookie,null),403);
        }
        @Test void reputationPublication() throws Exception {
            var j=journey(7380);
            var eid=acceptedEvidence(j);
            var initial=ownerProfile(j.lin);
            var route="/developers/"+initial.get("card").get("slug").asString();
            check(send(route,null,null),404);
            check(send(route+"/passport",null,null),404);
            var prefs=(tools.jackson.databind.node.ObjectNode)initial.get("preferences");
            prefs.put("visible",true).put("bio","owner only");
            var flags=(tools.jackson.databind.node.ObjectNode)prefs.get("publication");
            flags.put("history",true).put("passport",true).put("learning",true);
            flags.putArray("featured").add(eid.toString());
            var writer=tagged(j.lin,PROFILE_PATH);
            long began=System.nanoTime();
            var key=UUID.randomUUID();
            var published=check(post(writer,PROFILE_PATH,prefs.toString(),key),200);
            System.out.println("B13 publication HTTP us "+(System.nanoTime()-began)/1000);
            check(post(writer,PROFILE_PATH,prefs.toString(),key),200);
            check(post(writer,PROFILE_PATH,prefs.toString()),412);
            var card=check(send(route,null,null),200);
            assertThat(card).isEqualTo(published.get("preview"));
            assertThat(card.get("featured").size()).isEqualTo(1);
            assertThat(card.toString()).doesNotContain("owner only","Reliability","facts","financialCount");
            var passport=check(send(route+"/passport",null,null),200);
            assertThat(passport.get("id")).isEqualTo(card.get("subject"));
            assertThat(passport.get("card").has("learning")).isFalse();
            var current=tagged(j.lin,PROFILE_PATH);
            var updates=race(()->post(current,PROFILE_PATH,prefs.toString()),()->post(current,PROFILE_PATH,prefs.toString()));
            assertThat(updates.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            inspect(j.project,"hide");
            for (var hidden:List.of(check(send(route,null,null),200),check(send(route+"/passport",null,null),200).get("card"))) {
                assertThat(hidden.get("work").size()).isZero();
                assertThat(hidden.get("featured").size()).isZero();
                assertThat(hidden.at("/dimensions/0/count").asInt()).isZero();
            }
            assertThat(ownerProfile(j.lin).at("/card/dimensions/0/count").asInt()).isOne();
            prefs.put("visible",false);
            check(post(tagged(j.lin,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            check(send(route,null,null),404);
            check(send(route+"/passport",null,null),404);
        }

        @Test void reputationConsentValidation() throws Exception {
            var user=hunter(7582);
            var prefs=(tools.jackson.databind.node.ObjectNode)ownerProfile(user).get("preferences");
            var route="/developers/"+ownerProfile(user).at("/card/slug").asString();
            var writer=tagged(user,PROFILE_PATH);
            prefs.put("visible",true);
            var flags=(tools.jackson.databind.node.ObjectNode)prefs.get("publication");
            flags.put("version",2);
            check(post(writer,PROFILE_PATH,prefs.toString()),400);
            flags.put("version",1).put("extra",true);
            check(post(writer,PROFILE_PATH,prefs.toString()),400);
            flags.remove("extra");
            flags.put("history",true);
            flags.putArray("featured").add(UUID.randomUUID().toString());
            check(post(writer,PROFILE_PATH,prefs.toString()),400);
            flags.putArray("featured");
            sql.update("INSERT INTO test_fault VALUES ('profile.changed.v1')");
            try { assertThat(post(writer,PROFILE_PATH,prefs.toString()).statusCode()).isGreaterThanOrEqualTo(500); }
            finally { sql.update("DELETE FROM test_fault"); }
            check(send(route,null,null),404);
            check(post(writer,PROFILE_PATH,prefs.toString()),200);
            check(send(route,null,null),200);
            check(send(route+"/passport",null,null),404);
        }

        @Test void reputationSyntheticSupport() throws Exception {
            var j=journey(7381);
            var first=acceptedEvidence(j);
            var initial=ownerProfile(j.lin);
            var route="/developers/"+initial.at("/card/slug").asString()+"/passport";
            var prefs=(tools.jackson.databind.node.ObjectNode)initial.get("preferences");
            prefs.put("visible",true);
            var flags=(tools.jackson.databind.node.ObjectNode)prefs.get("publication");
            flags.put("history",true).put("passport",true);
            flags.putArray("featured").add(first.toString());
            check(post(tagged(j.lin,PROFILE_PATH),PROFILE_PATH,prefs.toString()),200);
            UUID other=synthetic(first,"support");
            org.assertj.core.api.Assertions.assertThatThrownBy(()->synthetic(first,"rollback"))
                    .isInstanceOf(org.springframework.dao.DataAccessException.class);
            assertThat(ownerProfile(j.lin).get("card").get("work").size()).isEqualTo(2);
            synthetic(first,"invalidate");
            synthetic(first,"invalidate");
            synthetic(first,"replay");
            assertThat(ownerProfile(j.lin).at("/card/dimensions/2/count").asInt()).isEqualTo(1);
            synthetic(other,"invalidate");
            assertThat(ownerProfile(j.lin).at("/card/dimensions/2/count").asInt()).isZero();
            var empty=check(send(route,null,null),200).get("card");
            assertThat(empty.get("work").size()).isZero();
            assertThat(empty.get("featured").size()).isZero();
            assertThat(empty.at("/dimensions/2/sufficiency").asString()).isEqualTo("Unrated");
            synthetic(other,"support");
            assertThat(check(send(route,null,null),200).at("/card/dimensions/2/count").asInt()).isOne();
            assertThat(ownerProfile(j.lin).at("/card/dimensions/2/count").asInt()).isEqualTo(1);
            assertThat(sql.queryForObject("SELECT count(*) FROM outbox WHERE event_type='evidence.changed.v1' "
                    +"AND aggregate_key=? AND aggregate_version=2",Integer.class,first.toString())).isOne();
        }

        private String resolutionTag(UUID bid) {
            return sql.queryForObject("SELECT resolution_tag(resolution_context(?,?))",String.class,
                    System.getenv("MB_OPERATOR_PROOF"),bid);
        }
        @Test void compareAcceptedRevisionsAndSerializeJudges() throws Exception {
            var j=journey(7341);
            String bid=arenaId(j.fid,"read");
            var second=hunter(7542);
            String claim=check(play(ready(second,bid),bid,"claim",UUID.randomUUID()),200).get("id").asString();
            var other=new Journey(j.project,second,j.ada,j.fid,claim,"/claims/"+claim+"/attempts",7342);
            pulls.authors.put(7342L,"7542");
            var first=submitAttempt(j);
            var next=submitAttempt(other);
            pulls.mode="merged";
            check(decide(j,first,"accept"),200);
            check(decide(other,next,"accept"),200);
            String a=revisions(j).get(0).get("review").get("id").asString();
            String b=revisions(other).get(0).get("review").get("id").asString();
            UUID id=UUID.fromString(arenaId(j.fid,"due"));
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var judge=new ResolutionProbe(context,gateway,id,"resolve",UUID.randomUUID());
            var rival=new ResolutionProbe(context,gateway,id,"resolve",UUID.randomUUID());
            String tag=resolutionTag(id);
            var findings=Map.of(a,List.of("Compiled all target configurations"),b,List.of("Compiled default configuration"));
            var body=Map.of("review",a,"reason","Additional supported configurations","findings",findings,"tie",false);
            var tie=new HashMap<String,Object>(body);
            tie.put("tie",true);
            assertThatThrownBy(()->judge.internal("resolve",id,tag,tie,UUID.randomUUID()))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            var before=competitionEvidence();
            sql.update("INSERT INTO test_fault VALUES ('claim.changed.v1')");
            try {
                assertThatThrownBy(()->judge.internal("resolve",id,tag,body,UUID.randomUUID()))
                        .isInstanceOf(RuntimeException.class);
            } finally { sql.update("DELETE FROM test_fault"); }
            assertThat(competitionEvidence()).isEqualTo(before);
            assertThat(resolutionTag(id)).isEqualTo(tag);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var start=new java.util.concurrent.CyclicBarrier(2);
                java.util.List<java.util.concurrent.Future<Integer>> tasks=new ArrayList<>();
                for (var op:List.of(judge,rival)) tasks.add(pool.submit(()->{
                    start.await(10,java.util.concurrent.TimeUnit.SECONDS);
                    try { op.internal("resolve",id,tag,body,UUID.randomUUID()); return 1; }
                    catch (com.mergebase.admin.application.StaffAccess.Denied | com.mergebase.contributions.application.Contributions.Failure stale) {
                        return 0;
                    }
                }));
                assertThat(tasks.get(0).get()+tasks.get(1).get()).isOne();
            }
            projectReviews();
            assertThat(ownerProfile(other.lin).at("/card/dimensions/0/count").asInt()).isOne();
            assertThat(revisions(other).get(0).get("id").asString()).isEqualTo(next);
            assertThat(finance(j.fid,"balances")).contains("obligation=-2505,payable=0");
        }

        @Test void unresolvedAndRejectedClaimsNeedSeparateRelease() throws Exception {
            for (int n:List.of(7343,7344)) {
                var j=journey(n);
                var attemptId=submitAttempt(j);
                String verdict=n==7343?"reject":"changes";
                check(decide(j,attemptId,verdict),200);
                UUID bid=UUID.fromString(arenaId(j.fid,"due"));
                var gateway=new GatewayFixture(sql,http,base,mapper);
                var judge=new ResolutionProbe(context,gateway,bid,"resolve",UUID.randomUUID());
                var recovery=new ResolutionProbe(context,gateway,bid,"release",UUID.randomUUID());
                String tag=resolutionTag(bid);
                assertThatThrownBy(()->judge.internal("resolve",bid,tag,Map.of("reason","No eligible work"),UUID.randomUUID()))
                        .isInstanceOf(com.mergebase.contributions.application.Contributions.Failure.class);
                var evidence=Map.of("code",n==7343?"rejected":"changes","reason","Expired review window");
                var receipt=recovery.internal("release",UUID.fromString(j.claim),tag,evidence,UUID.randomUUID());
                assertThat(receipt.status()).isEqualTo("released");
                assertThat(finance(j.fid,"balances")).contains("obligation=-2505,payable=0");
            }
        }

        @Test void exceptionalReleaseRetainsSeat() throws Exception {
            var j=journey(7321);
            var attemptId=submitAttempt(j);
            var bid=UUID.fromString(arenaId(j.fid,"read"));
            var op=new ResolutionProbe(context,new GatewayFixture(sql,http,base,mapper),bid,"release",UUID.randomUUID());
            var key=UUID.randomUUID();
            var tag=resolutionTag(bid);
            var evidence=Map.of("code","provider","reason","Independent provider outage observation");
            UUID claim=UUID.fromString(j.claim);
            String competing=arenaId(arena(7322,0),"read");
            Browser conditional=ready(j.lin,competing);
            long started=System.nanoTime();
            com.mergebase.admin.application.StaffAccess.Receipt receipt;
            try(var pool=Executors.newFixedThreadPool(2)) {
                var start=new CyclicBarrier(2);
                var a=pool.submit(()->{start.await();return op.internal("release",claim,tag,evidence,key);});
                var b=pool.submit(()->{start.await();return play(conditional,competing,"claim",UUID.randomUUID()).statusCode();});
                receipt=a.get();
                int status=b.get();
                assertThat(status).isIn(200,409,412);
                if(status!=200) move(j.lin,competing,"claim",200);
            }
            System.out.println("B12 release us "+(System.nanoTime()-started)/1000);
            assertThat(op.internal("release",claim,tag,evidence,key)).isEqualTo(receipt);
            assertThat(revisions(j).get(0).get("id").asString()).isEqualTo(attemptId);
            assertThat(arenaId(j.fid,"counts")).isEqualTo("1:0:0");
            String other=competing;
            pulls.mode="merged";
            check(decide(j,attemptId,"accept"),200);
            assertThat(eligibility(j.lin,other)).isEqualTo("participating");
        }

        @Test void independentSettlementAndClosure() throws Exception { settleJourney(7319,false); }
        @Test void contradictoryMovementUnderQuarantine() throws Exception { settleJourney(7320,true); }

        @Test void hundredDollarAccounting() throws Exception { settleJourney(7367,false); }

        void browserWork(java.io.BufferedReader from,java.io.PrintWriter to) throws Exception {
            var p=project(7303);
            funder(7403);
            role(p.owner.browser,"Maintainer");
            hunter(7503);
            to.println(mapper.writeValueAsString(mapper.readTree(proposal(p.issue))));
            for(int subject:new int[]{7403,7303,7403})to.println(browserCode(BrowserQualification.message(from),subject));
            var fid=UUID.fromString(BrowserQualification.message(from));
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            String bid=arenaId(fid,"read");
            pulls.author="7503";
            pulls.mergeTime=null;
            pulls.mode="open";
            pulls.head="a".repeat(40);
            to.println(bid);
            int phase=0;
            for(int subject:new int[]{7503,7303,7503,7303,7503}) {
                String oauth=BrowserQualification.message(from);
                phase++;
                if(phase==3) { pulls.mode="open";pulls.head="b".repeat(40); }
                if(phase==4) pulls.mode="merged";
                to.println(browserCode(oauth,subject));
            }
            assertThat(BrowserQualification.message(from)).isEqualTo("reviewed");
            assertThat(finance(fid,"balances")).contains("obligation=-2505,payable=0");
            projectReviews();
            to.println("unsettled");
            assertThat(BrowserQualification.message(from)).isEqualTo("invalidate");
            var evidenceId=UUID.fromString(BrowserQualification.message(from));
            synthetic(evidenceId,"invalidate");
            assertThat(synthetic(evidenceId,"terminal")).isEqualTo(evidenceId);
            to.println("invalidated");
            assertThat(BrowserQualification.message(from)).isEqualTo("queue");
            long window=java.util.concurrent.TimeUnit.NANOSECONDS.toMillis(System.nanoTime())%60000L;
            if(window>25000)Thread.sleep(60050-window);
            var queueId=arena(6913,1);
            String exclusive=arenaId(queueId,"read");
            var holder=hunter(7120);
            var behind=hunter(7121);
            hunter(7122);
            move(holder,exclusive,"claim",200);
            to.println(exclusive);
            to.println(browserCode(BrowserQualification.message(from),7122));
            assertThat(BrowserQualification.message(from)).isEqualTo("waiting");
            move(behind,exclusive,"join",200);
            move(holder,exclusive,"withdraw",200);
            sweep();
            assertThat(eligibility(behind,exclusive)).isEqualTo("waiting");
            assertThat(arenaId(queueId,"counts")).isEqualTo("0:1:1");
            to.println("offered");
            assertThat(BrowserQualification.message(from)).isEqualTo("claimed");
            assertThat(arenaId(queueId,"counts")).isEqualTo("1:0:1");
            var race=arenaId(arena(6908,0),"read");
            move(hunter(7111),race,"claim",200);
            to.println(race);
            assertThat(BrowserQualification.message(from)).isEqualTo("expired");
            var timed=arena(6907,1);
            String timedId=arenaId(timed,"read");
            var first=hunter(7110);
            move(first,timedId,"claim",200);
            to.println(timedId);
            assertThat(BrowserQualification.message(from)).isEqualTo("joined");
            move(first,timedId,"withdraw",200);
            sweep();
            assertThat(arenaId(timed,"counts")).isEqualTo("0:1:0");
            to.println("reserved");
            assertThat(BrowserQualification.message(from)).isEqualTo("elapsed");
            arenaId(timed,"expire");
            to.println("expired");
            assertThat(BrowserQualification.message(from)).isEqualTo("exceptions");
            restartBrowserApplication();
            var payer=funder(6406);
            for(int n=6304;n<=6306;n++) {
                var source=project(n);
                var reviewer=role(source.owner.browser,"Maintainer");
                String path=approve(payer,source,reviewer);
                if(n==6304) { failedAttempt(payer,path);continue; }
                var intent=initiate(payer,path);
                if(n==6305)check(payment(intent,UUID.randomUUID(),"unknown",2756),202);
                else {
                    check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Revoked")),200);
                    check(payment(intent,UUID.randomUUID(),"confirmed",2756),202);
                    assertThat(finance(intent,"read")).matches("confirmed:(source|authority|continuity):0:1:0:.*");
                }
            }
            to.println("ready");
            to.println(browserCode(BrowserQualification.message(from),6406));
            assertThat(BrowserQualification.message(from)).isEqualTo("governance");
            for(int n=6310;n<=6311;n++){
                var source=project(n);
                var reviewer=role(source.owner.browser,"Maintainer");
                var sponsor=funder(n+100);
                String path=PROPOSE+"/"+submit(sponsor,source);
                to.println(browserCode(BrowserQualification.message(from),n));
                assertThat(BrowserQualification.message(from)).isEqualTo("decided");
                var view=check(send(path+"/consent",sponsor.cookie,null),200);
                assertThat(view.toString()).contains(n==6310?"Denied":"Revoked");
                assertThat(post(tagged(sponsor,path+"/consent"),path+"/funding",FUND).statusCode()).isIn(403,409,412,422);
                to.println("refused");
            }
            var quarantined=project(6603);
            var old=funder(6705);
            var current=funder(6706);
            var maintainer=role(quarantined.owner.browser,"Maintainer");
            var failed=failedAttempt(old,approve(old,quarantined,maintainer));
            var active=initiate(current,approve(current,quarantined,maintainer));
            check(payment(active,UUID.randomUUID(),"confirmed",2756),202);
            to.println(arenaId(active,"read"));
            assertThat(BrowserQualification.message(from)).isEqualTo("restrict");
            check(payment(failed,UUID.randomUUID(),"confirmed",2756),409);
            assertThat(browse("category=funded&limit=100").toString()).doesNotContain(quarantined.issue);
            to.println("restricted");
            assertThat(BrowserQualification.message(from)).isEqualTo("late");
            var late=journey(7304);
            var attemptId=submitAttempt(late);
            arenaId(late.fid,"due");
            sweep();
            to.println(browserCode(BrowserQualification.message(from),7304));
            assertThat(BrowserQualification.message(from)).isEqualTo("rejected");
            var history=revisions(late);
            assertThat(history.size()).isOne();
            assertThat(history.get(0).get("id").asString()).isEqualTo(attemptId);
            assertThat(history.get(0).get("review").toString()).contains("reject");
            assertThat(arenaId(late.fid,"counts")).isEqualTo("1:0:0");
            to.println("retained");
            var hidden=project(6811);
            var reader=funder(6810);
            String key="discover-"+hidden.issue;
            check(post(tagged(reader,LIB),LIB,mapper.writeValueAsString(Map.of("saved",List.of(key),"recent",List.of(key),"view","grid"))),200);
            to.println(key);
            to.println(browserCode(BrowserQualification.message(from),6810));
            assertThat(BrowserQualification.message(from)).isEqualTo("suspend");
            inspect(hidden,"suspend");
            check(send(MARKET+"/"+key,null,null),404);
            to.println("suspended");
        }

        void browserRecruitment(java.io.BufferedReader from,java.io.PrintWriter to) throws Exception {
            var owner=company("8720");
            var org=create(owner.sid,"notice-recruit",UUID.randomUUID());
            manage("verification",org,null,"verified",1);
            var other=create(owner.sid,"other-studio",UUID.randomUUID());
            manage("verification",other,null,"verified",1);
            var recipient=publishedHunter("8721");
            String slug=alias(recipient);
            to.println("ready");
            to.println(browserCode(BrowserQualification.message(from),8720));
            assertThat(BrowserQualification.message(from)).isEqualTo("sent");
            projectNotices();
            String root="/organizations/"+org;
            assertThat(page(owner.browser,root+"/interests").size()).isOne();
            assertThat(page(owner.browser,"/organizations/"+other+"/interests").size()).isZero();
            String notices="/me/notifications?filter=Recruitment";
            assertThat(page(recipient,notices).size()).isOne();
            publish(recipient,false);
            assertThat(page(recipient,notices).size()).isZero();
            publish(recipient,true);
            assertThat(page(recipient,notices).size()).isOne();
            // Keep the multi-actor fixture inside the ordinary participant request budget.
            long window=java.util.concurrent.TimeUnit.NANOSECONDS.toMillis(System.nanoTime())%60000L;
            if(window>15000)Thread.sleep(60050-window);
            var group=root+"/collections";
            var people=new java.util.ArrayList<Browser>();
            for(int n=8731;n<=8734;n++){
                var person=publishedHunter(""+n);
                people.add(person);
                var list=page(owner.browser,group+"?filter=kind=comparison").get(0);
                check(post(recruitmentTag(owner.browser,list.get("validator").asString()),group,
                    mapper.writeValueAsString(Map.of("action","compare","slug",alias(person)))),200);
            }
            to.println("full");
            assertThat(BrowserQualification.message(from)).isEqualTo("hidden");
            consent(people.getFirst(),1,false);
            assertThat(page(owner.browser,group+"?filter=kind=comparison").get(0).get("candidates").size()).isEqualTo(3);
            to.println("reduced");
            assertThat(BrowserQualification.message(from)).isEqualTo("replaced");
            assertThat(page(owner.browser,group+"?filter=kind=comparison").get(0).get("candidates").size()).isEqualTo(4);
            to.println("delivered");
            to.println(browserCode(BrowserQualification.message(from),8721));
            assertThat(BrowserQualification.message(from)).isEqualTo("withdrawn");
            assertThat(page(recipient,notices).size()).isZero();
            assertThat(page(owner.browser,root+"/interests").size()).isZero();
            var fresh=page(owner.browser,root+"/talent?filter=slug="+slug).get(0);
            check(post(recruitmentTag(owner.browser,fresh.get("validator").asString()),root+"/interests",introduction(slug)),409);
            to.println("excluded");
            var member=company("8740");
            var seat=manage("enroll",org,member.uid,"recruiter",0);
            to.println(browserCode(BrowserQualification.message(from),8740));
            assertThat(BrowserQualification.message(from)).isEqualTo("revoke");
            manage("remove",org,seat,null,1);
            assertThat(seats(member,"").size()).isZero();
            to.println("removed");
        }

        void browserDecisions(java.io.BufferedReader from,java.io.PrintWriter to) throws Exception {
            var gateway=browserGateway();
            var contested=journey(7361);
            var disputed=UUID.fromString(arenaId(contested.fid,"read"));
            var dispute=UUID.fromString(resolutionFixture(disputed,"open",null));
            var officer=new ResolutionProbe(context,gateway,disputed,"acknowledge",UUID.randomUUID());
            String before=finance(contested.fid,"balances");
            controlledAction(from,to,officer,"disputes",dispute,"acknowledge","Inquiry received");
            assertThat(resolutionFixture(dispute,"ack",null)).isEqualTo("open:2:true");
            assertThat(finance(contested.fid,"balances")).isEqualTo(before);
            var j=journey(7367);
            String first=submitAttempt(j);
            check(decide(j,first,"changes"),200);
            String revised=attempt(j).replace("}",",\"previous\":\""+first+"\",\"updatedFrom\":\""+pulls.head+"\"}");
            pulls.head="b".repeat(40);
            String id=check(post(tagged(j.lin,j.path),j.path,revised),200).get("id").asString();
            pulls.mode="merged";
            check(decide(j,id,"accept"),200);
            var rows=revisions(j);
            assertThat(rows.size()).isEqualTo(2);
            String review=rows.get(0).get("review").get("id").asString();
            UUID bid=UUID.fromString(arenaId(j.fid,"due"));
            var judge=new ResolutionProbe(context,gateway,bid,"resolve",UUID.randomUUID());
            var financeOp=new ResolutionProbe(context,gateway,bid,"reserve",UUID.randomUUID());
            var evidence=Map.of("reason","Only qualifying solution","review",review,"tie",false,
                "findings",Map.of(review,List.of("Compiled and met immutable criterion one")));
            var winner=judge.internal("resolve",bid,resolutionTag(bid),evidence,UUID.randomUUID());
            controlledAction(from,to,financeOp,"settlements",winner.id(),"reserve","Verified payable");
            assertThat(finance(j.fid,"balances")).contains("obligation=0,payable=-10000");
            to.println("verified");
        }

        private void controlledAction(java.io.BufferedReader from,java.io.PrintWriter to,ResolutionProbe probe,
                String area,UUID target,String task,String reason) throws Exception {
            String tag=probe.report(area,target).get("fields").get("tag").asString();
            to.println(mapper.writeValueAsString(Map.of("area",area,"target",target,"tag",tag,"reason",reason,
                "cookie",probe.controlledBrowserCookie())));
            UUID key=UUID.fromString(BrowserQualification.message(from));
            to.println(probe.controlledDecision(task,target,tag,reason,key));
            assertThat(BrowserQualification.message(from)).isEqualTo("confirmed");
            int replay=task.equals("reserve")?probe.reserve(target,tag,key,0):probe.acknowledge(target,tag,key);
            assertThat(replay).isEqualTo(200);
        }

        private void settleJourney(int n,boolean contradiction) throws Exception {
            var j=journey(n);
            int reward=n==7367?10000:2505,fee=n==7367?1000:251;
            String first=submitAttempt(j);
            check(decide(j,first,"changes"),200);
            String revised=attempt(j).replace("}",",\"previous\":\""+first+"\",\"updatedFrom\":\""+pulls.head+"\"}");
            pulls.head="b".repeat(40);
            String id=check(post(tagged(j.lin,j.path),j.path,revised),200).get("id").asString();
            pulls.mode="merged";
            check(decide(j,id,"accept"),200);
            var rows=revisions(j);
            assertThat(rows.size()).isEqualTo(2);
            String review=rows.get(0).get("review").get("id").asString();
            String before=finance(j.fid,"balances");
            UUID bid=UUID.fromString(arenaId(j.fid,"due"));
            var gateway=new GatewayFixture(sql,http,base,mapper);
            UUID judge=UUID.randomUUID();
            var adjudicator=new ResolutionProbe(context,gateway,bid,"resolve",judge);
            var masked=new ResolutionProbe(context,gateway,bid,"reserve",judge);
            var financeOp=new ResolutionProbe(context,gateway,bid,"reserve",UUID.randomUUID());
            var selection=Map.of("reason","Only qualifying solution","review",review,"tie",false,
                    "findings",Map.of(review,List.of("Compiled and met immutable criterion one")));
            String initial=resolutionTag(bid);
            UUID key=UUID.randomUUID();
            long startResolve=System.nanoTime();
            var result=adjudicator.internal("resolve",bid,initial,selection,key);
            System.out.println("B12 resolve us "+(System.nanoTime()-startResolve)/1000);
            assertThat(adjudicator.internal("resolve",bid,initial,selection,key)).isEqualTo(result);
            assertThat(finance(j.fid,"balances")).isEqualTo(before);
            var tag=resolutionTag(bid);
            assertThat(masked.reserve(result.id(),tag,UUID.randomUUID(),0)).isEqualTo(403);
            assertThat(financeOp.reserve(result.id(),tag,UUID.randomUUID(),310)).isEqualTo(403);
            long startReserve=System.nanoTime();
            var reserveKey=UUID.randomUUID();
            if(n==7367) {
                var racing=new ResolutionProbe(context,gateway,bid,"reserve",UUID.randomUUID());
                pulls.observed=()->resolutionFixture(bid,"revoke",racing.staff());
                try { assertThat(racing.reserve(result.id(),tag,UUID.randomUUID(),0)).isIn(401,403); }
                finally { pulls.observed=()->{}; }
                assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:0:0:0:0:0:active");
            }
            sql.update("INSERT INTO test_fault VALUES ('settlement.changed.v1')");
            try { assertThatThrownBy(()->financeOp.internal("reserve",result.id(),tag,Map.of("reason","Verified payable"),UUID.randomUUID())).isInstanceOf(RuntimeException.class); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:0:0:0:0:0:active");
            assertThat(finance(j.fid,"balances")).isEqualTo(before);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var start=new CyclicBarrier(2);
                Callable<Integer> authorize=()->{start.await();return financeOp.reserve(result.id(),tag,reserveKey,0);};
                var one=pool.submit(authorize);
                var two=pool.submit(authorize);
                assertThat(one.get()).isEqualTo(200);
                assertThat(two.get()).isEqualTo(200);
            }
            assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:1:0:1:0:0:active");
            assertThat(financeOp.reserve(result.id(),tag,reserveKey,0)).isEqualTo(200);
            assertThat(financeOp.reserve(result.id(),tag,reserveKey,310)).isEqualTo(403);
            assertThatThrownBy(()->financeOp.internal("reserve",result.id(),tag,Map.of("reason","Different reason"),reserveKey))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            assertThat(resolutionFixture(bid,"reservation-proof",null)).isEqualTo("authorized:2:0:1");
            assertThat(sql.queryForObject("SELECT count(*) FROM command_receipt c JOIN audit_event a ON a.id=c.id "
                    +"WHERE c.idem_key=? AND a.action='resolution.reserve' AND a.outcome='SUCCESS'",
                    Integer.class,reserveKey)).isOne();
            if (n==7319) {
                projectNotices();
                var notices=page(j.lin,"/me/notifications?filter=Funding");
                assertThat(notices.toString()).contains("Simulated settlement updated");
            }
            System.out.println("B12 reserve with replay us "+(System.nanoTime()-startReserve)/1000);
            assertThat(finance(j.fid,"balances")).contains("obligation=0,payable=-"+reward);
            sql.update("INSERT INTO test_fault VALUES ('payout.changed.v1')");
            try { assertThatThrownBy(()->new MovementProbe(context,bid,resolutionTag(bid))).isInstanceOf(RuntimeException.class); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:1:0:1:0:0:active");
            var provider=new MovementProbe(context,bid,resolutionTag(bid));
            UUID movement=UUID.randomUUID();
            provider.send("unknown",null,false,false);
            assertThat(provider.close(bid)).isFalse();
            assertThatThrownBy(()->new MovementProbe(context,bid,resolutionTag(bid))).isInstanceOf(RuntimeException.class);
            assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:1:1:1:0:0:active");
            if (contradiction) {
                provider.send("failed",null,false,false);
                provider.send("completed",movement,false,false);
                provider.send("completed",movement,false,false);
                assertThat(finance(j.fid,"balances")).contains("payable=-"+reward);
                assertThatThrownBy(()->provider.send("completed",movement,true,true))
                        .isInstanceOf(com.mergebase.finance.application.Finance.Failure.class);
            }
            sql.update("INSERT INTO test_fault VALUES ('payout.changed.v1')");
            try {
                assertThatThrownBy(()->provider.send("completed",movement,contradiction,false))
                        .isInstanceOf(RuntimeException.class);
            } finally { sql.update("DELETE FROM test_fault"); }
            assertThat(finance(j.fid,"balances")).contains("payable=-"+reward);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var start=new java.util.concurrent.CyclicBarrier(2);
                java.util.concurrent.Callable<Boolean> confirm=()->{
                    start.await(10,java.util.concurrent.TimeUnit.SECONDS);
                    provider.send("completed",movement,contradiction,false);
                    return true;
                };
                var a=pool.submit(confirm);
                var b=pool.submit(confirm);
                assertThat(a.get()).isTrue();
                assertThat(b.get()).isTrue();
            }
            provider.send("completed",movement,contradiction,false);
            assertThat(finance(j.fid,"balances")).isEqualTo("clearing="+fee+",deferred_fee=-"+fee+",obligation=0,payable=0,unallocated=0");
            if (!contradiction) {
                sql.update("INSERT INTO test_fault VALUES ('bounty.changed.v1')");
                try { assertThatThrownBy(()->provider.close(bid)).isInstanceOf(RuntimeException.class); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(resolutionFixture(bid,"evidence",null)).isEqualTo("1:1:1:2:0:1:active");
            }
            long closing=System.nanoTime();
            assertThat(provider.close(bid)).isEqualTo(!contradiction);
            System.out.println("B12 closure us "+(System.nanoTime()-closing)/1000);
            var projector=context.getBean(com.mergebase.reputation.application.Profiles.class);
            while (projector.project()>0) { /* drain bounded batches */ }
            var historical=ownerProfile(j.lin);
            assertThat(historical.at("/card/dimensions/0/count").asInt()).isOne();
            assertThat(historical.at("/facts/simulatedCompletions").asInt()).isEqualTo(contradiction?0:1);
            provider.send("failed",null,false,false);
            assertThat(finance(j.fid,"balances")).contains("clearing="+fee);
            provider.send("completed",UUID.randomUUID(),true,false);
            var finalState=resolutionFixture(bid,"evidence",null);
            assertThat(finalState).startsWith("1:1:1:2:").endsWith(contradiction?":2:active":":2:closed");
            var quarantined=ownerProfile(j.lin);
            assertThat(quarantined.at("/facts/simulatedCompletions").asInt()).isZero();
            assertThat(quarantined.at("/card/dimensions/0/count").asInt()).isOne();
            var fields=financeOp.report("reconciliation",result.id()).get("fields");
            for(String field:List.of("multipleMovements","posted","quarantine","contradiction"))
                assertThat(fields.get(field).asString()).isEqualTo("true");
            assertThat(fields.toString()).doesNotContain("person_ref","assurance","execution_key");
        }

        @Test void contributionTwoRevisions() throws Exception {
            var j=journey(7301);
            String balances=finance(j.fid,"balances");
            var tag=tagged(j.lin,j.path);
            var key=UUID.randomUUID();
            var first=check(post(tag,j.path,attempt(j),key),200);
            assertThat(check(post(tag,j.path,attempt(j),key),200)).isEqualTo(first);
            String id=first.get("id").asString();
            assertThat(arenaId(j.fid,"counts")).isEqualTo("1:0:0");
            check(decide(j,id,"accept"),409);
            check(decide(j,id,"changes"),200);
            String revised=attempt(j).replace("}",",\"previous\":\""+id+"\",\"updatedFrom\":\""+pulls.head+"\"}");
            check(post(tagged(j.lin,j.path),j.path,revised),409);
            pulls.head="b".repeat(40);
            String second=check(post(tagged(j.lin,j.path),j.path,revised),200).get("id").asString();
            check(decide(j,id,"accept"),412);
            pulls.mode="spoof";
            check(decide(j,second,"accept"),409);
            pulls.mode="merged";
            var acceptKey=UUID.randomUUID();
            var current=tagged(j.ada,j.path);
            String reviewPath="/attempts/"+second+"/reviews";
            var accepted=check(post(current,reviewPath,reviewBody("accept"),acceptKey),200);
            assertThat(check(post(current,reviewPath,reviewBody("accept"),acceptKey),200)).isEqualTo(accepted);
            check(post(current,reviewPath,reviewBody("reject"),acceptKey),409);
            check(decide(j,second,"reject"),409);
            var rows=revisions(j);
            assertThat(rows.size()).isEqualTo(2);
            assertThat(rows.get(0).path("review").path("state").asString()).isEqualTo("accepted");
            assertThat(rows.get(1).path("review").path("state").asString()).isEqualTo("changes");
            assertThat(rows.get(0).get("specificationId").asString()).isEqualTo(rows.get(1).get("specificationId").asString());
            assertThat(rows.get(0).get("submissionId")).isEqualTo(rows.get(1).get("submissionId"));
            assertThat(check(send("/me/repositories",j.ada.cookie,null),200).toString()).contains(second);
            check(send("/me/repositories",j.lin.cookie,null),403);
            check(send(j.path,hunter(7509).cookie,null),404);
            assertThat(finance(j.fid,"balances")).isEqualTo(balances);
            assertThat(arenaId(j.fid,"counts")).isEqualTo("1:0:0");
        }

        @Test void contributionFailures() throws Exception {
            var j=journey(7302);
            var tag=tagged(j.lin,j.path);
            check(post(tag,j.path,attempt(j).replace("github.com","github.com.invalid")),400);
            for (String mode:List.of("offline","stale","draft","wrong")) {
                pulls.mode=mode;
                check(post(tag,j.path,attempt(j)),Set.of("offline","stale").contains(mode)?503:422);
            }
            pulls.mode="open";
            pulls.author="999";
            check(post(tag,j.path,attempt(j)),422);
            pulls.author="7502";
            sql.update("INSERT INTO test_fault VALUES ('attempt.created.v1')");
            try { check(post(tag,j.path,attempt(j)),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(revisions(j).size()).isZero();
            assertThat(eligibility(j.lin,arenaId(j.fid,"read"))).isEqualTo("participating");
            pulls.observed=()->arenaId(j.fid,"due");
            try { check(post(tag,j.path,attempt(j)),412); }
            finally { pulls.observed=()->{}; }
            assertThat(revisions(j).size()).isZero();
        }

        @Test void contributionReviewRace() throws Exception {
            var j=journey(7303);
            var tag=tagged(j.lin,j.path);
            var pair=race(()->post(tag,j.path,attempt(j)),()->post(tag,j.path,attempt(j)));
            assertThat(pair.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            var rows=revisions(j);
            assertThat(rows.size()).isOne();
            String path="/attempts/"+rows.get(0).get("id").asString()+"/reviews";
            var ada=tagged(j.ada,j.path);
            var result=race(()->post(ada,path,reviewBody("changes")),()->post(ada,path,reviewBody("reject")));
            assertThat(result.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            assertThat(revisions(j).get(0).path("review").path("state").asString()).isIn("changes","rejected");
        }

        @Test void contributionRevisionCannotPredateChangesReview() throws Exception {
            var j=journey(7316);
            var id=submitAttempt(j);
            pulls.mode="changes";
            check(decide(j,id,"changes"),200);
            String revised=attempt(j).replace("}",",\"previous\":\""+id+"\",\"updatedFrom\":\""+pulls.head+"\"}");
            pulls.head="b".repeat(40);
            pulls.mode="older";
            check(post(tagged(j.lin,j.path),j.path,revised),412);
            assertThat(revisions(j).size()).isOne();
            pulls.mode="open";
            check(post(tagged(j.lin,j.path),j.path,revised),200);
        }

        @Test void contributionClosedIssue() throws Exception {
            var j=journey(7306);
            inspect(j.project,"shut");
            pulls.mode="merged";
            check(post(tagged(j.lin,j.path),j.path,attempt(j)),410);
            pulls.mode="closer";
            var id=submitAttempt(j);
            pulls.mode="merged";
            check(decide(j,id,"accept"),410);
            pulls.mode="closer";
            check(decide(j,id,"accept"),200);
        }

        @Test void contributionFinancialHold() throws Exception {
            for (int n:List.of(7310,7311,7315)) {
                var p=project(n);
                var ada=role(p.owner.browser,"Maintainer");
                var old=funder(n+300);
                var failed=failedAttempt(old,approve(old,p,ada));
                var sponsor=funder(n+100);
                var fid=initiate(sponsor,approve(sponsor,p,ada));
                check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
                String bid=arenaId(fid,"read");
                var lin=hunter(n+200);
                String claim=check(play(ready(lin,bid),bid,"claim",UUID.randomUUID()),200).get("id").asString();
                var j=new Journey(p,lin,ada,fid,claim,"/claims/"+claim+"/attempts",n);
                pulls.author=""+(n+200);
                pulls.mergeTime=null;
                pulls.head="f".repeat(40);
                pulls.mode="merged";
                String balances=finance(fid,"balances");
                if (n==7310) check(payment(failed,UUID.randomUUID(),"confirmed",2756),409);
                var id=submitAttempt(j);
                if (n==7315) {
                    check(decide(j,id,"changes"),200);
                    check(payment(failed,UUID.randomUUID(),"confirmed",2756),409);
                    String next=attempt(j).replace("}",",\"previous\":\""+id+"\",\"updatedFrom\":\""+pulls.head+"\"}");
                    pulls.head="e".repeat(40);
                    String revision=check(post(tagged(j.lin,j.path),j.path,next),200).get("id").asString();
                    check(decide(j,revision,"accept"),410);
                    assertThat(revisions(j).size()).isEqualTo(2);
                } else if (n==7310) {
                    for (String decision:List.of("accept","reject","changes")) check(decide(j,id,decision),410);
                    assertThat(revisions(j).get(0).has("review")).isFalse();
                } else {
                    check(decide(j,id,"accept"),200);
                    check(payment(failed,UUID.randomUUID(),"confirmed",2756),409);
                    assertThat(revisions(j).get(0).path("review").path("state").asString()).isEqualTo("accepted");
                }
                assertThat(arenaId(fid,"counts")).isEqualTo("1:0:0");
                assertThat(finance(fid,"balances")).isEqualTo(balances);
            }
        }

        @Test void contributionAuthorityAndRollback() throws Exception {
            var j=journey(7312);
            var id=submitAttempt(j);
            String path="/attempts/"+id+"/reviews";
            check(post(tagged(j.lin,j.path),path,reviewBody("accept")),403);
            var tag=tagged(j.ada,j.path);
            pulls.mode="merged";
            sql.update("INSERT INTO test_fault VALUES ('technical_review.changed.v1')");
            try { check(post(tag,path,reviewBody("accept")),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(revisions(j).get(0).has("review")).isFalse();
            pulls.head="d".repeat(40);
            check(post(tag,path,reviewBody("accept")),409);
            pulls.head="a".repeat(40);
            inspect(j.project,"suspend");
            check(send(j.path,j.ada.cookie,null),404);
            check(send(j.path,j.lin.cookie,null),404);
            check(post(tag,path,reviewBody("accept")),404);
        }

        @Test void contributionDelayedAndConcurrent() throws Exception {
            var j=journey(7313);
            String other=arenaId(arena(7314,0),"read");
            var submit=tagged(j.lin,j.path);
            var competing=ready(j.lin,other);
            var responses=race(()->post(submit,j.path,attempt(j)),
                    ()->play(competing,other,"claim",UUID.randomUUID()));
            check(responses.get(0),200);
            assertThat(responses.get(1).statusCode()).isIn(409,412);
            String id=revisions(j).get(0).get("id").asString();
            var tag=tagged(j.ada,j.path);
            check(post(tag,"/attempts/"+id+"/reviews",reviewBody("changes").replace("1. ","")),400);
            check(decide(j,id,"changes"),200);
            var revision=attempt(j).replace("}",",\"previous\":\""+id+"\",\"updatedFrom\":\""+pulls.head+"\"}");
            pulls.head="b".repeat(40);
            arenaId(j.fid,"due");
            check(post(tagged(j.lin,j.path),j.path,revision),410);
            assertThat(revisions(j).size()).isOne();
            move(j.lin,other,"claim",409);
        }

        @Test void contributionSponsorRestrictionDuringRead() throws Exception {
            var j=journey(7317);
            var tag=tagged(j.lin,j.path);
            pulls.observed=()->arenaId(j.fid,"restrict-sponsor");
            try { check(post(tag,j.path,attempt(j)),412); }
            finally { pulls.observed=()->{}; }
            check(post(tagged(j.lin,j.path),j.path,attempt(j)),410);
            assertThat(revisions(j).size()).isZero();
        }

        @Test void contributionTimelyMergeCanBeAcceptedAfterCutoff() throws Exception {
            var j=journey(7318);
            pulls.mode="merged";
            var id=submitAttempt(j);
            arenaId(j.fid,"due");
            check(decide(j,id,"changes"),410);
            check(decide(j,id,"accept"),200);
            assertThat(arenaId(j.fid,"counts")).isEqualTo("1:0:0");
        }

        @Test void contributionLateReview() throws Exception {
            var j=journey(7304);
            String id=submitAttempt(j);
            arenaId(j.fid,"due");
            sweep();
            check(decide(j,id,"changes"),410);
            assertThat(revisions(j).get(0).has("review")).isFalse();
            check(decide(j,id,"reject"),200);
            assertThat(arenaId(j.fid,"counts")).isEqualTo("1:0:0");
            String other=arenaId(arena(7305,0),"read");
            move(j.lin,other,"claim",409);
        }

        @Test void competitionReleaseRaces() throws Exception {
            var xf=arena(6915,1);
            var yf=arena(6916,1);
            String x=arenaId(xf,"read");
            String y=arenaId(yf,"read");
            var a=hunter(7124);
            var b=hunter(7125);
            var h=hunter(7126);
            move(a,x,"claim",200);
            move(b,y,"claim",200);
            move(h,x,"join",200);
            move(h,y,"join",200);
            move(a,x,"withdraw",200);
            sweep();
            move(b,y,"withdraw",200);
            var offered=ready(h,x);
            assertThat(alongsideSweep(()->play(offered,x,"accept",UUID.randomUUID()))).isEqualTo(200);
            assertThat(arenaId(xf,"counts")).isEqualTo("1:0:0");
            assertThat(arenaId(yf,"counts")).isEqualTo("0:0:1");
            var release=ready(h,x);
            var replacement=ready(a,x);
            var r=race(()->play(release,x,"withdraw",UUID.randomUUID()),()->play(replacement,x,"claim",UUID.randomUUID()));
            assertThat(r.get(0).statusCode()).isEqualTo(200);
            assertThat(r.get(1).statusCode()).isIn(410,412);
            assertThat(arenaId(xf,"counts")).isEqualTo("0:0:0");
            var waiting=ready(h,y);
            int status=alongsideSweep(()->play(waiting,y,"leave",UUID.randomUUID()));
            assertThat(status).isIn(200,412);
            if (status==412) move(h,y,"leave",200);
            assertThat(arenaId(yf,"counts")).isEqualTo("0:0:0");
            move(a,x,"claim",200);
            move(h,x,"join",200);
            move(a,x,"withdraw",200);
            sweep();
            assertThat(arenaId(xf,"counts")).isEqualTo("0:1:0");
            assertThat(eligibility(h,y)).isEqualTo("limit");
        }

        @Test void competitionExclusiveBoundary() throws Exception {
            var fid=arena(6913,1);
            String bid=arenaId(fid,"short");
            var a=hunter(7120);
            var b=hunter(7121);
            var x=ready(a,bid);
            var y=ready(b,bid);
            var pair=race(()->play(x,bid,"claim",UUID.randomUUID()),()->play(y,bid,"claim",UUID.randomUUID()));
            assertThat(pair.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            boolean first=pair.get(0).statusCode()==200;
            var winner=first?a:b;
            var waiter=first?b:a;
            move(waiter,bid,"withdraw",410);
            move(waiter,bid,"join",200);
            move(winner,bid,"withdraw",200);
            sweep();
            assertThat(arenaId(fid,"bounded")).isEqualTo("1");
            assertThat(arenaId(fid,"counts")).isEqualTo("0:1:0");
            move(winner,bid,"accept",410);
            move(winner,bid,"leave",410);
            move(waiter,bid,"accept",200);
            assertThat(arenaId(fid,"counts")).isEqualTo("1:0:0");
            move(winner,bid,"join",200);
            arenaId(fid,"due");
            assertThat(check(send("/me/claims?filter=active",waiter.cookie,null),200).path("items").size()).isZero();
            assertThat(check(send("/bounties/"+bid+"/queue",winner.cookie,null),200).path("items").size()).isZero();
            assertThat(check(send("/me/claims?filter=waiting",winner.cookie,null),200).path("items").size()).isZero();
            assertThat(check(send("/me/claims?filter=expired",winner.cookie,null),200).path("items").size()).isPositive();
            assertThat(arenaId(fid,"counts")).startsWith("0:0:");
            sweep();
        }

        @Test void competitionConflictAndRestriction() throws Exception {
            var p=project(6914);
            var sponsor=funder(7014);
            var reviewer=role(p.owner.browser,"Maintainer");
            var fid=initiate(sponsor,approve(sponsor,p,reviewer));
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            String bid=arenaId(fid,"read");
            move(role(sponsor,"Hunter"),bid,"claim",410);
            move(role(reviewer,"Hunter"),bid,"claim",410);
            var a=hunter(7122);
            var b=hunter(7123);
            move(a,bid,"claim",200);
            var stale=ready(b,bid);
            inspect(p,"paused");
            check(play(stale,bid,"claim",UUID.randomUUID()),412);
            move(b,bid,"claim",410);
            inspect(p,"closed");
            move(b,bid,"claim",410);
            assertThat(eligibility(a,bid)).isEqualTo("participating");
            assertThat(arenaId(fid,"counts")).isEqualTo("1:0:0");
        }

        @Test void competitionLastSlot() throws Exception {
            String bid=arenaId(arena(6901,2),"read");
            var a=hunter(7101);
            var b=hunter(7102);
            var c=hunter(7103);
            move(a,bid,"claim",200);
            var x=ready(b,bid);
            var y=ready(c,bid);
            var responses=race(()->play(x,bid,"claim",UUID.randomUUID()),()->play(y,bid,"claim",UUID.randomUUID()));
            assertThat(responses.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            var waiter=responses.get(0).statusCode()==200?c:b;
            move(waiter,bid,"join",200);
            String queue="/bounties/"+bid+"/queue";
            assertThat(check(send(queue,a.cookie,null),200).path("items").size()).isZero();
            assertThat(check(send(queue,waiter.cookie,null),200).path("items").get(0).path("rank").asInt()).isOne();
            var item=check(send(MARKET+"/funded-"+bid,null,null),200);
            assertThat(item.path("participants").asInt()).isEqualTo(2);
            assertThat(item.path("availability").asString()).isEqualTo("Queue");
        }

        @Test void competitionCrossBounty() throws Exception {
            String x=arenaId(arena(6902,0),"read");
            String y=arenaId(arena(6903,1),"read");
            var a=hunter(7104);
            var t=ready(a,x);
            var u=ready(a,y);
            var results=race(()->play(t,x,"claim",UUID.randomUUID()),()->play(u,y,"claim",UUID.randomUUID()));
            assertThat(results.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            boolean open=results.get(0).statusCode()==200;
            move(a,open?y:x,"claim",409);
            move(a,open?x:y,"withdraw",200);
            move(a,x,"join",410);
            move(a,x,"claim",200);
            move(hunter(7105),x,"claim",200);
            var history=check(send("/me/claims?limit=1",a.cookie,null),200);
            String cursor=history.path("nextCursor").asString();
            check(send("/me/claims?limit=1&cursor="+cursor,a.cookie,null),200);
            check(send("/me/claims?limit=2&cursor="+cursor,a.cookie,null),400);
        }

        @Test void competitionReservationExclusion() throws Exception {
            String x=arenaId(arena(6904,1),"read");
            String y=arenaId(arena(6905,1),"read");
            String z=arenaId(arena(6906,0),"read");
            var a=hunter(7106);
            var b=hunter(7107);
            var h=hunter(7108);
            var tail=hunter(7109);
            move(a,x,"claim",200);
            move(b,y,"claim",200);
            move(h,z,"claim",200);
            move(h,x,"join",200);
            move(h,y,"join",200);
            move(tail,x,"join",200);
            move(a,x,"withdraw",200);
            move(b,y,"withdraw",200);
            sweep();
            assertThat(eligibility(tail,x)).isEqualTo("waiting");
            move(a,x,"claim",410);
            move(h,z,"withdraw",200);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var one=pool.submit(()->sweep());
                var two=pool.submit(()->sweep());
                one.get();
                two.get();
            }
            assertThat(List.of(eligibility(h,x),eligibility(h,y))).containsExactlyInAnyOrder("offer","waiting");
            move(h,z,"claim",409);
            String offered=eligibility(h,x).equals("offer")?x:y;
            var ticket=ready(h,offered);
            var key=UUID.randomUUID();
            var beforeFailure=competitionEvidence();
            sql.update("INSERT INTO test_fault VALUES ('claim.changed.v1')");
            try { check(play(ticket,offered,"accept",key),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(eligibility(h,offered)).isEqualTo("offer");
            assertThat(competitionEvidence()).isEqualTo(beforeFailure);
            var accepted=check(play(ticket,offered,"accept",key),200);
            assertThat(check(play(ticket,offered,"accept",key),200)).isEqualTo(accepted);
            check(play(ready(h,offered),offered,"accept",key),409);
            sweep();
            assertThat(eligibility(h,offered.equals(x)?y:x)).isEqualTo("waiting");
        }

        @Test void competitionLogicalExpiration() throws Exception {
            var fid=arena(6907,1);
            String x=arenaId(fid,"read");
            String y=arenaId(arena(6908,0),"read");
            var a=hunter(7110);
            var b=hunter(7111);
            var c=hunter(7112);
            move(a,x,"claim",200);
            move(b,x,"join",200);
            move(c,x,"join",200);
            move(b,x,"leave",200);
            move(b,x,"join",200);
            move(a,x,"withdraw",200);
            sweep();
            assertThat(eligibility(c,x)).isEqualTo("offer");
            var stale=ready(c,x);
            arenaId(fid,"expire");
            assertThat(check(send("/me/claims?filter=offered",c.cookie,null),200).path("items").size()).isZero();
            check(play(stale,x,"accept",UUID.randomUUID()),412);
            move(c,y,"claim",200);
            assertThat(alongsideSweep(()->play(stale,x,"accept",UUID.randomUUID()))).isEqualTo(412);
            sweep();
            assertThat(eligibility(b,x)).isEqualTo("offer");
            move(b,x,"leave",200);
            move(a,x,"claim",200);
            arenaId(fid,"due");
            move(a,y,"claim",200);
            sweep();
            assertThat(check(send("/me/claims?filter=expired",a.cookie,null),200).path("items").size()).isOne();
        }

        private int alongsideSweep(Callable<HttpResponse<String>> command) throws Exception {
            try (var pool=Executors.newFixedThreadPool(2)) {
                var barrier=new CyclicBarrier(2);
                var worker=pool.submit(()->{ barrier.await(); return sweep(); });
                var request=pool.submit(()->{ barrier.await(); return command.call(); });
                worker.get();
                return request.get().statusCode();
            }
        }

        @Test void competitionClaimVersusPromotion() throws Exception {
            var fid=arena(6911,1);
            String x=arenaId(fid,"read");
            String y=arenaId(arena(6912,0),"read");
            var owner=hunter(7118);
            var hunter=hunter(7119);
            move(owner,x,"claim",200);
            move(hunter,x,"join",200);
            move(owner,x,"withdraw",200);
            var direct=ready(hunter,y);
            int result=alongsideSweep(()->play(direct,y,"claim",UUID.randomUUID()));
            if (result==200) {
                assertThat(eligibility(hunter,x)).isEqualTo("waiting");
                move(hunter,y,"withdraw",200);
                sweep();
            } else assertThat(result).isEqualTo(412);
            assertThat(eligibility(hunter,x)).isEqualTo("offer");
            var accept=ready(hunter,x);
            var blocked=ready(hunter,y);
            var pair=race(()->play(accept,x,"accept",UUID.randomUUID()),()->play(blocked,y,"claim",UUID.randomUUID()));
            assertThat(pair.get(0).statusCode()).isEqualTo(200);
            assertThat(pair.get(1).statusCode()).isIn(409,412);
            move(hunter,x,"withdraw",200);
            move(owner,x,"claim",200);
            move(hunter,x,"join",200);
            move(owner,x,"withdraw",200);
            sweep();
            arenaId(fid,"expire");
            var released=ready(hunter,x);
            assertThat(alongsideSweep(()->play(released,x,"claim",UUID.randomUUID()))).isEqualTo(200);
            assertThat(eligibility(hunter,x)).isEqualTo("participating");
        }

        @Test void competitionOpenRaceVersusDispute() throws Exception {
            var p=project(6919);
            var reviewer=role(p.owner.browser,"Maintainer");
            var old=funder(7019);
            var prior=failedAttempt(old,approve(old,p,reviewer));
            var sponsor=funder(7020);
            String body=proposal(p.issue).replace("limited-competition","open-race").replace("\"slots\":3","\"slots\":0");
            String path=PROPOSE+"/"+check(post(sponsor,PROPOSE,body),200).path("id").asString();
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            var fid=initiate(sponsor,path);
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            String bid=arenaId(fid,"read");
            var h=hunter(7131);
            var initial=ready(h,bid);
            var pair=race(()->play(initial,bid,"claim",UUID.randomUUID()),
                    ()->payment(prior,UUID.randomUUID(),"confirmed",2756));
            check(pair.get(1),409);
            int status=pair.get(0).statusCode();
            assertThat(status).isIn(200,412);
            assertThat(arenaId(fid,"counts")).isEqualTo(status==200?"1:0:0":"0:0:0");
            move(hunter(7132),bid,"claim",410);
            if (status==200) move(h,bid,"withdraw",200);
            move(h,bid,"claim",410);
        }

        @Test void competitionQuarantine() throws Exception {
            var p=project(6909);
            var reviewer=role(p.owner.browser,"Maintainer");
            var old=funder(7009);
            var prior=failedAttempt(old,approve(old,p,reviewer));
            var sponsor=funder(7010);
            var fid=initiate(sponsor,approve(sponsor,p,reviewer));
            check(payment(fid,UUID.randomUUID(),"confirmed",2756),202);
            String bid=arenaId(fid,"read");
            check(send("/bounties/"+bid+"/eligibility",null,null),401);
            check(send("/bounties/"+bid+"/eligibility",sponsor.cookie,null),403);
            var a=hunter(7113);
            var b=hunter(7114);
            var c=hunter(7115);
            var d=hunter(7116);
            var e=hunter(7117);
            move(a,bid,"claim",200);
            move(b,bid,"claim",200);
            move(c,bid,"claim",200);
            var x=ready(d,bid);
            var y=ready(e,bid);
            var results=race(()->play(x,bid,"join",UUID.randomUUID()),()->play(y,bid,"join",UUID.randomUUID()));
            assertThat(results.stream().map(HttpResponse::statusCode).toList()).containsExactlyInAnyOrder(200,412);
            boolean first=results.get(0).statusCode()==200;
            var head=first?d:e;
            var next=first?e:d;
            move(next,bid,"join",200);
            move(a,bid,"withdraw",200);
            sweep();
            assertThat(eligibility(head,bid)).isEqualTo("offer");
            var balances=finance(fid,"balances");
            check(payment(prior,UUID.randomUUID(),"confirmed",2756),409);
            move(head,bid,"accept",410);
            move(a,bid,"claim",410);
            move(a,bid,"join",410);
            move(b,bid,"withdraw",200);
            sweep();
            assertThat(eligibility(next,bid)).isEqualTo("waiting");
            assertThat(eligibility(c,bid)).isEqualTo("participating");
            move(head,bid,"leave",200);
            assertThat(finance(fid,"balances")).isEqualTo(balances);
        }

        @Test void marketplaceRequestCoordination() throws Exception {
            var p=project(6601);
            var a=funder(6701);
            var b=funder(6702);
            String discover=MARKET+"/discover-"+p.issue;
            String requested=MARKET+"/requested-"+p.issue;
            var original=check(send(discover,null,null),200);
            assertThat(original.path("repository").path("verification").asString()).isEqualTo("unknown");
            assertThat(original.has("difficulty")).isFalse();
            assertThat(original.has("maintainer")).isFalse();
            check(send(ask(p),null,ASK),403);
            check(post(a,ask(p),ASK.replace("3500","0")),400);
            sql.update("INSERT INTO test_fault VALUES ('marketplace.request.created.v1')");
            try { check(post(a,ask(p),ASK),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(inspect(p,"count")).isEqualTo("0:0");
            var pair=race(()->post(a,ask(p),ASK),()->post(a,ask(p),ASK));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,409);
            var key=UUID.randomUUID();
            var first=check(post(b,ask(p),ASK,key),200);
            assertThat(check(post(b,ask(p),ASK,key),200)).isEqualTo(first);
            check(post(b,ask(p),ASK.replace("3500","4000"),key),409);
            assertThat(inspect(p,"count")).isEqualTo("2:2");
            check(send(discover,null,null),404);
            var aggregate=check(send(requested,null,null),200);
            assertThat(aggregate.path("interest").asInt()).isEqualTo(2);
            assertThat(aggregate.toString()).doesNotContain("private-purpose","private-impact","suggested","requester");
            inspect(p,"rename");
            assertThat(check(send(requested,null,null),200).path("key")).isEqualTo(aggregate.get("key"));
            inspect(p,"hide");
            check(send(requested,null,null),404);
            assertThat(inspect(p,"count")).isEqualTo("2:2");
        }

        @Test void marketplaceClosureAndSuccessor() throws Exception {
            var p=project(6602);
            var a=funder(6703);
            var b=funder(6704);
            var reviewer=role(p.owner.browser,"Maintainer");
            var key=UUID.randomUUID();
            var receipt=check(post(a,ask(p),ASK,key),200);
            String path=approve(a,p,reviewer), second=approve(b,p,reviewer);
            check(send(MARKET+"/requested-"+p.issue,null,null),200);
            var id=initiate(a,path);
            check(send(MARKET+"/requested-"+p.issue,null,null),404);
            check(post(b,ask(p),ASK),409);
            check(payment(id,UUID.randomUUID(),"confirmed",2756),202);
            String query="category=funded&q=ADAPTER%20sdk&min=2505&max=2505&filter=mode=limited-competition;language=Java;difficulty=Intermediate";
            var page=browse(query+"&limit=100");
            String historical=null;
            for (var item:page.path("items")) if (item.path("issueId").asString().equals(p.issue)) {
                historical=MARKET+"/"+item.get("key").asString();
                assertThat(item.path("availability").asString()).isEqualTo("Available");
                assertThat(item.path("participants").asInt(-1)).isZero();
                assertThat(item.toString()).doesNotContain("provider","ledger","sponsor","journal");
            }
            assertThat(historical).isNotNull();
            var balances=finance(id,"balances");
            inspect(p,"paused");
            assertThat(check(send(historical,null,null),200).path("availability").asString()).isEqualTo("Restricted");
            check(post(b,ask(p),ASK),409);
            inspect(p,"closed");
            inspect(p,"rename");
            check(send(MARKET+"/discover-"+p.issue,null,null),404);
            check(post(b,ask(p),ASK),409);
            inspect(p,"shut");
            inspect(p,"open");
            refresh(p,"ok");
            assertThat(check(send(historical,null,null),200).path("bountyState").asString()).isEqualTo("closed");
            check(send(MARKET+"/discover-"+p.issue,null,null),404);
            check(send(MARKET+"/requested-"+p.issue,null,null),404);
            assertThat(browse(query).toString()).doesNotContain(p.issue);
            check(post(b,ask(p),ASK),409);
            assertThat(check(post(a,ask(p),ASK,key),200)).isEqualTo(receipt);
            assertThat(inspect(p,"count")).isEqualTo("1:1");
            assertThat(finance(id,"balances")).isEqualTo(balances);
            var next=initiate(b,second);
            check(payment(next,UUID.randomUUID(),"confirmed",2756),202);
            assertThat(browse(query+"&limit=100").toString()).contains(p.issue).doesNotContain(historical.substring(MARKET.length()+1));
            inspect(p,"hide");
            check(send(historical,null,null),404);
        }

        @Test void marketplaceRequestDuringActivation() throws Exception {
            var p=project(6606);
            var a=funder(6710);
            var b=funder(6711);
            var reviewer=role(p.owner.browser,"Maintainer");
            var id=initiate(a,approve(a,p,reviewer));
            var responses=race(()->post(b,ask(p),ASK),()->payment(id,UUID.randomUUID(),"confirmed",2756));
            check(responses.getFirst(),409);
            check(responses.get(1),202);
            assertThat(inspect(p,"count")).isEqualTo("0:0");
            assertThat(finance(id,"read")).startsWith("confirmed:clear:1:3:");
        }

        @Test void marketplaceQuarantine() throws Exception {
            var p=project(6603);
            var a=funder(6705);
            var b=funder(6706);
            var reviewer=role(p.owner.browser,"Maintainer");
            var failed=failedAttempt(a,approve(a,p,reviewer));
            var active=initiate(b,approve(b,p,reviewer));
            check(payment(active,UUID.randomUUID(),"confirmed",2756),202);
            var matches=browse("category=funded&limit=100").get("items");
            String key=null;
            for (var item:matches) if (item.get("issueId").asString().equals(p.issue)) key=item.get("key").asString();
            assertThat(key).isNotNull();
            check(payment(failed,UUID.randomUUID(),"confirmed",2756),409);
            assertThat(browse("category=funded&limit=100").toString()).doesNotContain(p.issue);
            var detail=check(send(MARKET+"/"+key,null,null),200);
            assertThat(detail.get("availability").asString()).isEqualTo("Restricted");
            assertThat(detail.get("bountyState").asString()).isEqualTo("active");
            assertThat(detail.toString()).doesNotContain("disputed","provider","conflict","journal");
            check(post(a,ask(p),ASK),409);
            inspect(p,"closed");
            check(post(b,ask(p),ASK),409);
            assertThat(finance(failed,"disputed")).isEqualTo("1:1:1");
        }

        @Test void marketplaceBoundedPages() throws Exception {
            var p=project(6605);
            inspect(p,"populate");
            String query="category=discover&q=synthetic%20search&filter=trust=unknown;reliability=Unrated&sort=updated";
            long start=System.nanoTime();
            var page=browse(query+"&page=2&limit=100");
            long elapsed=(System.nanoTime()-start)/1000;
            assertThat(page.path("total").asInt()).isEqualTo(250);
            assertThat(page.path("items").size()).isEqualTo(100);
            var detail=page.get("items").get(0).get("key").asString();
            start=System.nanoTime();
            check(send(MARKET+"/"+detail,null,null),200);
            long detailTime=(System.nanoTime()-start)/1000;
            System.out.println("Marketplace page us="+elapsed+" detail us="+detailTime+" "+inspect(p,"plan"));
            var a=funder(6709);
            var keys=new ArrayList<String>();
            for (int n=1;n<=3;n++) for (var item:browse(query+"&page="+n+"&limit=100").get("items"))
                keys.add(item.get("key").asString());
            var data=new HashMap<String,Object>();
            data.put("saved",keys.subList(0,240));
            data.put("recent",keys.subList(10,20));
            data.put("view","list");
            var result=check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(data)),200);
            assertThat(result.path("recent").get(0).asString()).isEqualTo(keys.get(10));
            assertThat(result.path("saved").size()).isEqualTo(240);
            data.put("saved",keys.subList(0,241));
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(data)),400);
            data.put("saved",List.of());
            data.put("recent",keys.subList(0,11));
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(data)),400);
            assertThat(new HashSet<>(keys)).hasSize(250);
            inspect(p,"expand");
            long expanded=System.nanoTime();
            assertThat(browse(query+"&page=10&limit=100").path("total").asInt()).isEqualTo(1000);
            long listing=System.nanoTime();
            assertThat(check(send(MARKET+"?category=saved",a.cookie,null),200).path("total").asInt()).isEqualTo(240);
            long detailStart=System.nanoTime();
            check(send(MARKET+"/"+detail,null,null),200);
            long finish=System.nanoTime();
            System.out.println("Expanded page us="+(listing-expanded)/1000+" saved us="+(detailStart-listing)/1000+
                    " detail us="+(finish-detailStart)/1000+" "+inspect(p,"plan"));
            inspect(p,"hide");
            assertThat(browse(query).path("total").asInt()).isZero();
        }

        private String marketSnapshot() {
            return sql.queryForObject("SELECT test_market_snapshot()",String.class);
        }

        @Test void auditEventReplayAndPrivacy() throws Exception {
            var p=project(6820);
            var a=funder(6821);
            var command=UUID.randomUUID();
            var response=check(post(a,ask(p),ASK,command),200);
            String snapshot=marketSnapshot();
            assertThat(check(post(a,ask(p),ASK,command),200)).isEqualTo(response);
            assertThat(marketSnapshot()).isEqualTo(snapshot);
            String item="requested-"+p.issue;
            var initial=tagged(a,LIB);
            var saved=mapper.writeValueAsString(Map.of("saved",List.of(item),"recent",List.of(item),"view","list"));
            var saveKey=UUID.randomUUID();
            check(post(initial,LIB,saved,saveKey),200);
            snapshot=marketSnapshot();
            check(post(initial,LIB,saved,saveKey),200);
            check(send(MARKET+"?category=saved",a.cookie,null),200);
            check(send(MARKET+"/"+item,null,null),200);
            assertThat(marketSnapshot()).isEqualTo(snapshot);
            refresh(p,"private");
            check(send(MARKET+"/"+item,null,null),404);
            check(post(a,ask(p),ASK),404);
            var empty=check(send(MARKET+"?category=saved",a.cookie,null),200);
            assertThat(empty.get("total").asInt()).isZero();
            assertThat(empty.get("facets").size()).isZero();
            assertThat(check(send(LIB,a.cookie,null),200).toString()).contains(item)
                    .doesNotContain("org/project","private-purpose","private-impact");
            assertThat(inspect(p,"count")).isEqualTo("1:1");
        }

        @Test void auditHiddenCollection() throws Exception {
            var a=funder(6810);
            var hidden=project(6811);
            var visible=project(6812);
            String old="discover-"+hidden.issue, other="discover-"+visible.issue;
            var body=new HashMap<String,Object>();
            body.put("saved",List.of(old));
            body.put("recent",List.of(old));
            body.put("view","grid");
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(body)),200);
            String before=inspect(hidden,"history");
            assertThat(before).isNotBlank();
            inspect(hidden,"suspend");
            check(send(MARKET+"/"+old,null,null),404);
            check(post(a,ask(hidden),ASK),404);
            var snapshot=check(send(LIB,a.cookie,null),200);
            assertThat(snapshot.toString()).contains(old).doesNotContain("repository","title");
            body.put("view","list");
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(body)),200);
            body.put("saved",List.of(old,other));
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(body)),200);
            var page=check(send(MARKET+"?category=saved",a.cookie,null),200);
            assertThat(page.path("total").asInt()).isOne();
            assertThat(page.toString()).contains(other).doesNotContain(old);
            assertThat(inspect(hidden,"history")).isEqualTo(before);
            body.put("saved",List.of(other));
            body.put("recent",List.of());
            check(post(tagged(a,LIB),LIB,mapper.writeValueAsString(body)),200);
            assertThat(inspect(hidden,"history")).isNull();
        }

        @Test void auditRequesterEligibility() throws Exception {
            var p=project(6813);
            var a=funder(6814);
            var key=UUID.randomUUID();
            check(post(a,ask(p),ASK,key),200);
            assertThat(inspect(p,"restrict")).isEqualTo("1:1");
            check(send(MARKET+"/requested-"+p.issue,null,null),404);
            check(send(MARKET+"/discover-"+p.issue,null,null),200);
            check(post(a,ask(p),ASK,key),403);
            assertThat(inspect(p,"count")).isEqualTo("1:1");
        }

        @Test void auditHeldAndIndependentPractice() throws Exception {
            var p=project(6815);
            var a=funder(6816);
            var reviewer=role(p.owner.browser,"Maintainer");
            String path=approve(a,p,reviewer);
            var id=initiate(a,path);
            var event=UUID.randomUUID();
            sql.update("INSERT INTO test_fault VALUES ('bounty.changed.v1')");
            try { check(payment(id,event,"confirmed",2756),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(finance(id,"read")).startsWith("confirmed:allocation:0:1:");
            assertThat(browse("category=funded&limit=100").toString()).doesNotContain(p.issue);
            check(send(MARKET+"/discover-"+p.issue,null,null),404);
            check(post(a,ask(p),ASK),409);
            check(payment(id,event,"confirmed",2756),202);
            catalogue();
            String practice="practice-"+inspect(p,"practice");
            check(send(MARKET+"/"+practice,null,null),200);
            inspect(p,"closed");
            var exercise=check(send(MARKET+"/"+practice,null,null),200);
            assertThat(exercise.toString()).doesNotContain("correct","funding","reward","repository","issueId");
            assertThat(browse("category=practice&q=Independent").toString()).contains(practice);
            inspect(p,"hide");
            check(send(MARKET+"/"+practice,null,null),404);
        }

        @Test void auditSearchAndPrivacy() throws Exception {
            var p=project(6817);
            var a=funder(6818);
            inspect(p,"rename");
            String query="category=discover&q=CHANGED%20%20"+p.issue;
            var page=browse(query);
            assertThat(page.path("total").asInt()).isOne();
            assertThat(page.path("facets").toString()).contains(p.issue);
            var key="discover-"+p.issue;
            var saved=mapper.writeValueAsString(Map.of("saved",List.of(key),"recent",List.of(),"view","grid"));
            check(post(tagged(a,LIB),LIB,saved),200);
            assertThat(check(send(MARKET+"?category=saved&max=0",a.cookie,null),200).path("total").asInt()).isZero();
            assertThat(browse(query+"&filter=trust=verified").path("total").asInt()).isZero();
            assertThat(browse(query+"&page=2").path("items").size()).isZero();
            check(send(MARKET+"?category=invalid",null,null),400);
            inspect(p,"hide");
            var hidden=browse(query);
            assertThat(hidden.path("total").asInt()).isZero();
            assertThat(hidden.path("facets").size()).isZero();
            assertThat(hidden.toString()).doesNotContain(p.issue);
        }

        @Test void marketplaceBrowse() throws Exception {
            catalogue();
            String query="category=practice&q=%20exERcise%20&filter=difficulty=Beginner;difficulty=Expert";
            var first=browse(query+"&limit=1");
            var second=browse(query+"&limit=1&page=2");
            assertThat(first.path("total").asInt()).isEqualTo(4);
            assertThat(first.path("items")).isNotEqualTo(second.path("items"));
            assertThat(browse(query+"&limit=1").path("items")).isEqualTo(first.get("items"));
            assertThat(first.toString()).doesNotContain("correct","diagnostic","reward","progress");
            assertThat(first.path("facets").path("difficulty").path("Beginner").asInt()).isEqualTo(4);
            assertThat(browse("category=practice&q=exercise%20none").path("total").asInt()).isZero();
            for (String sort:List.of("newest","updated","high","low","ending","difficulty","relevance"))
                browse("sort="+sort+"&page=500");
            for (String invalid:List.of("page=501","limit=101","page=0","q=a&q=b","filter=x","filter=mode=no",
                    "category=practice&min=1","sort=recent","min=9&max=5","q="+"a".repeat(121)))
                check(send(MARKET+"?"+invalid,null,null),400);
            check(send(MARKET+"?category=recent",null,null),401);
        }

        @Test void marketplaceLibrary() throws Exception {
            var a=funder(6707);
            var b=funder(6708);
            var p=project(6604);
            String key="discover-"+p.issue;
            String empty="{\"view\":\"list\",\"saved\":[],\"recent\":[]}";
            String saved=empty.replace("[]","[\""+key+"\"]");
            var initial=tagged(a,LIB);
            check(post(initial,LIB,empty),200);
            check(post(initial,LIB,saved),412);
            var current=tagged(a,LIB);
            var command=UUID.randomUUID();
            sql.update("INSERT INTO test_fault VALUES ('marketplace.library.changed.v1')");
            try { check(post(current,LIB,saved,command),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(tagged(a,LIB).tag).isEqualTo(current.tag);
            var pair=race(()->post(current,LIB,saved,command),()->post(current,LIB,saved,command));
            for (var r:pair) check(r,200);
            check(post(current,LIB,saved,command),200);
            assertThat(check(send(LIB,b.cookie,null),200).toString()).doesNotContain(key);
            assertThat(check(send(MARKET+"?category=recent&sort=recent",a.cookie,null),200).toString()).contains(key);
            assertThat(check(send(MARKET+"?category=saved",b.cookie,null),200).path("total").asInt()).isZero();
            var after=tagged(a,LIB);
            check(post(after,LIB,saved),200);
            assertThat(tagged(a,LIB).tag).isEqualTo(after.tag);
            check(post(after,LIB,saved.replace(key+"\"",key+"\",\""+key+"\"")),400);
            check(post(after,LIB,saved.replace(key,"discover-"+UUID.randomUUID())),404);
            inspect(p,"hide");
            assertThat(check(send(MARKET+"?category=saved",a.cookie,null),200).toString()).doesNotContain(key);
            context.close();
            start();
            assertThat(check(send(LIB,a.cookie,null),200).toString()).contains(key);
            var writes=race(()->post(after,LIB,empty),()->post(after,LIB,empty.replace("list","grid")));
            assertThat(writes.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
            assertThat(check(send(LIB,a.cookie,null),200).toString()).doesNotContain(key);
        }

        @Test void independentFinancialReconciliation() throws Exception {
            var p=project(6320);
            var a=funder(6420);
            var reviewer=role(p.owner.browser,"Maintainer");
            String pid=check(post(a,PROPOSE,proposal(p.issue).replace("2505","10000")),200).get("id").asString();
            String path=PROPOSE+"/"+pid;
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            var intent=check(post(tagged(a,path+"/consent"),path+"/funding",FUND),202);
            var id=UUID.fromString(intent.get("id").asString());
            assertThat(intent.path("amount").path("minorUnits").asInt()).isEqualTo(11000);
            var event=UUID.randomUUID();
            recordState(pid,"expire");
            check(payment(id,event,"confirmed",11000),202);
            assertThat(finance(id,"balances")).isEqualTo("clearing=11000,deferred_fee=0,obligation=0,payable=0,unallocated=-11000");
            withEarlierDeliveriesLocked(()->refresh(p,"ok"));
            check(payment(id,event,"confirmed",11000),202);
            assertThat(finance(id,"balances")).isEqualTo("clearing=11000,deferred_fee=-1000,obligation=-10000,payable=0,unallocated=0");
        }

        @Test void delayedConfirmationQuarantine() throws Exception {
            var p=project(6321);
            var a=funder(6421);
            var b=funder(6422);
            var reviewer=role(p.owner.browser,"Maintainer");
            String first=approve(a,p,reviewer), second=approve(b,p,reviewer);
            var id=failedAttempt(a,first);
            var event=UUID.randomUUID();
            check(snapshot(id,event,"confirmed",2756,UUID.randomUUID(),"USD"),409);
            check(payment(id,UUID.randomUUID(),"confirmed",2757),409);
            check(snapshot(id,UUID.randomUUID(),"confirmed",2756,id,"EUR"),409);
            check(send("/hooks/payments",null,"{}","Provider-Delivery",event.toString(),
                    "Provider-Signature","sim-v1="+"0".repeat(64)),401);
            assertThat(finance(id,"disputed")).isEqualTo("0:0:0");
            sql.update("INSERT INTO test_fault VALUES ('funding.changed.v1')");
            var late=UUID.randomUUID();
            try { check(payment(id,late,"confirmed",2756),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(finance(id,"disputed")).isEqualTo("0:0:0");
            check(payment(id,late,"confirmed",2756),409);
            check(payment(id,late,"confirmed",2756),409);
            assertThat(finance(id,"disputed")).isEqualTo("1:1:1");
            assertThatThrownBy(()->finance(id,"release")).isInstanceOf(DataAccessException.class);
            context.close();
            start();
            assertThat(finance(id,"disputed")).isEqualTo("1:1:1");
            assertThat(finance(id,"read")).startsWith("failed:conflict:0:0:");
            refresh(p,"ok");
            check(post(tagged(b,second+"/consent"),second+"/funding",FUND),409);
            check(post(tagged(a,first+"/consent"),first+"/funding",FUND),409);
            var other=project(6322);
            var unrelated=initiate(a,approve(a,other,role(other.owner.browser,"Maintainer")));
            check(payment(unrelated,UUID.randomUUID(),"confirmed",2756),202);
            assertThat(finance(unrelated,"read")).startsWith("confirmed:clear:1:3:");
        }

        @Test void existingObligations() throws Exception {
            var a=funder(6423);
            var b=funder(6424);
            int subject=6323;
            for (String phase:List.of("pending","unknown","held","active")) {
                var p=project(subject++);
                var reviewer=role(p.owner.browser,"Maintainer");
                var id=failedAttempt(a,approve(a,p,reviewer));
                var second=approve(b,p,reviewer);
                var next=initiate(b,second);
                var event=UUID.randomUUID();
                if (phase.equals("unknown")) check(payment(next,UUID.randomUUID(),"unknown",2756),202);
                if (phase.equals("held")) recordState(second.substring(PROPOSE.length()+1),"expire");
                if (phase.equals("held") || phase.equals("active")) check(payment(next,event,"confirmed",2756),202);
                var before=finance(next,"read");
                check(payment(id,UUID.randomUUID(),"confirmed",2756),409);
                assertThat(finance(next,"read")).isEqualTo(before);
                if (phase.equals("held")) refresh(p,"ok");
                check(payment(next,event,"confirmed",2756),202);
                check(payment(next,event,"confirmed",2756),202);
                assertThat(finance(id,"read")).startsWith("failed:conflict:0:0:");
                if (phase.equals("active")) {
                    assertThat(finance(next,"read")).isEqualTo(before).startsWith("confirmed:clear:1:3:");
                    assertThat(finance(next,"balances")).isEqualTo("clearing=2756,deferred_fee=-251,obligation=-2505,payable=0,unallocated=0");
                } else {
                    assertThat(finance(next,"read")).matches("confirmed:(allocation|uncertain):0:1:0:.*");
                    assertThat(finance(next,"balances")).isEqualTo("clearing=2756,deferred_fee=0,obligation=0,payable=0,unallocated=-2756");
                }
            }
        }

        @Test void quarantineOrdering() throws Exception {
            var a=funder(6425);
            var b=funder(6426);
            var p=project(6327);
            var reviewer=role(p.owner.browser,"Maintainer");
            var id=failedAttempt(a,approve(a,p,reviewer));
            var second=approve(b,p,reviewer);
            var ready=tagged(b,second+"/consent");
            var pair=race(()->payment(id,UUID.randomUUID(),"confirmed",2756),()->post(ready,second+"/funding",FUND));
            assertThat(pair.getFirst().statusCode()).isEqualTo(409);
            // Initiation may commit first, or observe the already committed quarantine.
            assertThat(pair.get(1).statusCode()).isIn(202,409);
            assertThat(finance(id,"disputed")).isEqualTo("1:1:1");
            check(post(ready,second+"/funding",FUND),409);
            var other=project(6328);
            var owner=role(other.owner.browser,"Maintainer");
            var failed=failedAttempt(a,approve(a,other,owner));
            var competing=initiate(b,approve(b,other,owner));
            var event=UUID.randomUUID();
            var results=race(()->payment(failed,UUID.randomUUID(),"confirmed",2756),
                    ()->payment(competing,event,"confirmed",2756));
            assertThat(results.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(409,202);
            var committed=finance(competing,"read");
            assertThat(committed).matches("confirmed:(allocation:0:1|clear:1:3):0:.*");
            check(payment(competing,event,"confirmed",2756),202);
            assertThat(finance(competing,"read")).isEqualTo(committed);
            assertThat(finance(failed,"disputed")).isEqualTo("1:1:1");
        }

        @Test void fundingRaceAndRecovery() throws Exception {
            var p=project(6301);
            var reviewer=role(p.owner.browser,"Maintainer");
            var a=funder(6401);
            var b=funder(6402);
            var first=approve(a,p,reviewer);
            var second=approve(b,p,reviewer);
            var ta=tagged(a,first+"/consent");
            var tb=tagged(b,second+"/consent");
            var pair=race(()->post(ta,first+"/funding",FUND),()->post(tb,second+"/funding",FUND));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(202,409);
            UUID id=UUID.fromString(check(pair.stream().filter(r->r.statusCode()==202).findFirst().orElseThrow(),202)
                    .get("id").asString());
            check(payment(id,UUID.randomUUID(),"unknown",2756),202);
            check(post(tb,second+"/funding",FUND),409);
            context.close();
            start();
            assertThat(finance(id,"read")).startsWith("unknown:clear:0:0:");
            check(payment(id,UUID.randomUUID(),"failed",2756),202);
            var next=initiate(a,first);
            var e=UUID.randomUUID();
            var confirmations=race(()->payment(next,e,"confirmed",2756),()->payment(next,e,"confirmed",2756));
            for (var r:confirmations) check(r,202);
            assertThat(finance(next,"read")).isEqualTo("confirmed:clear:1:3:0:4");
            check(post(tb,second+"/funding",FUND),409);
            finance(next,"pause");
            check(post(tb,second+"/funding",FUND),409);
            for (String mode:List.of("tamper","currency","rewrite","regress"))
                assertThatThrownBy(()->finance(next,mode)).isInstanceOf(DataAccessException.class);
            check(payment(next,e,"failed",2756),409);
            assertThat(finance(next,"read")).startsWith("confirmed:conflict:1:3:0:");
        }

        @Test void fundingAuthorization() throws Exception {
            var p=project(6302);
            var a=funder(6403);
            var b=funder(6404);
            String path=PROPOSE+"/"+submit(a,p),url=path+"/funding";
            var expired=funder(6410);
            var session=tagged(expired,"/session");
            check(post(session,"/session/end",CONFIRM),200);
            assertThat(post(session,url,FUND).statusCode()).isIn(401,403);
            check(send(url,null,FUND),403);
            check(send("/funding/"+UUID.randomUUID(),null,null),401);
            check(post(p.owner.browser,url,FUND),403);
            check(post(b,url,FUND),403);
            var before=tagged(a,path+"/consent");
            check(post(before,url,FUND),409);
            var reviewer=role(p.owner.browser,"Maintainer");
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Granted")),200);
            check(post(before,url,FUND),412);
            var tagged=tagged(a,path+"/consent");
            for (String field:List.of("fee","total","reward","eligible","currency","specificationId"))
                check(post(tagged,url,FUND.replace("}",",\""+field+"\":1}")),400);
            check(post(tagged,url,FUND.replace("1","2")),412);
            var key=UUID.randomUUID();
            sql.update("INSERT INTO test_fault VALUES ('funding.changed.v1')");
            try { check(post(tagged,url,FUND,key),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            var result=check(post(tagged,url,FUND,key),202);
            var id=UUID.fromString(result.get("id").asString());
            assertThat(check(post(tagged,url,FUND,key),202)).isEqualTo(result);
            check(send("/funding/"+id,b.cookie,null),404);
            assertThat(check(send("/funding/"+id,a.cookie,null),200)).isEqualTo(result);
            assertThat(check(send("/me/transactions",b.cookie,null),200).get("items").size()).isZero();
            assertThat(check(send("/me/projects",a.cookie,null),200).toString()).contains(id.toString())
                .doesNotContain("settlement","refund","provider","authority_period");
            check(send("/hooks/payments",null,"{}"),401);
            check(snapshot(id,UUID.randomUUID(),"confirmed",2756,UUID.randomUUID(),"USD"),409);
            check(snapshot(id,UUID.randomUUID(),"confirmed",2756,id,"EUR"),409);
            check(payment(id,UUID.randomUUID(),"confirmed",2755),409);
            assertThat(finance(id,"read")).startsWith("unknown:conflict:0:0:");
            control(p.owner.uid,"company-off");
            check(post(tagged,url,FUND,key),404);
        }

        @Test void governanceWaitsBeforeDispatchAuthority() throws Exception {
            for (int round=0;round<2;round++) {
                var p=project(19610+round);
                var sponsor=funder(19620+round);
                String path=approve(sponsor,p,role(p.owner.browser,"Maintainer"));
                var current=tagged(sponsor,path+"/consent");
                var key=UUID.randomUUID();
                // Commit the command, then roll back only the dispatch transaction before I/O.
                sql.update("INSERT INTO test_fault VALUES ('funding.dispatch')");
                try { check(post(current,path+"/funding",FUND,key),503); }
                finally { sql.update("DELETE FROM test_fault WHERE action='funding.dispatch'"); }
                UUID fid=sql.queryForObject("SELECT id FROM command_receipt WHERE idem_key=?",UUID.class,key);
                assertThat(finance(fid,"dispatch_count")).isEqualTo("0");
                assertThat(finance(fid,"read")).startsWith("pending:clear:0:0:0:");
                String token=sponsor.cookie.split("=")[1];
                var proposalId=UUID.fromString(path.substring(PROPOSE.length()+1));
                var tx=new org.springframework.transaction.support.TransactionTemplate(
                        context.getBean(org.springframework.transaction.PlatformTransactionManager.class));
                var review=context.getBean(com.mergebase.bounties.application.Governance.class);
                try (var executor=Executors.newSingleThreadExecutor()) {
                    var dispatch=tx.execute(status->{
                        // Same transaction boundary as review. Hold participant's account
                        // and session before allowing the worker to enter finance_step.
                        context.getBean(Identity.class).resolve(token,false).orElseThrow();
                        var worker=executor.submit(()->sql.queryForObject(
                                "SELECT finance_step(?,?,'dispatch',?)",Long.class,
                                System.getenv("MB_IDENTITY_PROOF"),fid,UUID.randomUUID()));
                        long end=System.nanoTime()+TimeUnit.SECONDS.toNanos(2);
                        boolean blocked=false;
                        while (!blocked && System.nanoTime()<end) {
                            blocked=Boolean.TRUE.equals(sql.queryForObject("""
                                SELECT EXISTS(SELECT FROM pg_locks WHERE NOT granted AND locktype='transactionid'
                                    AND mode='ShareLock' AND pg_backend_pid()=ANY(pg_blocking_pids(pid)))
                                """,Boolean.class));
                            if (!blocked) java.util.concurrent.locks.LockSupport.parkNanos(10000000);
                        }
                        assertThat(blocked).as("dispatch must wait on the review account").isTrue();
                        assertThat(review.review(token,proposalId).tag()).isEqualTo(current.tag);
                        return worker;
                    });
                    assertThat(dispatch.get(6,TimeUnit.SECONDS)).isEqualTo(2756L);
                }
                assertThat(finance(fid,"read")).startsWith("pending:clear:0:0:0:");
                assertThat(check(post(current,path+"/funding",FUND,key),202).get("id").asString()).isEqualTo(fid.toString());
                assertThat(finance(fid,"dispatch_count")).isEqualTo("1");
                var event=UUID.randomUUID();
                check(payment(fid,event,"confirmed",2756),202);
                check(payment(fid,event,"confirmed",2756),202);
                assertThat(finance(fid,"read")).startsWith("confirmed:clear:1:3:0:");
                assertThat(sql.queryForObject("SELECT id FROM command_receipt WHERE idem_key=?",UUID.class,key)).isEqualTo(fid);
            }
        }

        @Test void allocationRecovery() throws Exception {
            var p=project(6303);
            var a=funder(6405);
            var reviewer=role(p.owner.browser,"Maintainer");
            String path=approve(a,p,reviewer);
            var id=initiate(a,path);
            var e=UUID.randomUUID();
            recordState(path.substring(PROPOSE.length()+1),"expire");
            check(payment(id,e,"confirmed",2756),202);
            assertThat(finance(id,"read")).startsWith("confirmed:uncertain:0:1:0:");
            assertThatThrownBy(()->finance(id,"unbalanced")).isInstanceOf(DataAccessException.class);
            refresh(p,"ok");
            sql.update("INSERT INTO test_fault VALUES ('bounty.changed.v1')");
            try { check(payment(id,e,"confirmed",2756),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(finance(id,"read")).startsWith("confirmed:uncertain:0:1:0:");
            check(payment(id,e,"confirmed",2756),202);
            check(payment(id,e,"confirmed",2756),202);
            assertThat(finance(id,"read")).startsWith("confirmed:clear:1:3:0:");
        }

        @Test void blockedConfirmation() throws Exception {
            var a=funder(6406);
            int subject=6304;
            for (String mode:List.of("revoke","close","transfer")) {
                var p=project(subject++);
                var reviewer=role(p.owner.browser,"Maintainer");
                String path=approve(a,p,reviewer);
                var id=initiate(a,path);
                if (mode.equals("revoke"))
                    check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Revoked")),200);
                else if (mode.equals("close")) recordState(path.substring(PROPOSE.length()+1),"close");
                else refresh(p,"transfer");
                check(payment(id,UUID.randomUUID(),"confirmed",2756),202);
                assertThat(finance(id,"read")).matches("confirmed:(source|authority|continuity):0:1:0:.*");
                assertThat(check(send("/funding/"+id,a.cookie,null),200).get("state").asString()).isEqualTo("confirmed");
            }
        }

        @Test void fundingBoundaries() throws Exception {
            var a=funder(6407);
            int subject=6307;
            for (int reward:List.of(2500,500000)) {
                var p=project(subject++);
                var reviewer=role(p.owner.browser,"Maintainer");
                var data=proposal(p.issue).replace("2505",Integer.toString(reward));
                String path=PROPOSE+"/"+check(post(a,PROPOSE,data),200).get("id").asString();
                String consent=path+"/consent";
                check(post(tagged(reviewer,consent),consent,verdict("Granted")),200);
                String draft="{\"issueId\":\""+p.issue+"\",\"step\":1,\"fields\":{\"title\":\"Implement a useful adapter\"}}";
                check(post(tagged(a,DRAFTS),DRAFTS,draft),200);
                var before=check(send(DRAFTS,a.cookie,null),200);
                var original=tagged(a,consent);
                refresh(p,"ok");
                check(post(original,path+"/funding",FUND),412);
                var live=tagged(a,consent);
                var key=UUID.randomUUID();
                var response=check(post(live,path+"/funding",FUND,key),202);
                var fid=UUID.fromString(response.get("id").asString());
                int gross=reward==2500?2750:550000;
                assertThat(response.get("amount").get("minorUnits").asInt()).isEqualTo(gross);
                check(payment(fid,UUID.randomUUID(),"pending",gross),202);
                refresh(p,"ok");
                check(post(tagged(a,consent),path+"/funding",FUND,key),409);
                check(payment(fid,UUID.randomUUID(),reward==2500?"failed":"confirmed",gross),202);
                assertThat(check(send(DRAFTS,a.cookie,null),200)).isEqualTo(before);
            }
            var page=check(send("/me/transactions?limit=1",a.cookie,null),200);
            var next=check(send("/me/transactions?limit=1&cursor="+page.get("nextCursor").asString(),a.cookie,null),200);
            assertThat(page.get("items")).isNotEqualTo(next.get("items"));
            check(send("/me/transactions?limit=1&cursor="+page.get("nextCursor").asString()+"x",a.cookie,null),400);
        }

        @Test void fundingAuthorityLoss() throws Exception {
            var p=project(6309);
            var a=funder(6408);
            var reviewer=role(p.owner.browser,"Maintainer");
            String path=approve(a,p,reviewer);
            var id=initiate(a,path);
            var e=UUID.randomUUID();
            control(id(a),"restrict");
            check(payment(id,e,"confirmed",2756),202);
            assertThat(finance(id,"read")).startsWith("confirmed:authority:0:1:0:");
            assertThat(send("/funding/"+id,a.cookie,null).statusCode()).isIn(401,403);
        }

        @Test void fundingDecisionGuards() throws Exception {
            var p=project(6310);
            var a=funder(6409);
            var reviewer=role(p.owner.browser,"Maintainer");
            check(post(a,PROPOSE+"/"+UUID.randomUUID()+"/funding",FUND),404);
            String path=PROPOSE+"/"+submit(a,p);
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Denied")),200);
            check(post(tagged(a,path+"/consent"),path+"/funding",FUND),409);
            path=approve(a,p,reviewer);
            check(post(tagged(reviewer,path+"/consent"),path+"/consent",verdict("Revoked")),200);
            check(post(tagged(a,path+"/consent"),path+"/funding",FUND),409);
            path=approve(a,p,reviewer);
            var id=initiate(a,path);
            check(send("/hooks/payments",null,"{}","Provider-Signature","sim-v1="+"0".repeat(64),
                "Provider-Delivery",UUID.randomUUID().toString()),401);
            var e=UUID.randomUUID();
            check(payment(id,e,"unknown",2756),202);
            check(payment(id,e,"confirmed",2756),409);
            assertThat(finance(id,"read")).startsWith("unknown:conflict:0:0:");
        }

        @Test void immutableReview() throws Exception {
            var project=project(6101);
            var b=funder(6201);
            var other=funder(6202);
            String draft="{\"issueId\":\""+project.issue+"\",\"step\":1,\"fields\":{\"title\":\"Early\"}}";
            var original=tagged(b,DRAFTS);
            var key=UUID.randomUUID();
            var saved=check(post(original,DRAFTS,draft,key),200);
            assertThat(check(post(original,DRAFTS,draft,key),200)).isEqualTo(saved);
            check(post(original,DRAFTS,draft),412);
            var pid=submit(b,project);
            var path=PROPOSE+"/"+pid+"/consent";
            var first=check(send(path,b.cookie,null),200);
            check(send(path,other.cookie,null),403);
            check(send(path,null,null),401);
            check(send(path,project.owner.browser.cookie,null),403);
            check(post(project.owner.browser,PROPOSE,proposal(project.issue)),403);
            assertThat(check(send(OWN,b.cookie,null),200).path("items").get(0)).isEqualTo(first.get("submission"));
            assertThat(check(send(DRAFTS,b.cookie,null),200).path("items").size()).isOne();
            var edit=saved.toString().replace("Early","Changed");
            check(post(tagged(other,DRAFTS),DRAFTS,edit),404);
            check(post(tagged(b,DRAFTS),DRAFTS,edit),200);
            check(post(tagged(b,DRAFTS),DRAFTS+"/"+saved.get("id").asString()+"/discard",CONFIRM),200);
            assertThat(check(send(DRAFTS,b.cookie,null),200).path("items").size()).isZero();
            var reviewer=role(project.owner.browser,"Maintainer");
            var review=check(send(path,reviewer.cookie,null),200);
            assertThat(review).isEqualTo(first);
            assertThat(review.get("state").asString()).isEqualTo("Pending");
            assertThat(review.get("feeMinor").asInt()).isEqualTo(251);
            assertThat(review.get("totalMinor").asInt()).isEqualTo(2756);
            assertThat(review.get("currency").asString()).isEqualTo("USD");
            assertThat(review.get("submission").get("proposal").get("spec").get("title").asString()).isEqualTo("Implement a useful adapter");
            assertThat(review.toString()).contains("Example SDK").doesNotContain("sponsor","grant_id","binding","token","verified","owner","userId","organization");
            assertThatThrownBy(()->recordState(pid,"alter")).isInstanceOf(DataAccessException.class);
            var ready=tagged(reviewer,path);
            var decisionKey=UUID.randomUUID();
            check(post(ready,path,verdict("Granted").replace("\"edition\":1","\"edition\":2")),412);
            var result=check(post(ready,path,verdict("Granted"),decisionKey),200);
            assertThat(result.toString()).doesNotContain("submission");
            assertThat(check(post(ready,path,verdict("Granted"),decisionKey),200)).isEqualTo(result);
            check(post(ready,path,verdict("Denied"),decisionKey),409);
            check(post(ready,path,verdict("Denied")),412);
            var granted=check(send(path,b.cookie,null),200);
            assertThat(granted.get("currentGrant").asBoolean()).isTrue();
            assertThat(granted.get("submission").get("specificationId")).isEqualTo(first.get("submission").get("specificationId"));
            assertThat(recordState(pid,"read")).isEqualTo("approved:1:2:1");
            check(post(b,PROPOSE,proposal(project.issue)),409);
            check(post(tagged(reviewer,path),path,verdict("Revoked")),200);
            assertThat(recordState(pid,"read")).isEqualTo("blocked:2:3:2");
            assertThat(recordState(pid,"attribution")).isEqualTo("2");
            refused(()->recordState(pid,"tamper"));
            assertThat(check(send(path,b.cookie,null),200).get("currentGrant").asBoolean()).isFalse();
            var next=submit(b,project);
            var replacement=check(send(PROPOSE+"/"+next+"/consent",b.cookie,null),200);
            assertThat(replacement.get("state").asString()).isEqualTo("Pending");
            assertThat(replacement.get("submission").get("specificationId")).isNotEqualTo(first.get("submission").get("specificationId"));
            String fresh=PROPOSE+"/"+next+"/consent";
            check(post(ready,fresh,verdict("Granted")),412);
            check(post(tagged(reviewer,fresh),fresh,verdict("Granted")),200);
            assertThat(recordState(next,"read")).isEqualTo("approved:1:2:1");
            assertThat(sql.queryForObject("SELECT test_check_storage(?)",Boolean.class,"synthetic-governance-marker")).isTrue();
        }

        @Test void competingSubmissions() throws Exception {
            var p=project(6102);
            var a=funder(6203);
            var b=funder(6204);
            String data=proposal(p.issue);
            var pair=race(()->post(a,PROPOSE,data),()->post(a,PROPOSE,data));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,409);
            var key=UUID.randomUUID();
            var first=check(post(b,PROPOSE,data,key),200);
            var pid=first.get("id").asString();
            assertThat(check(post(b,PROPOSE,data,key),200)).isEqualTo(first);
            check(post(b,PROPOSE,data.replace("2505","2506"),key),409);
            var path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            var decisions=race(()->post(ready,path,verdict("Denied")),()->post(ready,path,verdict("Denied")));
            assertThat(decisions.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
            assertThat(recordState(pid,"read")).isEqualTo("denied:1:2:1");
            check(post(tagged(reviewer,path),path,verdict("Granted")),410);
            assertThat(submit(b,p)).isNotEqualTo(pid);
            assertThat(check(send(OWN+"?filter=status%3Ddenied",b.cookie,null),200).get("items").size()).isOne();
            var page=check(send(OWN+"?limit=1",b.cookie,null),200);
            var next=check(send(OWN+"?limit=1&cursor="+page.get("nextCursor").asString(),b.cookie,null),200);
            assertThat(next.get("items")).isNotEqualTo(page.get("items"));
        }

        @Test void approvalRequiresPersonalGrant() throws Exception {
            var p=project(6103);
            var b=funder(6205);
            var pid=submit(b,p);
            var path=PROPOSE+"/"+pid+"/consent";
            var outsider=role(active("6206","outside-reviewer"),"Maintainer");
            check(send(path,outsider.cookie,null),403);
            check(post(outsider,path,verdict("Granted")),403);
            var sponsor=role(p.owner.browser,"Funder");
            var own=submit(sponsor,p);
            var reviewer=role(sponsor,"Maintainer");
            check(post(reviewer,PROPOSE+"/"+own+"/consent",verdict("Granted")),403);
            var ready=tagged(reviewer,path);
            recordState(pid,"revoke");
            check(send(path,reviewer.cookie,null),404);
            check(post(ready,path,verdict("Granted")),404);
            assertThat(recordState(pid,"read")).isEqualTo("submitted:0:1:0");
        }

        @Test void governanceAtomicity() throws Exception {
            var p=project(6104);
            var b=funder(6207);
            var data=proposal(p.issue);
            var key=UUID.randomUUID();
            String counts="SELECT concat_ws(':',(SELECT count(id) FROM command_receipt),"
                    +"(SELECT count(id) FROM audit_event),(SELECT count(id) FROM outbox))";
            var baseline=sql.queryForObject(counts,String.class);
            for (String stage:List.of("proposal.changed.v1","command_receipt","audit.recorded.v1")) {
                var before=sql.queryForObject("SELECT test_governance_snapshot()",String.class);
                sql.update("INSERT INTO test_fault VALUES (?)",stage);
                try { check(post(b,PROPOSE,data,key),503); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(sql.queryForObject("SELECT test_governance_snapshot()",String.class)).isEqualTo(before);
                assertThat(sql.queryForObject(counts,String.class)).isEqualTo(baseline);
            }
            var receipt=check(post(b,PROPOSE,data,key),200);
            String pid=receipt.get("id").asString(), path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            sql.update("INSERT INTO test_fault VALUES ('maintainer_consent.changed.v1')");
            try { check(post(ready,path,verdict("Granted")),503); }
            finally { sql.update("DELETE FROM test_fault"); }
            assertThat(recordState(pid,"read")).isEqualTo("submitted:0:1:0");
            context.close();
            start();
            assertThat(check(post(b,PROPOSE,data,key),200)).isEqualTo(receipt);
            check(post(ready,path,verdict("Granted")),200);
        }

        @Test void transferBlocksReview() throws Exception {
            var p=project(6105);
            var b=funder(6208);
            var key=UUID.randomUUID();
            String pid=check(post(b,PROPOSE,proposal(p.issue),key),200).get("id").asString();
            String path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(login("6105"),"Maintainer");
            var ready=tagged(reviewer,path);
            github.mode="transfer";
            try { check(post(p.owner.browser,INSTALL,p.setup,p.key),403); }
            finally { github.mode="ok"; }
            check(send(path,b.cookie,null),404);
            check(post(ready,path,verdict("Granted")),404);
            check(post(b,PROPOSE,proposal(p.issue),key),404);
            assertThat(check(send(OWN,b.cookie,null),200).get("items").size()).isZero();
        }

        private void refresh(Project p,String mode) throws Exception {
            github.mode=mode;
            try {
                check(hook(UUID.randomUUID().toString(),payload(p.install)),202);
                github.run((GenericApplicationContext)context);
            } finally { github.mode="ok"; }
        }

        @Test void equivalentEvidence() throws Exception {
            var p=project(6120);
            var b=funder(6220);
            String pid=submit(b,p), path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(login("6120"),"Maintainer");
            var ready=tagged(reviewer,path);
            var period=recordState(pid,"period");
            assertThat(recordState(pid,"expire")).isEqualTo(period);
            check(send(path,reviewer.cookie,null),404);
            check(post(ready,path,verdict("Granted")),404);
            refresh(p,"ok");
            check(post(ready,path,verdict("Granted")),412);
            check(post(tagged(reviewer,path),path,verdict("Granted")),200);
            var history=recordState(pid,"history");
            assertThatThrownBy(()->recordState(pid,"rollback")).isInstanceOf(DataAccessException.class);
            assertThat(recordState(pid,"period")).isEqualTo(period);
            recordState(pid,"close");
            check(send(path,b.cookie,null),404);
            recordState(pid,"open");
            for (var mode:List.of("ok","rename")) {
                refresh(p,mode);
                assertThat(check(send(path,b.cookie,null),200).get("currentGrant").asBoolean()).isTrue();
                assertThat(recordState(pid,"period")).isEqualTo(period);
                assertThat(recordState(pid,"history")).isEqualTo(history);
            }
            github.mode="outage";
            try { assertThat(post(p.owner.browser,INSTALL,p.setup,p.key).statusCode()).isIn(502,503); }
            finally { github.mode="ok"; }
            check(send(path,reviewer.cookie,null),404);
            assertThat(check(send(OWN,b.cookie,null),200).get("items").size()).isZero();
            assertThat(recordState(pid,"period")).isEqualTo(period);
            refresh(p,"ok");
            assertThat(check(send(path,b.cookie,null),200).get("currentGrant").asBoolean()).isTrue();
            recordState(pid,"expire");
            check(send(path,b.cookie,null),404);
            refresh(p,"ok");
            assertThat(check(send(path,b.cookie,null),200).get("currentGrant").asBoolean()).isTrue();
            assertThat(recordState(pid,"expire")).isEqualTo(period);
            context.close();
            start();
            assertThat(recordState(pid,"period")).isEqualTo(period);
            assertThat(recordState(pid,"history")).isEqualTo(history);
            check(send(path,b.cookie,null),404);
        }

        @Test void interruptedEvidence() throws Exception {
            var b=funder(6221);
            int subject=6121;
            for (String mode:List.of("denied","transfer","private","missing","archive")) {
                var p=project(subject);
                String pid=submit(b,p), path=PROPOSE+"/"+pid+"/consent";
                var reviewer=role(login(""+subject++),"Maintainer");
                check(post(tagged(reviewer,path),path,verdict("Granted")),200);
                var history=recordState(pid,"history");
                var period=recordState(pid,"period");
                withEarlierDeliveriesLocked(()->refresh(p,mode));
                check(send(path,b.cookie,null),404);
                var interrupted=recordState(pid,"period");
                assertThat(interrupted).isNotEqualTo(period);
                assertThat(recordState(pid,"read")).isEqualTo("approved:1:2:1");
                var setup=registration(p.owner,p.org,p.install);
                check(post(p.owner.browser,INSTALL,setup,UUID.randomUUID()),200);
                assertThat(recordState(pid,"period")).isNotIn(period,interrupted);
                var review=check(send(path,b.cookie,null),200);
                assertThat(review.get("currentGrant").asBoolean()).isFalse();
                assertThat(review.get("state").asString()).isEqualTo("Granted");
                check(post(b,PROPOSE,proposal(p.issue)),409);
                check(post(tagged(reviewer,path),path,verdict("Granted")),410);
                check(post(tagged(reviewer,path),path,verdict("Revoked")),200);
                String next=PROPOSE+"/"+submit(b,p)+"/consent";
                assertThat(check(send(next,b.cookie,null),200).get("state").asString()).isEqualTo("Pending");
                check(post(tagged(reviewer,next),next,verdict("Granted")),200);
                assertThat(recordState(pid,"history")).isEqualTo(history);
            }
        }

        @Test void decisionDuringRefresh() throws Exception {
            concurrentDecision(6126,"ok");
            concurrentDecision(6127,"private");
        }

        private void concurrentDecision(int subject,String mode) throws Exception {
            var p=project(subject);
            var b=funder(subject+100);
            String pid=submit(b,p), path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            var period=recordState(pid,"period");
            var entered=new CountDownLatch(1);
            var resume=new CountDownLatch(1);
            github.beforeCommit=()->{
                entered.countDown();
                try { if (!resume.await(8,TimeUnit.SECONDS)) throw new AssertionError(); }
                catch (InterruptedException e) { throw new AssertionError(e); }
            };
            check(hook(UUID.randomUUID().toString(),payload(p.install)),202);
            try (var pool=Executors.newSingleThreadExecutor()) {
                var worker=pool.submit(()->github.run((GenericApplicationContext)context));
                try {
                    assertThat(entered.await(6,TimeUnit.SECONDS)).isTrue();
                    check(post(ready,path,verdict("Granted")),200);
                    github.beforeCommit=()->{};
                    refresh(p,mode);
                } finally { resume.countDown(); }
                assertThatThrownBy(()->worker.get(10,TimeUnit.SECONDS)).hasCauseInstanceOf(DataAccessException.class);
            } finally { github.beforeCommit=()->{}; }
            if (mode.equals("private")) {
                assertThat(recordState(pid,"period")).isNotEqualTo(period);
                check(send(path,b.cookie,null),404);
                assertThat(recordState(pid,"read")).isEqualTo("approved:1:2:1");
                return;
            }
            assertThat(recordState(pid,"period")).isEqualTo(period);
            assertThat(check(send(path,b.cookie,null),200).get("currentGrant").asBoolean()).isTrue();
        }

        @Test void governanceProviderLifecycle() throws Exception {
            var b=funder(6210);
            int subject=6110;
            for (String mode:List.of("archive","private")) {
                var p=project(subject++);
                String pid=submit(b,p), path=PROPOSE+"/"+pid+"/consent";
                var reviewer=role(p.owner.browser,"Maintainer");
                var initial=check(send(path,reviewer.cookie,null),200);
                try {
                    github.mode="rename";
                    check(hook(UUID.randomUUID().toString(),payload(p.install)),202);
                    github.run((GenericApplicationContext)context);
                    var renamed=check(send(path,reviewer.cookie,null),200);
                    assertThat(renamed.get("repositoryId")).isEqualTo(initial.get("repositoryId"));
                    assertThat(renamed.get("submission")).isEqualTo(initial.get("submission"));
                    var ready=tagged(reviewer,path);
                    github.mode=mode;
                    check(hook(UUID.randomUUID().toString(),payload(p.install)),202);
                    github.run((GenericApplicationContext)context);
                    check(send(path,reviewer.cookie,null),404);
                    check(post(ready,path,verdict("Granted")),404);
                    check(post(b,PROPOSE,proposal(p.issue)),404);
                    assertThat(recordState(pid,"read")).isEqualTo("submitted:0:1:0");
                } finally { github.mode="ok"; }
            }
        }

        @Test void proposalIsolation() throws Exception {
            var p=project(6112);
            var funder=funder(6211);
            var data=proposal(p.issue);
            var outsider=active("6212","study-only");
            check(post(outsider,PROPOSE,data),403);
            var learner=authenticated(post(outsider,"/session/role","{\"role\":\"Learner\"}"));
            check(post(learner,PROPOSE,data),403);
            var gateway=new GatewayFixture(sql,http,base,mapper);
            var staff=gateway.login(gateway.active("Moderator"));
            check(send(OWN,staff.cookies(),null),401);
            check(send(PROPOSE,staff.cookies(),data,"Origin",ORIGIN,"X-CSRF-Token",staff.csrf(),
                    "Idempotency-Key",UUID.randomUUID().toString()),403);
            for (String extra:List.of("organizationId","sponsorId","repositoryId","category","currency"))
                check(post(funder,PROPOSE,data.replace("\"issueId\"","\""+extra+"\":\"practice\",\"issueId\"")),400);
            check(post(funder,PROPOSE,data.replace(p.issue,UUID.randomUUID().toString())),404);
            check(post(funder,PROPOSE,data.replace("2505","2505.5")),400);
            check(post(funder,PROPOSE,data.replace("2505","2505,\"feeMinor\":0")),400);
            var education=educationSnapshot();
            var pid=submit(funder,p);
            var path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            check(post(ready,path,verdict("Denied").replace("Documented decision"," ")),400);
            check(post(ready,path,verdict("Granted")),200);
            assertThat(educationSnapshot()).isEqualTo(education);
            var revoke=tagged(reviewer,path);
            recordState(pid,"close");
            check(post(revoke,path,verdict("Revoked")),404);
            assertThat(recordState(pid,"read")).isEqualTo("approved:1:2:1");
            check(post(funder,"/session/end",CONFIRM),200);
            check(post(funder,PROPOSE,data),403);
            for (String table:List.of("draft","proposal","specification","maintainer_consent"))
                refused(()->sql.execute("SELECT * FROM "+table));
        }

        @Test void independentDraftsAndOrganizationRestriction() throws Exception {
            var p=project(6113);
            var a=funder(6213);
            var b=funder(6214);
            String data="{\"issueId\":\""+p.issue+"\",\"step\":1,\"fields\":{}}";
            var one=check(post(tagged(a,DRAFTS),DRAFTS,data),200);
            var two=check(post(tagged(b,DRAFTS),DRAFTS,data),200);
            assertThat(one.get("id")).isNotEqualTo(two.get("id"));
            var pid=submit(a,p);
            var path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            manage("verification",p.org,null,"verified",1);
            manage("verification",p.org,null,"restricted",2);
            check(post(ready,path,verdict("Granted")),404);
            check(send(path,a.cookie,null),404);
            assertThat(check(send(DRAFTS,b.cookie,null),200).get("items").size()).isZero();
        }

        @Test void historicalDecisionDoesNotConferAccess() throws Exception {
            var p=project(6114);
            var b=funder(6215);
            String pid=submit(b,p), path=PROPOSE+"/"+pid+"/consent";
            var reviewer=role(p.owner.browser,"Maintainer");
            var ready=tagged(reviewer,path);
            var key=UUID.randomUUID();
            check(post(ready,path,verdict("Granted"),key),200);
            control(p.owner.uid,"company-off");
            check(send(path,b.cookie,null),404);
            check(post(ready,path,verdict("Granted"),key),404);
            assertThat(recordState(pid,"read")).isEqualTo("approved:1:2:1");
        }

        @Test void setupBindingAndExpiry() throws Exception {
            var owner=company("6010");
            var org=create(owner.sid,"audit-binding",UUID.randomUUID());
            String body=registration(owner,org,7010);
            var other=login("6010");
            assertThat(context.getBean(Identity.class).resolve(other.cookie.split("=")[1],false).orElseThrow()
                    .sessionId()).isNotEqualTo(owner.sid);
            check(post(other,INSTALL,body),403);
            var current=context.getBean(Identity.class).resolve(other.cookie.split("=")[1],false).orElseThrow();
            var next=new Member(other,current.session().accountId(),current.sessionId());
            String fresh=registration(next,org,7010);
            check(post(other,INSTALL,body),403);
            github.beforeCommit=()->control(owner.uid,"expire-installation");
            try { check(post(other,INSTALL,fresh),403); }
            finally { github.beforeCommit=()->{}; }
            check(post(other,INSTALL,fresh),403);
            String usable=registration(next,org,7010);
            UUID key=UUID.randomUUID();
            check(post(other,INSTALL,usable,key),200);
            control(owner.uid,"expire-company");
            assertThat(post(other,INSTALL,usable,key).statusCode()).isIn(401,403);
            for (String table:List.of("repository","issue","installation","repository_grant","webhook_receipt"))
                for (String statement:List.of("SELECT * FROM "+table,"INSERT INTO "+table+" DEFAULT VALUES",
                        "UPDATE "+table+" SET version=1 WHERE false","DELETE FROM "+table+" WHERE false"))
                    forbidden(statement);
        }

        @Test void nonceSequenceAcrossConnectionsAndRestart() throws Exception {
            String capability=System.getenv("MB_IDENTITY_PROOF");
            Callable<Long> next=()->sql.queryForObject("SELECT github_sequence(?)",Long.class,capability);
            var seen=new HashSet<Long>();
            try (var pool=Executors.newFixedThreadPool(2)) {
                for (var result:pool.invokeAll(Collections.nCopies(32,next))) assertThat(seen.add(result.get())).isTrue();
            }
            context.close();
            start();
            assertThat(next.call()).isGreaterThan(Collections.max(seen));
        }

        @Test void competingTenantClaims() throws Exception {
            var first=company("6011");
            var second=company("6012");
            var a=create(first.sid,"audit-first",UUID.randomUUID());
            var b=create(second.sid,"audit-second",UUID.randomUUID());
            refused(()->sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,first.sid,b,7011L));
            var gate=new CyclicBarrier(2);
            try (var pool=Executors.newFixedThreadPool(2)) {
                var tasks=List.of(first,second).stream().map(actor->pool.submit(()->{
                    gate.await(5,TimeUnit.SECONDS);
                    try {
                        return sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,
                                actor.sid,actor==first?a:b,7011L)!=null;
                    } catch (DataAccessException denied) { return false; }
                })).toList();
                assertThat(List.of(tasks.get(0).get(8,TimeUnit.SECONDS),tasks.get(1).get(8,TimeUnit.SECONDS)))
                        .containsExactlyInAnyOrder(true,false);
            }
        }

        @Test void repositoryPractice() throws Exception {
            catalogue();
            var owner=company("6058");
            var tenant=create(owner.sid,"study-linked",UUID.randomUUID());
            var body=registration(owner,tenant,7058);
            var key=UUID.randomUUID();
            check(post(owner.browser,INSTALL,body,key),200);
            assertThatThrownBy(()->sql.queryForObject("SELECT test_content('mismatch')",UUID.class))
                    .isInstanceOf(DataAccessException.class);
            String id=sql.queryForObject("SELECT test_content('linked')",UUID.class).toString();
            assertThat(catalogue()).containsEntry("linked",id);
            check(send(MARKET+"/practice-"+id,null,null),200);
            var b=learner("9613");
            study(b,PROGRESS,command(id,"start"));
            var ready=revision(b);
            var attempt=UUID.randomUUID();
            check(post(ready,PRACTICE,practice(id,"a"),attempt),200);
            github.mode="transfer";
            try { check(post(owner.browser,INSTALL,body,key),403); }
            finally { github.mode="ok"; }
            assertThat(catalogue()).containsKey("challenge-1").doesNotContainKey("linked");
            check(send(MARKET+"/practice-"+id,null,null),404);
            check(post(ready,PRACTICE,practice(id,"a"),attempt),404);
            assertThat(check(send(PROGRESS,b.cookie,null),200).path("items").size()).isZero();
            assertThat(IdentityIT.this.evidence(b,id)).isEqualTo("1:1:0:1:2");
        }

        @Test void installationAuthorityAndRollback() throws Exception {
            var owner=company("6001");
            var outsider=company("6050");
            var tenant=create(owner.sid,"sync-one",UUID.randomUUID());
            var body=registration(owner,tenant,7001);
            var key=UUID.randomUUID();
            check(post(outsider.browser,INSTALL,body,key),403);
            check(post(owner.browser,INSTALL,body.replace("7001","7002"),key),403);
            check(post(owner.browser,INSTALL,body.replace("7001","https://example.invalid"),key),400);
            github.mode="denied";
            check(post(owner.browser,INSTALL,body,key),403);
            github.mode="ok";
            for (String fault:List.of("installation.register","issue.synced.v1","repository.changed.v1","command_receipt")) {
                sql.update("INSERT INTO test_fault VALUES (?)",fault);
                try { check(post(owner.browser,INSTALL,body,key),503); }
                finally { sql.update("DELETE FROM test_fault"); }
                assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO));
            }
            var first=check(post(owner.browser,INSTALL,body,key),200);
            assertThat(check(post(owner.browser,INSTALL,body,key),200)).isEqualTo(first);
            check(post(owner.browser,INSTALL,body),409);
            assertThat(listing()).contains(String.valueOf(AppFixture.REPO));
            context.close();
            start();
            assertThat(check(post(owner.browser,INSTALL,body,key),200)).isEqualTo(first);
            github.mode="transfer";
            check(post(owner.browser,INSTALL,body,key),403);
            assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO));
            github.mode="ok";
            assertThat(sql.queryForObject("SELECT test_old_replay(?,?,?)",Boolean.class,owner.sid,7001L,
                    mapper.readTree(body).path("state").asString())).isTrue();
            check(post(owner.browser,INSTALL,body,key),403);
            var foreign=create(outsider.sid,"transfer-claim",UUID.randomUUID());
            refused(()->sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,outsider.sid,foreign,7001L));
            forbidden("SELECT * FROM repository_grant");
            forbidden("SELECT issue_installation(NULL,NULL,88,7001)");
            forbidden("SELECT github_sequence('invalid')");
        }

        @Test void durableDeliveryAndReconciliation(CapturedOutput log) throws Exception {
            var owner=company("6002");
            var tenant=create(owner.sid,"sync-two",UUID.randomUUID());
            check(post(owner.browser,INSTALL,registration(owner,tenant,7002)),200);
            String delivery=UUID.randomUUID().toString(),data=payload(7002);
            check(hook(delivery,data.replace("7002","7999")),403);
            check(hook(delivery,data.replace("88","89")),403);
            check(hook(delivery,data.replace("edited","unknown")),400);
            check(send("/hooks/github",null,data,"X-Hub-Signature-256",github.sign(data),
                    "X-Hub-Signature-256",github.sign(data),"X-GitHub-Event","repository","X-GitHub-Delivery",delivery),400);
            check(send("/hooks/github",null,data),401);
            check(send("/hooks/github",null,data,"X-Hub-Signature-256",github.sign(data+" "),
                    "X-GitHub-Event","repository","X-GitHub-Delivery",delivery),401);
            sql.update("INSERT INTO test_fault VALUES ('webhook_receipt')");
            try { check(hook(delivery,data),503); } finally { sql.update("DELETE FROM test_fault"); }
            assertThat(evidence(delivery)).isNull();
            var pair=race(()->hook(delivery,data),()->hook(delivery,data));
            assertThat(check(pair.getFirst(),202)).isEqualTo(check(pair.getLast(),202));
            String accepted=evidence(delivery);
            context.close();
            start();
            assertThat(evidence(delivery)).isEqualTo(accepted);
            assertThat(accepted).startsWith("ready:44:false:");
            check(hook(delivery,data.replace("edited","renamed")),409);
            assertThat(evidence(delivery)).isEqualTo(accepted.replace("false","true"));
            github.mode="rename";
            github.run((GenericApplicationContext)context);
            assertThat(evidence(delivery)).isEqualTo(accepted.replace("ready:44:false","done:0:true"));
            assertThat(listing()).contains("org/renamed");
            check(hook(delivery,data),202);
            assertThat(evidence(delivery)).startsWith("done:0:true:");
            for (String secret:Stream.concat(github.sensitive().stream(),Stream.of(data)).toList()) {
                assertThat(log.getAll().contains(secret)).isFalse();
                assertThat(pair.getFirst().body().contains(secret)).isFalse();
                assertThat(sql.queryForObject("SELECT test_check_storage(?)",Boolean.class,secret)).isTrue();
            }
            context.close();
            start();
            assertThat(evidence(delivery)).startsWith("done:0:true:");
            String alias=UUID.randomUUID().toString();
            String beforeAlias=listing();
            check(hook(alias,data),202);
            github.run((GenericApplicationContext)context);
            assertThat(listing()).isEqualTo(beforeAlias);
            assertThat(evidence(alias)).startsWith("done:0:false:");
            github.mode="private";
            check(hook(UUID.randomUUID().toString(),data),202);
            github.run((GenericApplicationContext)context);
            assertThat(listing()).doesNotContain("org/renamed");
            github.mode="ok";
        }

        @Test void staleSynchronizationCannotReviveGrant() throws Exception {
            withEarlierDeliveriesLocked(this::checkStaleSynchronization);
        }

        @FunctionalInterface
        private interface MirrorScenario { void run() throws Exception; }

        private void withEarlierDeliveriesLocked(MirrorScenario scenario) throws Exception {
            // Model a worker holding earlier deliveries. Never change their receipts.
            try (var conn=sql.getDataSource().getConnection()) {
                conn.setAutoCommit(false);
                try (var stmt=conn.createStatement();
                     var retries=stmt.executeQuery("SELECT test_isolate_mirror_retries()")) {
                    assertThat(retries.next()).isTrue();
                    System.out.println("Earlier due synthetic GitHub deliveries: "+retries.getLong(1));
                    scenario.run();
                } finally { conn.rollback(); }
            }
        }

        private void checkStaleSynchronization() throws Exception {
            var owner=company("6006");
            var tenant=create(owner.sid,"sync-six",UUID.randomUUID());
            String body=registration(owner,tenant,7006);
            UUID key=UUID.randomUUID();
            check(post(owner.browser,INSTALL,body,key),200);
            String first=UUID.randomUUID().toString(),second=UUID.randomUUID().toString();
            check(hook(first,payload(7006)),202);
            var entered=new CountDownLatch(1);
            var resume=new CountDownLatch(1);
            github.beforeCommit=()->{
                entered.countDown();
                try { if (!resume.await(8,TimeUnit.SECONDS)) throw new AssertionError("Missing concurrent update"); }
                catch (InterruptedException e) { throw new AssertionError(); }
            };
            try (var executor=Executors.newSingleThreadExecutor()) {
                var pending=executor.submit(()->github.run((GenericApplicationContext)context));
                try {
                    assertThat(entered.await(6,TimeUnit.SECONDS)).isTrue();
                    github.mode="transfer";
                    check(hook(second,payload(7006)),202);
                    github.run((GenericApplicationContext)context);
                    assertThat(evidence(second)).startsWith("done:0:");
                } finally { resume.countDown(); }
                assertThatThrownBy(()->pending.get(10,TimeUnit.SECONDS)).hasCauseInstanceOf(DataAccessException.class);
                assertThat(evidence(first)).startsWith("ready:44:");
            } finally { github.beforeCommit=()->{}; github.mode="ok"; }
            assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO+5));
            check(post(owner.browser,INSTALL,body,key),403);
        }

        @Test void crossTenantCollisionAndConflictingIntent() throws Exception {
            var owner=company("6007");
            var tenant=create(owner.sid,"sync-seven",UUID.randomUUID());
            var other=company("6008");
            var another=create(other.sid,"sync-eight",UUID.randomUUID());
            String body=registration(owner,tenant,7007);
            UUID key=UUID.randomUUID();
            check(post(owner.browser,INSTALL,body,key),200);
            refused(()->sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,other.sid,another,7007L));
            github.mode="missing";
            check(post(owner.browser,INSTALL,body,key),403);
            refused(()->sql.queryForObject("SELECT test_challenge(?,?,?)",String.class,other.sid,another,7007L));
            String fresh=registration(owner,tenant,7007);
            check(post(owner.browser,INSTALL,fresh,key),409);
            check(post(owner.browser,INSTALL,fresh),200);
            manage("verification",tenant,null,"verified",1);
            manage("verification",tenant,null,"restricted",2);
            assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO+6));
            check(post(owner.browser,INSTALL,fresh),403);
        }

        @Test void registrationContentionAndAuthorityLoss() throws Exception {
            var owner=company("6003");
            var tenant=create(owner.sid,"sync-three",UUID.randomUUID());
            var data=registration(owner,tenant,7003);
            var pair=race(()->post(owner.browser,INSTALL,data),()->post(owner.browser,INSTALL,data));
            assertThat(pair.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,409);
            control(owner.uid,"company-off");
            assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO+2));
            assertThat(post(owner.browser,INSTALL,data).statusCode()).isIn(401,403);
        }

        @Test void authorityChangesDuringFetch() throws Exception {
            for (int i=4;i<=5;i++) {
                var owner=company("600"+i);
                var tenant=create(owner.sid,"sync-race-"+i,UUID.randomUUID());
                var data=registration(owner,tenant,7000+i);
                boolean restrict=i==4;
                github.beforeCommit=()->{
                    if (restrict) {
                        manage("verification",tenant,null,"verified",1);
                        manage("verification",tenant,null,"restricted",2);
                    } else control(owner.uid,"company-off");
                };
                try { assertThat(post(owner.browser,INSTALL,data).statusCode()).isIn(401,403); }
                finally { github.beforeCommit=()->{}; }
                assertThat(listing()).doesNotContain(String.valueOf(AppFixture.REPO+i-1));
            }
        }

        @Test void competingWritesAndRestart() throws Exception {
            var a=company("4701");
            var b=company("4702");
            var org=create(a.sid,"concurrent",UUID.randomUUID());
            var seat=manage("enroll",org,b.uid,"viewer",0);
            var src=source(a);
            var key=UUID.randomUUID();
            var pair=race(() -> post(src,edit(org),BODY,key),() -> post(src,edit(org),BODY,key));
            pair.forEach(r -> check(r,200));
            assertThat(sql.queryForObject("SELECT count(*) FROM audit_event WHERE org_id=? AND action='company.edit'",
                    Integer.class,org)).isOne();
            var current=source(a);
            var writes=race(() -> post(current,edit(org),BODY),() -> post(current,edit(org),BODY.replace("North","South")));
            assertThat(writes.stream().map(HttpResponse::statusCode)).containsExactlyInAnyOrder(200,412);
            manage("remove",org,seat,null,1);
            var before=snapshot();
            var pool=context.getBean(com.zaxxer.hikari.HikariDataSource.class);
            context.close();
            assertThat(pool.isClosed()).isTrue();
            start();
            assertThat(snapshot()).isEqualTo(before);
            check(post(src,edit(org),BODY,key),200);
            assertThat(snapshot()).isEqualTo(before);
            assertThat(seats(b,"").size()).isZero();
            assertThat(seats(a,"").get(0).path("role").asString()).isEqualTo("owner");
        }
    }

    @Test void runtimeCannotBypassIdentityGuards() {
        for (String table:List.of("account","browser_session","user_role","oauth_flow","external_identity")) {
            for (String operation:List.of("SELECT * FROM "+table,"DELETE FROM "+table+" WHERE false",
                    "INSERT INTO "+table+" DEFAULT VALUES","UPDATE "+table+" SET version=2 WHERE false"))
                assertThatThrownBy(() -> sql.execute(operation)).isInstanceOf(DataAccessException.class);
        }
        assertThatThrownBy(() -> sql.execute("SELECT * FROM participant('invalid','invalid',90)"))
                .isInstanceOf(DataAccessException.class);
        assertThatThrownBy(() -> sql.execute("""
                INSERT INTO audit_event(id,user_id,actor_kind,action,resource_key,correlation,outcome,metadata)
                VALUES(gen_random_uuid(),gen_random_uuid(),'USER','test','account:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}')
                """)).isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    }
}
