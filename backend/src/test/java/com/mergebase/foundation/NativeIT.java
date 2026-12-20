package com.mergebase.foundation;

import com.mergebase.MergeBaseApplication;
import com.zaxxer.hikari.HikariDataSource;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.UUID;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

import static org.assertj.core.api.Assertions.*;

@ExtendWith(OutputCaptureExtension.class)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class NativeIT {
    private final HttpClient client = HttpClient.newHttpClient();
    private ConfigurableApplicationContext context;
    private HikariDataSource pool;
    private String url;

    @BeforeAll
    void start() {
        assertThat(System.getenv("SPRING_PROFILES_ACTIVE")).isEqualTo("test");
        assertThat(System.getenv("MB_MIGRATION_PASSWORD")).isNull();
        context = SpringApplication.run(MergeBaseApplication.class, "--spring.profiles.active=test", "--server.port=0");
        pool = context.getBean(HikariDataSource.class);
        url = "http://127.0.0.1:" + context.getEnvironment().getRequiredProperty("local.server.port");
    }

    @AfterAll
    void stop() {
        client.close();
        if (context != null) context.close();
        if (pool != null) assertThat(pool.isClosed()).isTrue();
    }

    private HttpResponse<String> request(String verb, String path, int status, String... headers) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create(url + path)).timeout(Duration.ofSeconds(8));
        if (headers.length > 0) builder.headers(headers);
        var result = client.send(builder.method(verb, HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());
        assertThat(result.statusCode()).as(verb + " " + path).isEqualTo(status);
        UUID.fromString(result.headers().firstValue(CorrelationFilter.HEADER).orElseThrow());
        return result;
    }

    @Test void migrationAndIsolation() throws Exception {
        try (var c = pool.getConnection(); var s = c.createStatement(); var rows = s.executeQuery("""
            SELECT current_database(), current_user, has_database_privilege('mergebase_dev','CONNECT'),
              has_schema_privilege('mergebase','CREATE'), has_table_privilege('flyway_schema_history','UPDATE'),
              (SELECT count(version) FROM flyway_schema_history WHERE success AND version='0001')
            """)) {
            assertThat(rows.next()).isTrue();
            assertThat(rows.getString(1)).isEqualTo("mergebase_test");
            assertThat(rows.getString(2)).isEqualTo("mergebase_test_app");
            for (int i = 3; i <= 5; i++) assertThat(rows.getBoolean(i)).isFalse();
            assertThat(rows.getInt(6)).isEqualTo(1);
            assertThat(c.getMetaData().getDatabaseMajorVersion()).isEqualTo(17);
        }
    }

    @Test void transactionAndPool() throws Exception {
        assertThat(pool.getMaximumPoolSize()).isEqualTo(2);
        assertThat(pool.getMinimumIdle()).isZero();
        assertThat(pool.getConnectionTimeout()).isEqualTo(3000);
        assertThat(pool.getValidationTimeout()).isEqualTo(1000);
        try (var c = pool.getConnection(); var s = c.createStatement()) {
            assertThat(c.isValid(1)).isTrue();
            c.setAutoCommit(false);
            s.execute("SET LOCAL mergebase.probe = 'inside'");
            try (var before = s.executeQuery("SHOW mergebase.probe")) {
                assertThat(before.next()).isTrue();
                assertThat(before.getString(1)).isEqualTo("inside");
            }
            c.rollback();
            try (var r = s.executeQuery("SELECT current_setting('mergebase.probe',true)")) {
                r.next();
                assertThat(r.getString(1)).isNullOrEmpty();
            }
            c.commit();
        }
    }

    @Test void probes() throws Exception {
        for (String suffix : new String[]{"", "/liveness", "/readiness"}) {
            var response = request("GET", "/actuator/health" + suffix, 200);
            assertThat(response.body()).isEqualTo(suffix.isEmpty()
                    ? "{\"groups\":[\"liveness\",\"readiness\"],\"status\":\"UP\"}"
                    : "{\"status\":\"UP\"}");
            assertThat(response.headers().firstValue("X-Content-Type-Options")).contains("nosniff");
        }
        if (Boolean.parseBoolean(System.getenv("MB_CHECK_WINDOWS"))) {
            var probe = new ProcessBuilder("powershell.exe", "-NoProfile", "-File", "../scripts/backend.ps1", "health");
            probe.environment().remove("MB_DB_PASSWORD");
            probe.environment().put("MB_PORT", Integer.toString(URI.create(url).getPort()));
            assertThat(probe.redirectOutput(ProcessBuilder.Redirect.DISCARD).start().waitFor()).isZero();
        }
    }

    @Test void denied(CapturedOutput output) throws Exception {
        String id = UUID.randomUUID().toString();
        String marker = UUID.randomUUID().toString();
        for (String path : new String[]{"/api/v1/me", "/api/v1/audit", "/api/v1/outbox",
                "/api/v1/receipts", "/actuator/metrics", "/actuator/env", "/actuator/configprops", "/actuator/threaddump", "/actuator/mappings", "/actuator/heapdump", "/actuator/health/db", "/"}) {
            var response = request("GET", path, 401, CorrelationFilter.HEADER, id,
                    "Authorization", "Bearer " + marker, "Cookie", "probe=" + marker);
            assertThat(response.headers().firstValue("Content-Type").orElseThrow()).startsWith("application/problem+json");
            assertThat(response.body()).contains(id, "SESSION").doesNotContain("Exception", "stack");
            assertThat(response.headers().firstValue("WWW-Authenticate")).isEmpty();
        }
        var denied = request("POST", "/api/v1/me", 403);
        assertThat(denied.headers().firstValue("Content-Type").orElseThrow()).startsWith("application/problem+json");
        assertThat(denied.body()).contains("DENIED", denied.headers().firstValue(CorrelationFilter.HEADER).orElseThrow());
        assertThat(output.getAll().contains(marker)).as("request credentials logged").isFalse();
    }

    @Test void providerDisabledWithoutCredentials() throws Exception {
        request("GET","/api/v1/repositories",503);
        var guest=request("GET","/api/v1/session",401);
        String flow=guest.headers().firstValue("Set-Cookie").orElseThrow().split(";")[0];
        var response=client.send(HttpRequest.newBuilder(URI.create(url+"/api/v1/oauth/start"))
                .header("Cookie",flow).header("Origin","http://localhost:3000")
                .header("X-CSRF-Token",guest.headers().firstValue("X-CSRF-Token").orElseThrow())
                .header("Idempotency-Key",UUID.randomUUID().toString()).header("Content-Type","application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"returnPath\":\"/\"}")).build(),HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(503);
        assertThat(response.body()).contains("UNAVAILABLE");
    }

    @Test void requestIsolation() throws Exception {
        String id = UUID.randomUUID().toString();
        request("GET", "/", 401, CorrelationFilter.HEADER, id);
        var next = request("GET", "/", 401, CorrelationFilter.HEADER, id + "x");
        String generated = next.headers().firstValue(CorrelationFilter.HEADER).orElseThrow();
        assertThat(generated).isNotEqualTo(id).hasSize(36);
        assertThat(next.body()).contains(generated).doesNotContain(id);
        assertThat(request("GET", "/", 401).body()).doesNotContain(id, generated);
    }

    @Test void preflight() throws Exception {
        String origin = "http://localhost:3000";
        var ok = request("OPTIONS", "/api/v1/me", 200, "Origin", origin,
                "Access-Control-Request-Method", "POST", "Access-Control-Request-Headers", "Content-Type");
        assertThat(ok.headers().firstValue("Access-Control-Allow-Origin")).contains(origin);
        request("OPTIONS", "/api/v1/me", 403, "Origin", origin, "Access-Control-Request-Method", "DELETE");
        request("OPTIONS", "/api/v1/me", 403, "Origin", origin, "Access-Control-Request-Method", "GET",
                "Access-Control-Request-Headers", "Authorization");
        assertThat(ok.headers().firstValue("Access-Control-Allow-Credentials")).isEmpty();
        request("OPTIONS", "/api/v1/me", 403, "Origin", "http://localhost.invalid:3000", "Access-Control-Request-Method", "GET");
    }

    @Test @Order(Integer.MAX_VALUE) void databaseLoss() throws Exception {
        context.close();
        assertThat(pool.isClosed()).isTrue();
        start();
        request("GET", "/actuator/health/readiness", 200);
        pool.close();
        assertThat(request("GET", "/actuator/health/readiness", 503).body()).isEqualTo("{\"status\":\"DOWN\"}");
        request("GET", "/actuator/health/liveness", 200);
    }
}
