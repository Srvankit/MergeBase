package com.mergebase.identity.infrastructure;

import com.mergebase.identity.application.Identity.Failure;
import java.io.*;
import java.net.URLEncoder;
import java.net.http.*;
import java.util.concurrent.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import org.springframework.stereotype.Component;
import tools.jackson.databind.*;

@Component
final class GitHub {
    interface Transport { byte[] send(HttpRequest request) throws Exception; }

    @Component
    static final class Direct implements Transport, AutoCloseable {
        private final HttpClient client;
        Direct(IdentityConfig config) {
            client=HttpClient.newBuilder().connectTimeout(config.timeout).followRedirects(HttpClient.Redirect.NEVER).build();
        }
        public void close() { client.shutdownNow(); }
        public byte[] send(HttpRequest request) throws Exception {
            var output=new ByteArrayOutputStream();
            var future=client.sendAsync(request, info -> {
                var type=info.headers().firstValue("Content-Type").orElse("").split(";")[0].trim();
                if (info.statusCode()!=200 || !type.equalsIgnoreCase("application/json"))
                    throw new Failure(502);
                return HttpResponse.BodySubscribers.ofByteArrayConsumer(chunk -> chunk.ifPresent(bytes -> {
                    if (output.size()+bytes.length>65536) throw new Failure(502);
                    output.writeBytes(bytes);
                }));
            });
            try {
                return future.thenApply(response -> output.toByteArray()).get(request.timeout().orElseThrow().toMillis(),TimeUnit.MILLISECONDS);
            } finally { future.cancel(true); }
        }
    }

    private final IdentityConfig config;
    private final Transport transport;
    private final ObjectMapper mapper;
    private final Semaphore slots=new Semaphore(4);

    GitHub(IdentityConfig config,Transport transport,ObjectMapper mapper) {
        this.config=config;
        this.transport=transport;
        this.mapper=mapper;
    }

    private static String form(String value) { return URLEncoder.encode(value,UTF_8); }

    String url(String state,String verifier) {
        return config.authorize+"?client_id="+form(config.client)+"&redirect_uri="+form(config.callback)
                +"&scope=&state="+state+"&code_challenge_method=S256&code_challenge="+Secrets.digest(verifier);
    }

    String verify(String code,String verifier) {
        if (!slots.tryAcquire()) throw new Failure(429);
        try {
            String body="client_id="+form(config.client)+"&client_secret="+form(config.secret)
                    +"&redirect_uri="+form(config.callback)+"&code="+form(code)+"&code_verifier="+form(verifier);
            JsonNode grant=read(HttpRequest.newBuilder(config.token)
                    .header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(body)));
            String token=grant.path("access_token").asString("");
            if (grant.has("error") || !grant.path("access_token").isString() || !token.matches("[A-Za-z0-9_.-]{8,512}")
                    || !"bearer".equalsIgnoreCase(grant.path("token_type").asString(""))
                    || !grant.path("scope").isString() || !grant.path("scope").asString().isEmpty()) throw new Failure(502);
            var user=read(HttpRequest.newBuilder(config.user).header("Authorization","Bearer "+token).GET());
            var id=user.path("id");
            if (user.has("error") || user.has("errors") || !id.isIntegralNumber() || !id.canConvertToLong() || id.asLong()<=0
                    || !"User".equals(user.path("type").asString(""))) throw new Failure(502);
            return id.asString();
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new Failure(503);
        } catch (Exception failure) { throw new Failure(502); }
        finally { slots.release(); }
    }

    private JsonNode read(HttpRequest.Builder request) throws Exception {
        byte[] data=transport.send(request.timeout(config.timeout).header("Accept","application/json")
                .header("User-Agent","MergeBase").build());
        if (data.length>65536) throw new Failure(502);
        return mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY).readTree(data);
    }
}
