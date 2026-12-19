package com.mergebase.identity.infrastructure;

import com.mergebase.MergeBaseApplication;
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
    private String base;
    private ObjectMapper mapper;
    private JdbcTemplate sql;

    @BeforeAll void start() {
        var app=new SpringApplication(MergeBaseApplication.class);
        var properties=new HashMap<>(GatewayFixture.properties());
        properties.putAll(Map.of("MB_GITHUB_ENABLED","true","MB_GITHUB_CLIENT_ID","fixture",
                "MB_GITHUB_REDIRECT",ORIGIN+"/api/v1/oauth/callback","MB_GITHUB_CLIENT_SECRET",secret));
        app.setDefaultProperties(properties);
        app.addInitializers(c -> ((GenericApplicationContext)c).registerBean("isolated",GitHub.Transport.class,
                () -> this::provider,definition -> definition.setPrimary(true)));
        context=app.run("--spring.profiles.active=test","--server.port=0","--mergebase.origin="+ORIGIN);
        base="http://127.0.0.1:"+context.getEnvironment().getRequiredProperty("local.server.port")+"/api/v1";
        mapper=context.getBean(ObjectMapper.class);
        sql=context.getBean(JdbcTemplate.class);
    }
    // Each batch gets an independent application budget. Keep real per-source limits intact.
    private int cases;
    @BeforeEach void isolateBudgets() {
        if (++cases%6==0) { context.close(); start(); }
    }

    @AfterAll void close() { http.close(); if(context!=null) context.close(); }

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
