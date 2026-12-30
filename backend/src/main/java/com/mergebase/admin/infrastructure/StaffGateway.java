package com.mergebase.admin.infrastructure;

import com.mergebase.admin.application.StaffAccess.Denied;
import java.net.URI;
import tools.jackson.databind.*;
import java.security.*;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.time.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.core.env.Environment;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;
import static java.nio.charset.StandardCharsets.UTF_8;

@Component
final class StaffGateway {
    record Staff(String subject,UUID enrollment,UUID binding,Instant expires) {
        @Override public String toString() { return "Gateway subject"; }
    }

    final String origin,issuer,proof;
    final int freshness;
    private final NimbusJwtDecoder decoder;
    private final SecureRandom random=new SecureRandom();

    StaffGateway(Environment env) {
        origin=env.getProperty("MB_STAFF_ORIGIN","https://127.0.0.1:3443");
        issuer=env.getProperty("MB_STAFF_ISSUER","");
        proof=env.getProperty("MB_OPERATOR_PROOF","");
        String enabled=env.getProperty("MB_STAFF_ENABLED","false");
        try {
            freshness=Integer.parseInt(env.getProperty("MB_STAFF_FRESH_SECONDS","120"));
            if (!Set.of("local","test","staging","production").contains(env.getActiveProfiles()[0]) || env.getActiveProfiles().length!=1
                    || (env.matchesProfiles("staging") && "managed-staging".equals(env.getProperty("MB_DEPLOYMENT_MODE")) ? !"false".equals(enabled) : env.matchesProfiles("production","staging") ? !origin.equals("https://staff."+env.getRequiredProperty("MB_DOMAIN")) : !origin.matches("https://(localhost|127[.]0[.]0[.]1)(:[0-9]{1,5})?"))
                    || URI.create(origin).getPort()>65535 || URI.create(origin).getPort()==0
                    || freshness<30 || freshness>300) throw new IllegalArgumentException();
            if ("false".equals(enabled)) { decoder=null; return; }
            if (!"true".equals(enabled) || !issuer.matches("https://[a-z0-9][a-z0-9.-]{1,200}(:[0-9]{1,5})?")
                    || URI.create(issuer).getHost()==null || URI.create(issuer).getPort()>65535
                    || URI.create(issuer).getPort()==0 || origin.equals(issuer)
                    || URI.create(origin).getHost().equals(URI.create(env.getRequiredProperty("mergebase.origin")).getHost())
                    || !proof.matches("[A-Za-z0-9+/=_-]{43,128}") || proof.equals(env.getProperty("MB_IDENTITY_PROOF")))
                throw new IllegalArgumentException();
            byte[] der=Base64.getDecoder().decode(env.getRequiredProperty("MB_STAFF_PUBLIC_KEY"));
            var key=(RSAPublicKey)KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(der));
            if (key.getModulus().bitLength()<2048 || key.getModulus().bitLength()>4096) throw new IllegalArgumentException();
            decoder=NimbusJwtDecoder.withPublicKey(key).build();
            decoder.setJwtValidator(new JwtTimestampValidator(Duration.ZERO));
        } catch (Exception invalid) { throw new IllegalStateException("Invalid staff gateway configuration"); }
    }

    boolean enabled() { return decoder!=null; }

    private static final ObjectReader JSON=new ObjectMapper().reader()
            .with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);

    // Check wire types before the JWT library normalizes strings and NumericDates.
    // No authority is derived here. Only the verified decoder result is used below.
    private static JsonNode object(String segment) {
        byte[] bytes=Base64.getUrlDecoder().decode(segment);
        if (!encode(bytes).equals(segment)) throw new Denied(401);
        String text=new String(bytes,UTF_8);
        if (!Arrays.equals(bytes,text.getBytes(UTF_8))) throw new Denied(401);
        JsonNode node=JSON.readTree(text);
        if (node==null || !node.isObject()) throw new Denied(401);
        return node;
    }

    private static void shape(String value,String purpose) {
        var parts=value.split("[.]",-1);
        if (parts.length!=3 || parts[2].isEmpty() ||
                !encode(Base64.getUrlDecoder().decode(parts[2])).equals(parts[2])) throw new Denied(401);
        var header=object(parts[0]);
        if (!"RS256".equals(header.path("alg").asString("")) ||
                header.size()!=(header.has("typ")?2:1) ||
                header.has("typ") && !"JWT".equals(header.path("typ").asString(""))) throw new Denied(401);
        var claims=object(parts[1]);
        for (String name:List.of("iss","sub","enrollment","purpose"))
            if (!claims.path(name).isString()) throw new Denied(401);
        var aud=claims.path("aud");
        if (!aud.isString() && !(aud.isArray() && aud.size()==1 && aud.path(0).isString()))
            throw new Denied(401);
        for (String name:List.of("iat","exp","nbf","auth_time")) {
            if (!claims.has(name) && (name.equals("nbf") || name.equals("auth_time") && purpose.equals("staff"))) continue;
            var time=claims.path(name);
            if (!time.isIntegralNumber() || !time.canConvertToLong() || time.longValue()<0 ||
                    time.longValue()>253402300799L) throw new Denied(401);
        }
        if (purpose.equals("staff") && !claims.path("jti").isString()) throw new Denied(401);
    }

    static void validateWindow(Instant issued,Instant expires,Instant from,Instant now,long limit) {
        if (issued.isAfter(now) || !expires.isAfter(now) || expires.isAfter(issued.plusSeconds(limit))
                || from!=null && from.isAfter(now)) throw new Denied(401);
    }

    private Jwt signed(String value,String purpose) {
        if (decoder==null || value==null || value.length()>2000 || value.isBlank()) throw new Denied(401);
        try {
            shape(value,purpose);
            var token=decoder.decode(value);
            validateWindow(token.getIssuedAt(),token.getExpiresAt(),token.getNotBefore(),Instant.now(),
                    purpose.equals("staff")?300:60);
            if (!"RS256".equals(token.getHeaders().get("alg")) || !purpose.equals(token.getClaim("purpose"))
                    || !issuer.equals(token.getIssuer().toString()) || !List.of(origin).equals(token.getAudience())
                    || !token.getSubject().matches("[A-Za-z0-9][A-Za-z0-9._:@/-]{0,199}"))
                throw new Denied(401);
            return token;
        } catch (RuntimeException invalid) { throw new Denied(401); }
    }

    private static UUID canonical(String value) {
        var id=UUID.fromString(value);
        if (!id.toString().equals(value)) throw new Denied(401);
        return id;
    }

    Staff staff(String cookie) {
        var token=signed(cookie,"staff");
        try {
            return new Staff(token.getSubject(),canonical(token.getClaimAsString("enrollment")),
                    canonical(token.getId()),token.getExpiresAt());
        } catch (RuntimeException invalid) { throw new Denied(401); }
    }

    record Assurance(Instant verified,Instant deadline) {}

    Assurance verify(Staff staff,UUID challenge,String nonce,String assertion) {
        var token=signed(assertion,"mfa");
        if (!staff.subject().equals(token.getSubject()) || !staff.enrollment().toString().equals(token.getClaim("enrollment"))
                || !staff.binding().toString().equals(token.getClaim("staff_jti"))
                || !challenge.toString().equals(token.getClaim("challenge"))
                || !nonce.equals(token.getClaim("nonce")) || !"phishing-resistant-mfa".equals(token.getClaim("acr"))
                || !staff.expires().isAfter(Instant.now())) throw new Denied(401);
        // Gateway must sign the actual authentication time, not a renewed session timestamp.
        Object auth=token.getClaim("auth_time");
        if (!(auth instanceof Long || auth instanceof Integer)) throw new Denied(401);
        long seconds=((Number)auth).longValue();
        if (seconds>token.getIssuedAt().getEpochSecond() || seconds<=Instant.now().getEpochSecond()-freshness)
            throw new Denied(401);
        var deadline=token.getExpiresAt().isBefore(staff.expires())?token.getExpiresAt():staff.expires();
        return new Assurance(Instant.ofEpochSecond(seconds),deadline);
    }

    // An ordinary login assertion cannot substitute for a scoped decision.
    Map<String,Object> decision(String assertion,String task,UUID session,String command,UUID key) {
        var jwt=signed(assertion,"b12."+task);
        try {
            var now=Instant.now();
            if (!"synthetic".equals(jwt.getClaim("assurance")) ||
                !"phishing-resistant-mfa".equals(jwt.getClaim("acr")) ||
                !session.toString().equals(jwt.getClaim("sid")) || !command.equals(jwt.getClaim("command"))
                || !key.toString().equals(jwt.getId())) throw new Denied(403);
            var auth=jwt.getClaim("auth_time");
            if (!(auth instanceof Long || auth instanceof Integer)) throw new Denied(403);
            long seconds=((Number)auth).longValue();
            if (seconds>jwt.getIssuedAt().getEpochSecond() || seconds<=now.getEpochSecond()-300) throw new Denied(403);
            var proof=new TreeMap<String,Object>();
            proof.put("sub",jwt.getSubject());
            proof.put("enrollment",canonical(jwt.getClaim("enrollment")));
            proof.put("person",canonical(jwt.getClaim("person")));
            proof.put("sid",session);
            proof.put("purpose","b12."+task);
            proof.put("command",command);
            proof.put("jti",key);
            proof.put("auth_time",seconds);
            proof.put("exp",jwt.getExpiresAt().getEpochSecond());
            if (Set.of("provider","closure").contains(jwt.getClaimAsString("hold")==null?"":jwt.getClaimAsString("hold")))
                proof.put("hold",jwt.getClaimAsString("hold"));
            return proof;
        } catch (RuntimeException invalid) { throw new Denied(403); }
    }

    String credential() {
        byte[] data=new byte[32];
        random.nextBytes(data);
        return encode(data);
    }

    String bind(String label) {
        try {
            var mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(proof.getBytes(UTF_8),"HmacSHA256"));
            return encode(mac.doFinal(("operator.v1:"+label).getBytes(UTF_8)));
        } catch (GeneralSecurityException failure) { throw new IllegalStateException(); }
    }

    private static String encode(byte[] bytes) { return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
}
