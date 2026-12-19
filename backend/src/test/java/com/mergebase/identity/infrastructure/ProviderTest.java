package com.mergebase.identity.infrastructure;

import com.mergebase.identity.application.Identity;
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import static org.assertj.core.api.Assertions.*;

class ProviderTest {
    private MockEnvironment environment() {
        return new MockEnvironment().withProperty("mergebase.origin","https://localhost:3000");
    }

    @Test void optInOnlyAndPinnedProvider() {
        assertThat(new IdentityConfig(environment()).enabled).isFalse();
        var enabled=environment().withProperty("MB_GITHUB_ENABLED","true")
                .withProperty("MB_GITHUB_CLIENT_ID","fixture")
                .withProperty("MB_GITHUB_CLIENT_SECRET",UUID.randomUUID().toString())
                .withProperty("MB_GITHUB_REDIRECT","https://localhost:3000/api/v1/oauth/callback");
        assertThatThrownBy(() -> new IdentityConfig(enabled)).isInstanceOf(IllegalStateException.class);
        enabled.withProperty("MB_IDENTITY_PROOF",UUID.randomUUID().toString().repeat(2))
                .withProperty("mergebase.origin","http://localhost:3000")
                .withProperty("MB_GITHUB_REDIRECT","http://localhost:3000/api/v1/oauth/callback");
        assertThatThrownBy(() -> new IdentityConfig(enabled)).isInstanceOf(IllegalStateException.class);
        var prod=environment();
        prod.setActiveProfiles("production");
        for (var invalid:List.of(prod,environment().withProperty("mergebase.origin","https://localhost:99999"),
                environment().withProperty("MB_GITHUB_AUTHORIZE_URL","https://other.invalid/"),
                environment().withProperty("MB_GITHUB_ENABLED","true"),
                environment().withProperty("MB_GITHUB_SCOPE","repo"),
                environment().withProperty("MB_GITHUB_USER_URL","http://localhost"),
                environment().withProperty("MB_GITHUB_TOKEN_URL","https://github.com.invalid"),
                environment().withProperty("MB_GITHUB_TIMEOUT_MS","0"),
                environment().withProperty("MB_SESSION_MAX_SECONDS","10"))) {
            assertThatThrownBy(() -> new IdentityConfig(invalid)).isInstanceOf(IllegalStateException.class)
                    .hasMessage("Invalid identity configuration");
        }
    }

    @Test void protectedVerifierAndBinding() {
        var secrets=new Secrets(new IdentityConfig(environment()));
        String nonce=secrets.nonce();
        assertThat(nonce.matches("[A-Za-z0-9_-]{43}") && !nonce.equals(secrets.nonce())).isTrue();
        byte[] bytes=secrets.seal("login",nonce);
        assertThat(nonce.equals(secrets.open("login",bytes))).isTrue();
        assertThatThrownBy(() -> secrets.open("link",bytes)).isInstanceOf(Identity.Failure.class);
        bytes[20]^=1;
        assertThatThrownBy(() -> secrets.open("login",bytes)).isInstanceOf(Identity.Failure.class);
    }

    @Test void transportRejectsRedirectLimitWrongMediaAndOverflow() throws Exception {
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        server.createContext("/",exchange -> {
            try (exchange) {
                String path=exchange.getRequestURI().getPath();
                exchange.getResponseHeaders().set("Content-Type",path.equals("/html")?"text/html":"application/json");
                exchange.getResponseHeaders().set("Location","/200");
                int status=path.matches("/[0-9]{3}")?Integer.parseInt(path.substring(1)):200;
                byte[] payload=new byte[path.equals("/overflow")?65537:2];
                exchange.sendResponseHeaders(status,payload.length);
                exchange.getResponseBody().write(payload);
            }
        });
        server.start();
        try (var direct=new GitHub.Direct(new IdentityConfig(environment()))) {
            for (String path:List.of("200","302","429","500","html","overflow")) {
                var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/"+path))
                        .timeout(Duration.ofSeconds(3)).build();
                if (path.equals("200")) assertThat(direct.send(request)).hasSize(2);
                else assertThatThrownBy(() -> direct.send(request)).isInstanceOf(Exception.class);
            }
        } finally { server.stop(0); }
    }
}
