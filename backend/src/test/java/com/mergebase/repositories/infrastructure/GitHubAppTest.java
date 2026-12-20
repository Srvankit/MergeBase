package com.mergebase.repositories.infrastructure;

import java.net.http.HttpTimeoutException;
import java.security.*;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import tools.jackson.databind.ObjectMapper;
import com.mergebase.repositories.application.Repositories.Failure;
import static org.assertj.core.api.Assertions.*;
import static java.nio.charset.StandardCharsets.UTF_8;

class GitHubAppTest {
    final AppFixture fixture=new AppFixture();
    final ObjectMapper mapper=new ObjectMapper();
    final String key=fixture.properties().get("MB_GH_PRIVATE_KEY");
    GitHubApp client(GitHubApp.Exchange exchange) {
        return new GitHubApp("123",key,Clock.systemUTC(),exchange,mapper);
    }
    void rejected(Runnable action,int code) {
        assertThatThrownBy(action::run).isInstanceOfSatisfying(Failure.class,e->assertThat(e.status).isEqualTo(code));
    }
    @Test void appAssertionAndInvalidKeys() throws Exception {
        var now=Instant.parse("2026-01-01T01:00:00Z");
        String[] parts=new GitHubApp("123",key,Clock.fixed(now,ZoneOffset.UTC),fixture::response,mapper).jwt().split("[.]");
        var verifier=Signature.getInstance("SHA256withRSA");
        verifier.initVerify(AppFixture.PAIR.getPublic());
        verifier.update((parts[0]+"."+parts[1]).getBytes(UTF_8));
        assertThat(verifier.verify(Base64.getUrlDecoder().decode(parts[2]))).isTrue();
        var claims=mapper.readTree(Base64.getUrlDecoder().decode(parts[1]));
        assertThat(claims.path("iat").asLong()).isEqualTo(now.getEpochSecond()-60);
        assertThat(claims.path("exp").asLong()).isEqualTo(now.getEpochSecond()+480);
        assertThat(claims.path("iss").asString()).isEqualTo("123");
        assertThatThrownBy(()->new GitHubApp("123","invalid",Clock.systemUTC(),fixture::response,mapper))
            .isInstanceOf(IllegalStateException.class).hasNoCause();
    }
    @Test void exactIdentifierAndSchema() {
        for (String value:List.of("9223372036854775808","00","-1"," 7","1.0","2e1","0")) rejected(()->GitHubApp.id(value),400);
        assertThat(GitHubApp.id("9007199254740993")).isEqualTo(AppFixture.REPO);
        for (String bad:List.of("{}","[","{\"id\":1,\"id\":1}","{\"id\":1.0}"))
            rejected(()->client((p,t,b)->AppFixture.reply(200,bad,Map.of())).snapshot(7001,88,6001),502);
    }
    @Test void independentlyChecksAdministrationAndIdentity() {
        var app=client(fixture::response);
        for (String mode:List.of("denied","transfer","missing")) {
            fixture.mode=mode;
            rejected(()->app.snapshot(7001,88,6001),403);
        }
        fixture.mode="ok";
        rejected(()->app.snapshot(7002,88,6001),403);
        rejected(()->app.snapshot(7001,87,6001),403);
        rejected(()->app.snapshot(7001,88,6002),403);
        for (String mode:List.of("archive","private")) {
            fixture.mode=mode;
            assertThat(app.snapshot(7001,88,6001)).isEmpty();
        }
    }
    @Test void expiryAndSingleFlight() throws Exception {
        var time=new AtomicReference<>(Instant.now());
        Clock clock=new Clock() {
            public ZoneId getZone() { return ZoneOffset.UTC; }
            public Clock withZone(ZoneId zone) { return this; }
            public Instant instant() { return time.get(); }
        };
        var app=new GitHubApp("123",key,clock,fixture::response,mapper);
        try (var pool=Executors.newFixedThreadPool(2)) {
            var a=pool.submit(()->app.token(7001));
            var b=pool.submit(()->app.token(7001));
            assertThat(a.get().equals(b.get())).isTrue();
        }
        assertThat(fixture.minted.get()).isOne();
        time.set(time.get().plusSeconds(3501));
        rejected(()->app.token(7001),502);
        assertThat(fixture.minted.get()).isEqualTo(2);
        time.set(Instant.now());
        app.invalidate(7001);
        app.token(7001);
        assertThat(fixture.minted.get()).isEqualTo(3);
    }
    @Test void incompleteInventoryIsNeverAuthoritative() {
        var app=client((path,token,body)->path.startsWith("/installation/")
            ?AppFixture.reply(200,"{\"total_count\":2,\"repositories\":[]}",Map.of())
            :fixture.response(path,token,body));
        rejected(()->app.snapshot(7001,88,6001),502);
        rejected(()->client((p,t,b)->AppFixture.reply(200,"{}",Map.of("Content-Type",List.of("text/html"))))
                .snapshot(7001,88,6001),502);
    }
    @Test void transferDoesNotSuppressIndependentRepository() {
        var app=client((path,token,body)->{
            if (path.startsWith("/installation/")) return AppFixture.reply(200,
                "{\"total_count\":2,\"repositories\":[{\"id\":5,\"private\":false},{\"id\":"+AppFixture.REPO+
                ",\"private\":false}]}",Map.of());
            if (path.equals("/repositories/5")) return AppFixture.reply(200,"{\"id\":5,\"owner\":{\"id\":99}}",Map.of());
            return fixture.response(path,token,body);
        });
        var retained=app.snapshot(7001,88,6001);
        assertThat(retained).hasSize(1);
        assertThat(retained.getFirst().get("id")).isEqualTo(AppFixture.REPO);
    }

    @Test void expiredTokenDuringInventory() {
        var expired=new AtomicBoolean(true);
        var app=client((path,token,body)->{
            if (path.contains("issues?") && expired.getAndSet(false)) return AppFixture.reply(401,"",Map.of());
            return fixture.response(path,token,body);
        });
        rejected(()->app.snapshot(7001,88,6001),502);
        assertThat(fixture.minted.get()).isOne();
        assertThat(app.snapshot(7001,88,6001)).hasSize(1);
        assertThat(fixture.minted.get()).isEqualTo(2);
    }
    @Test void partialInventoryAndRateLimits() {
        for (int status:List.of(503,403,429)) {
            var calls=new AtomicInteger();
            var app=client((path,bearer,body)->{
                if (path.startsWith("/installation/")) {
                    if (path.endsWith("=1")) return AppFixture.reply(200,
                        "{\"total_count\":2,\"repositories\":[{\"id\":5,\"private\":false}]}",
                        Map.of("Link",List.of("<https://api.github.com/installation/repositories?page=2>; rel=\"next\"")));
                    calls.incrementAndGet();
                    return AppFixture.reply(status,"",Map.of("X-RateLimit-Remaining",List.of("0")));
                }
                return fixture.response(path,bearer,body);
            });
            rejected(()->app.snapshot(7001,88,6001),status==503?502:429);
            if (status!=503) rejected(()->app.snapshot(7001,88,6001),429);
            assertThat(calls.get()).isEqualTo(status==503?3:1);
        }
    }
    @Test void providerScopeAndTransport() {
        var calls=new AtomicInteger();
        rejected(()->client((path,b,t)->{
            calls.incrementAndGet();
            return AppFixture.reply(302,"",Map.of("Location",List.of("https://other.invalid/")));
        }).snapshot(7001,88,6001),502);
        assertThat(calls.get()).isOne();
        rejected(()->client((p,t,b)->AppFixture.reply(200,"x".repeat(2097153),Map.of())).snapshot(7001,88,6001),502);
        for (String mode:List.of("wrongIssue","encoded","admin","private","transfer","suspended","token")) {
            var app=client((path,token,body)->{
                var r=fixture.response(path,token,body);
                var text=new String(r.bytes(),UTF_8);
                if (mode.equals("wrongIssue") && path.contains("/issues?")) text=text.replace("org/project","other/repo");
                if (mode.equals("encoded")) text=text.replace("org/project","org/%2e%2e");
                if (mode.equals("admin") && path.endsWith("permission")) text=text.replace("6001","6002");
                if (mode.equals("private") && path.equals("/repos/org/project")) text=text.replace("\"private\":false","\"private\":true");
                if (mode.equals("transfer") && path.equals("/repos/org/project")) text=text.replace("88","99");
                if (mode.equals("suspended")) text=text.replace("\"suspended_at\":null","\"suspended_at\":\"2026-01-01T00:00:00Z\"");
                if (mode.equals("token") && path.endsWith("access_tokens")) text=text.replace("read","write");
                return AppFixture.reply(r.status(),text,Map.of());
            });
            rejected(()->app.snapshot(7001,88,6001),Set.of("wrongIssue","encoded").contains(mode)?502:403);
        }
    }
    @Test void boundedFailures() {
        for (int code:List.of(401,403,429,500,302)) {
            var calls=new AtomicInteger();
            var app=client((p,t,b)->{
                calls.incrementAndGet();
                return AppFixture.reply(code,"",code==403?Map.of("Retry-After",List.of("10")):Map.of());
            });
            rejected(()->app.snapshot(7001,88,6001),code==401?403:code==403||code==429?429:502);
            assertThat(calls.get()).isEqualTo(code==500?3:1);
        }
        rejected(()->client((p,t,b)->{ throw new HttpTimeoutException("timeout"); }).snapshot(7001,88,6001),503);
    }
    @Test void hostilePaginationAndDuplicateItems() {
        for (String mode:List.of("foreign","loop","repeat")) {
            var app=client((path,token,body)->{
                if (path.startsWith("/installation/") && (!mode.equals("repeat") || path.endsWith("=1"))) {
                    String host=mode.equals("foreign")?"other.invalid":"api.github.com";
                    return AppFixture.reply(200,"{\"total_count\":1,\"repositories\":[{\"id\":"+AppFixture.REPO+",\"private\":false}]}",
                        Map.of("Link",List.of("<https://"+host+"/installation/repositories?page="+(1+Integer.parseInt(path.substring(path.lastIndexOf('=')+1)))+">; rel=\"next\"")));
                }
                return fixture.response(path,token,body);
            });
            if (mode.equals("repeat")) assertThat(app.snapshot(7001,88,6001)).hasSize(1);
            else rejected(()->app.snapshot(7001,88,6001),502);
        }
    }
    @Test void exactBytesAndConfidentialRouting() throws Exception {
        var env=new MockEnvironment();
        fixture.properties().forEach(env::setProperty);
        var vault=new DeliveryVault(env,mapper);
        String data="{\"action\":\"edited\",\"installation\":{\"id\":7},\"repository\":{\"id\":3,\"owner\":{\"id\":88}}}";
        String sig=fixture.sign(data);
        var hint=vault.verify(sig,"repository",data.getBytes(UTF_8));
        rejected(()->vault.verify(null,"repository",data.getBytes(UTF_8)),401);
        rejected(()->vault.verify(sig,"repository",(data+" ").getBytes(UTF_8)),401);
        rejected(()->vault.verify(sig,"unknown",data.getBytes(UTF_8)),400);
        rejected(()->vault.verify(sig,"repository",new byte[262145]),413);
        String malformed=fixture.sign("{");
        rejected(()->vault.verify(malformed,"repository",new byte[]{123}),400);
        UUID id=UUID.randomUUID();
        byte[] cipher=vault.seal(id,"digest",hint,1);
        assertThat(Arrays.equals(cipher,vault.seal(id,"digest",hint,2))).isFalse();
        env.setProperty("MB_GH_ROUTE_KEYS","1:"+fixture.route+",2:"+AppFixture.random());
        var rotated=new DeliveryVault(env,mapper);
        var decoded=rotated.open(id,"digest",1,cipher,"repository");
        assertThat(decoded.installation()).isEqualTo(hint.installation());
        assertThat(decoded.repository()).isEqualTo(hint.repository());
        rejected(()->rotated.open(id,"digest",1,cipher,"issues"),503);
        rejected(()->rotated.open(id,"digest",2,cipher,"repository"),503);
        rejected(()->rotated.open(id,"digest",3,cipher,"repository"),503);
        rejected(()->rotated.open(id,"digest",1,Arrays.copyOf(cipher,45),"repository"),503);
        rejected(()->rotated.open(UUID.randomUUID(),"digest",1,cipher,"repository"),503);
        rejected(()->rotated.open(id,"other",1,cipher,"repository"),503);
        cipher[17]^=1;
        rejected(()->rotated.open(id,"digest",1,cipher,"repository"),503);
        env.setProperty("MB_GH_ROUTE_KEYS","2:"+fixture.hook);
        assertThatThrownBy(()->new DeliveryVault(env,mapper)).isInstanceOf(IllegalStateException.class);
    }
}
