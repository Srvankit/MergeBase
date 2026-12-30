package com.mergebase.foundation;

import com.mergebase.foundation.api.Release;
import java.nio.file.*;
import java.security.*;
import java.util.*;
import javax.net.ssl.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import static org.assertj.core.api.Assertions.*;

class ReleaseTest {
    @Test void deploymentInterlocks(@TempDir Path dir) throws Exception {
        var factory=TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        factory.init((KeyStore)null);
        var root=Arrays.stream(((X509TrustManager)factory.getTrustManagers()[0]).getAcceptedIssuers())
            .filter(c->c.getBasicConstraints()>=0 && c.getNotAfter().after(new Date()) && c.getNotBefore().before(new Date()))
            .findFirst().orElseThrow();
        var path=Files.write(dir.resolve("root.der"),root.getEncoded());
        var rsa=KeyPairGenerator.getInstance("RSA");
        rsa.initialize(2048);
        for(String stage:List.of("staging","production")) {
            var env=new HashMap<String,String>();
            env.put("SPRING_PROFILES_ACTIVE",stage);
            env.put("MB_DOMAIN","example.org");
            env.put("MB_RELEASE_AUTHORIZATION",stage+":example.org");
            env.put("MB_DATABASE","mergebase_"+stage);
            env.put("MB_DB_HOST","db."+stage+".internal");
            env.put("MB_DB_CA",path.toString());
            env.put("MB_FINANCE_MODE","simulation");
            env.put("MB_BIND_ADDRESS","127.0.0.1");
            env.put("MB_FRONTEND_ORIGIN","https://app.example.org");
            env.put("MB_STAFF_ORIGIN","https://staff.example.org");
            env.put("MB_STAFF_ISSUER","https://gateway.example.org");
            env.put("MB_GITHUB_REDIRECT","https://app.example.org/api/v1/oauth/callback");
            env.put("MB_GITHUB_CLIENT_ID","example-client");
            env.put("MB_GH_APP_ID","123");
            for(String key:List.of("MB_STAFF_ENABLED","MB_GITHUB_ENABLED","MB_GH_APP_ENABLED",
                "MERGEBASE_NOTIFICATIONS_SCHEDULED","MERGEBASE_COMPETITION_SCHEDULED","MERGEBASE_REPUTATION_SCHEDULED"))
                env.put(key,"true");
            for(String key:List.of("MB_IDENTITY_PROOF","MB_OPERATOR_PROOF","MB_GH_HOOK_KEYS","MB_DB_PASSWORD",
                "MB_GITHUB_CLIENT_SECRET","MB_COMPANY_CURSOR_KEY")) env.put(key,key());
            env.put("MB_GH_ROUTE_KEYS","1:"+key());
            env.put("MB_STAFF_PUBLIC_KEY",Base64.getEncoder().encodeToString(rsa.generateKeyPair().getPublic().getEncoded()));
            env.put("MB_GH_PRIVATE_KEY",Base64.getEncoder().encodeToString(rsa.generateKeyPair().getPrivate().getEncoded()));
            Release.validate(env,false);
            for(String k:env.keySet()) {
                var missing=new HashMap<>(env);
                missing.remove(k);
                assertThatIllegalStateException().as(k).isThrownBy(()->Release.validate(missing,false));
            }
            Map.of("MB_FINANCE_MODE","live","MB_SYNTHETIC_AUTH","true","MB_DATABASE","mergebase_dev",
                "MB_GITHUB_TOKEN_URL","http://localhost","MB_STAFF_ORIGIN",env.get("MB_FRONTEND_ORIGIN"),
                "MB_STAFF_PUBLIC_KEY","bad","MB_OPERATOR_PROOF",env.get("MB_IDENTITY_PROOF"),
                "MB_GH_ROUTE_KEYS","1:"+env.get("MB_GH_HOOK_KEYS"),"MB_DB_HOST","localhost",
                "MERGEBASE_NOTIFICATIONS_SCHEDULED","false").forEach((k,v)->{
                    var bad=new HashMap<>(env);
                    bad.put(k,v);
                    assertThatIllegalStateException().as(k).isThrownBy(()->Release.validate(bad,false));
                });
            assertThatIllegalStateException().isThrownBy(()->Release.validate(env,true));
        }
    }
    private static String key() {
        return Base64.getEncoder().encodeToString(new SecureRandom().generateSeed(32));
    }
}
