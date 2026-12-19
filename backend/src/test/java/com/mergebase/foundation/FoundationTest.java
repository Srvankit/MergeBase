package com.mergebase.foundation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.mock.web.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class FoundationTest {
    @RestController
    class Probe {
        record Input(@NotBlank String name) {}
        @PostMapping("/check") void accept(@Valid @RequestBody Input input) {}
        @GetMapping("/broken") void broken() { throw new IllegalStateException("sensitive"); }
        @GetMapping("/down") void down() { throw new DataAccessResourceFailureException("sensitive"); }
    }

    @Test void validationAndErrors() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new Probe()).setControllerAdvice(new Problems(new ObjectMapper()))
                .addFilters(new CorrelationFilter()).build();
        for (String body : new String[]{"{\"name\":\"ok\"}", "{\"name\":\"\"}", "{sensitive"}) {
            var response = mvc.perform(post("/check").contentType("application/json").content(body))
                    .andReturn().getResponse();
            assertThat(response.getStatus()).isEqualTo(body.contains("ok") ? 200 : 400);
            assertThat(response.getContentAsString()).doesNotContain("sensitive");
            if (response.getStatus() == 400) {
                assertThat(response.getContentType()).startsWith("application/problem+json");
                assertThat(response.getContentAsString()).contains("INVALID", response.getHeader(CorrelationFilter.HEADER));
            }
            if (body.contains("\"\"")) assertThat(response.getContentAsString()).contains("name", "Invalid value");
        }
        for (var item : Map.of("/broken", 500, "/down", 503, "/check", 405, "/unknown", 404).entrySet()) {
            var response = mvc.perform(get(item.getKey())).andReturn().getResponse();
            assertThat(response.getStatus()).isEqualTo(item.getValue());
            assertThat(response.getContentType()).startsWith("application/problem+json");
            String code = Map.of(500, "UNAVAILABLE", 503, "UNAVAILABLE", 405, "INVALID", 404, "ABSENT").get(item.getValue());
            assertThat(response.getContentAsString()).contains(response.getHeader(CorrelationFilter.HEADER), code)
                    .doesNotContain("sensitive", "Exception");
        }
    }

    @Test void correlationRejectsInjectionAndCleansAfterFailure() {
        var req = new MockHttpServletRequest();
        req.addHeader(CorrelationFilter.HEADER, "injected\r\nmessage");
        var res = new MockHttpServletResponse();
        assertThatThrownBy(() -> new CorrelationFilter().doFilter(req, res, (a,b) -> {
            String id = MDC.get("correlationId");
            assertThat(UUID.fromString(id).toString()).isEqualTo(res.getHeader(CorrelationFilter.HEADER));
            throw new IllegalStateException();
        })).isInstanceOf(IllegalStateException.class);
        assertThat(MDC.get("correlationId")).isNull();
    }

    @Test void configurationRejectsUnsafeInputs() {
        for (String profile : new String[]{"", "production", "test,local", "postgres"}) {
            assertThatIllegalStateException().isThrownBy(() -> Database.name(profile));
        }
        assertThatIllegalStateException().isThrownBy(() -> Database.open("test", Map.of(), false, 2, 3000));
        assertThatIllegalArgumentException().isThrownBy(() -> HttpSecurityConfiguration.cors("*"));
    }

    @Test void rejectsMixedCredentialsAndInvalidPorts() {
        String value = UUID.randomUUID().toString();
        var mixed = Map.of("MB_DB_PASSWORD", value, "MB_MIGRATION_PASSWORD", value);
        for (boolean migration : new boolean[]{true, false}) {
            assertThatIllegalStateException().isThrownBy(() -> Database.open("local", mixed, migration, 3, 3000))
                    .withMessageContaining("Invalid database configuration");
        }
        assertThatIllegalStateException().isThrownBy(() -> Database.open("test",
                Map.of("MB_DB_PASSWORD", value, "MB_DB_PORT", "5432/other"), false, 2, 3000))
                .withMessage("Invalid database port");
    }

    @Test void unavailableDatabaseFailsClosed() throws Exception {
        int port;
        try (var socket = new java.net.ServerSocket(0)) { port = socket.getLocalPort(); }
        var settings = Map.of("MB_DB_PORT", Integer.toString(port), "MB_DB_PASSWORD", UUID.randomUUID().toString());
        assertThatIllegalStateException().isThrownBy(() -> Database.open("test", settings, false, 1, 1000))
                .withMessage("Database unavailable, uninitialized or unsafe identity").withNoCause();
    }
}
