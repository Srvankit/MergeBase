package com.mergebase.finance.infrastructure;

import com.mergebase.finance.application.Finance.Failure;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PayoutSimulationTest {
    private static MockEnvironment keys() {
        byte[] key=new byte[32];
        new java.security.SecureRandom().nextBytes(key);
        var env=new MockEnvironment().withProperty("MB_SIM_PAYOUT_KEY",Base64.getEncoder().encodeToString(key));
        new java.security.SecureRandom().nextBytes(key);
        return env.withProperty("MB_SIM_OBSERVATION_KEY",Base64.getEncoder().encodeToString(key));
    }

    @Test void refusesProductionAndSharedAuthority() {
        var env=keys();
        env.setActiveProfiles("production");
        var disabled=new PayoutSimulation(env,new ObjectMapper());
        assertThatThrownBy(disabled::enabled).isInstanceOf(Failure.class);
        env.setActiveProfiles("local");
        env.setProperty("MB_SIM_OBSERVATION_KEY",env.getRequiredProperty("MB_SIM_PAYOUT_KEY"));
        assertThatThrownBy(()->new PayoutSimulation(env,new ObjectMapper())).isInstanceOf(IllegalStateException.class);
    }

    @Test void refusesForgedOrWrongChannelBeforeParsing() {
        var env=keys();
        env.setActiveProfiles("test");
        var sim=new PayoutSimulation(env,new ObjectMapper());
        sim.enabled();
        for (boolean independent:List.of(true,false)) {
            assertThatThrownBy(()->sim.authenticate(independent,UUID.randomUUID(),"payout-v1="+"0".repeat(64),new byte[0]))
                    .isInstanceOf(Failure.class);
        }
    }
}
