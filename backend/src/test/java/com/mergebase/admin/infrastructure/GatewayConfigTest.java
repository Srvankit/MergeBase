package com.mergebase.admin.infrastructure;

import com.mergebase.verification.GatewayFixture;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import static org.assertj.core.api.Assertions.*;

class GatewayConfigTest {
    private MockEnvironment environment() {
        var env=new MockEnvironment().withProperty("mergebase.origin","https://localhost:3000")
                .withProperty("MB_OPERATOR_PROOF",java.util.UUID.randomUUID().toString().repeat(2));
        env.setActiveProfiles("test");
        return env;
    }

    @Test void exactTimeBoundariesWithoutSkew() {
        var now=java.time.Clock.fixed(java.time.Instant.ofEpochSecond(500),java.time.ZoneOffset.UTC).instant();
        for (long limit:new long[]{60,300}) {
            StaffGateway.validateWindow(now,now.plusSeconds(limit),now,now,limit);
            assertThatThrownBy(() -> StaffGateway.validateWindow(now.minusSeconds(1),now,null,now,limit))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            assertThatThrownBy(() -> StaffGateway.validateWindow(now,now.plusSeconds(limit+1),null,now,limit))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
            assertThatThrownBy(() -> StaffGateway.validateWindow(now,now.plusSeconds(limit),now.plusNanos(1),now,limit))
                    .isInstanceOf(com.mergebase.admin.application.StaffAccess.Denied.class);
        }
    }

    @Test void disabledUnlessFullyConfigured() {
        var env=environment();
        assertThat(new StaffGateway(env).enabled()).isFalse();
        env.setProperty("MB_STAFF_ENABLED","true");
        assertThatThrownBy(() -> new StaffGateway(env)).isInstanceOf(IllegalStateException.class);
        GatewayFixture.properties().forEach((k,v) -> env.setProperty(k,v.toString()));
        assertThat(new StaffGateway(env).enabled()).isTrue();
        env.setActiveProfiles("production");
        assertThatThrownBy(() -> new StaffGateway(env)).isInstanceOf(IllegalStateException.class);
    }

    @Test void rejectsInsecureAndSharedConfiguration() {
        for (String pair:new String[]{"MB_STAFF_PUBLIC_KEY=invalid","MB_STAFF_ORIGIN=http://127.0.0.1",
                "MB_STAFF_ORIGIN=https://localhost:9000","MB_STAFF_ISSUER=http://gateway.invalid",
                "MB_STAFF_FRESH_SECONDS=3600","MB_OPERATOR_PROOF=short","MB_STAFF_ENABLED=maybe"}) {
            var env=environment();
            GatewayFixture.properties().forEach((k,v) -> env.setProperty(k,v.toString()));
            var kv=pair.split("=",2);
            env.setProperty(kv[0],kv[1]);
            assertThatThrownBy(() -> new StaffGateway(env)).isInstanceOf(IllegalStateException.class)
                    .hasMessage("Invalid staff gateway configuration");
        }
    }
}
