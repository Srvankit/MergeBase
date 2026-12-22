package com.mergebase.finance.infrastructure;

import com.mergebase.finance.application.Finance.Failure;
import com.mergebase.finance.application.PaymentProvider.Dispatch;
import java.security.SecureRandom;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import tools.jackson.databind.ObjectMapper;
import static java.nio.charset.StandardCharsets.UTF_8;
import static org.assertj.core.api.Assertions.*;

class SimulatedProviderTest {
    private final byte[] key=new SecureRandom().generateSeed(32);
    private final UUID event=UUID.randomUUID(),funding=UUID.randomUUID();

    private String sign(String body) throws Exception {
        var mac=Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key,"HmacSHA256"));
        return "sim-v1="+HexFormat.of().formatHex(mac.doFinal(("payment-sim.v1:"+event+":"+body).getBytes(UTF_8)));
    }

    @Test void unavailableCannotConfirm() {
        var env=new MockEnvironment().withProperty("MB_SIM_PAYMENT_KEY",Base64.getEncoder().encodeToString(key));
        env.setActiveProfiles("production");
        var adapter=new SimulatedProvider(env,new ObjectMapper());
        assertThat(adapter.initiate(funding,2756)).isEqualTo(Dispatch.UNKNOWN);
        assertThatThrownBy(()->adapter.authenticate(event,"",new byte[0])).isInstanceOf(Failure.class);
    }

    @Test void authenticatedExactSnapshot() throws Exception {
        var env=new MockEnvironment().withProperty("MB_SIM_PAYMENT_KEY",Base64.getEncoder().encodeToString(key));
        env.setActiveProfiles("test");
        var adapter=new SimulatedProvider(env,new ObjectMapper());
        var data="""
            {"event":"%s","funding":"%s","operation":"sim-%s","amount":2756,"currency":"USD","state":"confirmed"}
            """.formatted(event,funding,funding);
        assertThat(adapter.initiate(funding,2756)).isEqualTo(Dispatch.PENDING);
        var status=adapter.authenticate(event,sign(data),data.getBytes(UTF_8));
        assertThat(status.funding()).isEqualTo(funding);
        assertThatThrownBy(()->adapter.authenticate(UUID.randomUUID(),sign(data),data.getBytes(UTF_8))).isInstanceOf(Failure.class);
        assertThatThrownBy(()->adapter.authenticate(event,sign(data),(data+" ").getBytes(UTF_8))).isInstanceOf(Failure.class);
        for (var invalid:List.of("{}",data+"{}",data.replace("2756","2756.0"),data.replace("2756","2756,\"amount\":1"),
                data.replace("confirmed","settled"),data.replace("2756","0")))
            assertThatThrownBy(()->adapter.authenticate(event,sign(invalid),invalid.getBytes(UTF_8))).isInstanceOf(Failure.class);
    }
}
