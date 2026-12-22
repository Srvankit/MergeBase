package com.mergebase.finance.infrastructure;
import com.mergebase.finance.application.Finance.Failure;
import com.mergebase.finance.application.PaymentProvider;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;
import tools.jackson.databind.*;

@Component
final class SimulatedProvider implements PaymentProvider {
    private final byte[] secret;
    private final ObjectReader reader;
    SimulatedProvider(Environment env,ObjectMapper mapper) {
        var key=env.getProperty("MB_SIM_PAYMENT_KEY","");
        secret=env.matchesProfiles("local","test") && key.matches("[A-Za-z0-9+/]{43}=")
                && !key.equals(env.getProperty("MB_IDENTITY_PROOF")) && !key.equals(env.getProperty("MB_OPERATOR_PROOF"))
                ?Base64.getDecoder().decode(key):null;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }
    public Dispatch initiate(UUID funding,long gross) {
        // The simulator acknowledges dispatch only. Signed status snapshots determine outcomes.
        return secret==null?Dispatch.UNKNOWN:Dispatch.PENDING;
    }
    public Evidence authenticate(UUID delivery,String signature,byte[] raw) {
        if (secret==null) throw new Failure(503);
        if (!signature.matches("sim-v1=[0-9a-f]{64}")) throw new Failure(401);
        try {
            var mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret,"HmacSHA256"));
            mac.update(("payment-sim.v1:"+delivery+":").getBytes(StandardCharsets.UTF_8));
            if (!MessageDigest.isEqual(mac.doFinal(raw),HexFormat.of().parseHex(signature.substring(7))))
                throw new Failure(401);
            JsonNode n=reader.readTree(raw);
            if (n==null || !n.isObject() || n.size()!=6 || !delivery.toString().equals(n.path("event").asString())
                    || !n.path("amount").isIntegralNumber() || !n.path("amount").canConvertToLong()
                    || n.get("amount").asLong()<=0 || !n.path("currency").isString()
                    || !n.path("operation").isString() || !n.path("funding").isString()
                    || !n.path("state").isString() || !Set.of("pending","unknown","confirmed","failed").contains(n.path("state").asString()))
                throw new Failure(400);
            var id=UUID.fromString(n.get("funding").asString());
            if (!id.toString().equals(n.get("funding").asString())) throw new Failure(400);
            return new Evidence(id,n.get("operation").asString(),n.get("amount").asLong(),
                    n.get("currency").asString(),n.get("state").asString(),
                    HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw)));
        } catch (GeneralSecurityException e) { throw new Failure(503); }
        catch (tools.jackson.core.JacksonException | IllegalArgumentException e) { throw new Failure(400); }
    }
}
