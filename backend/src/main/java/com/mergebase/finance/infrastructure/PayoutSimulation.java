package com.mergebase.finance.infrastructure;

import com.mergebase.finance.application.Finance.Failure;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;
import tools.jackson.databind.*;

/** Only the independent service port can select an observation key. */
@Component
final class PayoutSimulation {
    private final byte[] callback,observation;
    private final ObjectReader reader;
    final String proof;
    record Fact(String digest,String json) {
        @Override public String toString() { return "Verified simulation fact"; }
    }
    PayoutSimulation(Environment env,ObjectMapper mapper) {
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
        proof=env.getProperty("MB_OPERATOR_PROOF","");
        callback=key(env,"MB_SIM_PAYOUT_KEY");
        observation=key(env,"MB_SIM_OBSERVATION_KEY");
        if (callback!=null && Arrays.equals(callback,observation)) throw new IllegalStateException("Independent simulator keys required");
    }
    private static byte[] key(Environment env,String name) {
        if (env.getActiveProfiles().length!=1 || !env.matchesProfiles("local","test")) return null;
        String value=env.getProperty(name,"");
        if (value.isEmpty()) return null;
        if (!value.matches("[a-zA-Z0-9+/]{43}=") || !Base64.getEncoder().encodeToString(Base64.getDecoder().decode(value)).equals(value)
                || List.of("MB_SIM_PAYMENT_KEY","MB_OPERATOR_PROOF","MB_IDENTITY_PROOF").stream()
                    .anyMatch(k->value.equals(env.getProperty(k)))) throw new IllegalStateException("Invalid payout configuration");
        return Base64.getDecoder().decode(value);
    }
    void enabled() {
        if (callback==null || observation==null) throw new Failure(503);
    }
    Fact authenticate(boolean independent,UUID event,String signature,byte[] bytes) {
        enabled();
        String channel=independent?"observation":"payout";
        if (signature==null || !signature.matches(channel+"-v1=[a-f0-9]{64}")) throw new Failure(401);
        try {
            var mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(independent?observation:callback,"HmacSHA256"));
            mac.update(("sim-"+channel+".v1:"+event+":").getBytes(StandardCharsets.UTF_8));
            if (!MessageDigest.isEqual(mac.doFinal(bytes),HexFormat.of().parseHex(signature.split("=")[1])))
                throw new Failure(401);
            var n=reader.readTree(bytes);
            if (n==null || !n.isObject() || !event.toString().equals(n.path("event").asString(""))
                    || !n.path("amount").isIntegralNumber() || !n.get("amount").canConvertToLong()
                    || n.get("amount").asLong()<=0 || !"USD".equals(n.path("currency").asString(""))
                    || !"sim-out".equals(n.path("provider").asString(""))) throw new Failure(400);
            String state=n.path("state").asString("");
            if (!Set.of("pending","failed","unknown","completed").contains(state)
                    || n.size()!=("completed".equals(state)?14:13)) throw new Failure(400);
            for (var field:List.of("winner","settlement","execution","beneficiary","payout","funding","movement")) {
                if ("movement".equals(field) && !"completed".equals(state)) continue;
                String id=n.path(field).asString("");
                if (!UUID.fromString(id).toString().equals(id)) throw new Failure(400);
            }
            if (!("sim-out-"+n.get("execution").asString()).equals(n.path("reference").asString("")))
                throw new Failure(400);
            Instant.parse(n.path("observedAt").asString(""));
            return new Fact(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)),n.toString());
        } catch (Failure refused) { throw refused; }
        catch (GeneralSecurityException unavailable) { throw new Failure(503); }
        catch (RuntimeException invalid) { throw new Failure(400); }
    }
}
