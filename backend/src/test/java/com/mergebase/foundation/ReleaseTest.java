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
    private static Map<String,String> controlled(Path dir,String stage) throws Exception {
        var factory=TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        factory.init((KeyStore)null);
        var root=Arrays.stream(((X509TrustManager)factory.getTrustManagers()[0]).getAcceptedIssuers())
            .filter(c->c.getBasicConstraints()>=0 && c.getNotAfter().after(new Date()) && c.getNotBefore().before(new Date()))
            .findFirst().orElseThrow();
        var path=Files.write(dir.resolve("root.der"),root.getEncoded());
        var rsa=KeyPairGenerator.getInstance("RSA");
        rsa.initialize(2048);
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
            return env;
    }

    @Test void deploymentInterlocks(@TempDir Path dir) throws Exception {
        for(String stage:List.of("staging","production")) {
            var env=controlled(dir,stage);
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
    private static final String SELECTOR="MB_MANAGED_DB_IDENTITY";

    private static Map<String,String> retained(Path dir) throws Exception {
        var env=controlled(dir,"staging");
        for(String k:List.of("MB_BIND_ADDRESS","MB_DOMAIN","MB_STAFF_ISSUER","MB_STAFF_PUBLIC_KEY")) env.remove(k);
        env.put("MB_STAGE","staging");
        env.put("MB_DEPLOYMENT_MODE","managed-staging");
        env.put("MB_DATABASE","mergebase_dev");
        env.put(SELECTOR,"retained-bootstrap");
        env.put("MB_DB_HOST","ep-fixture.region.neon.tech");
        env.put("MB_RELEASE_AUTHORIZATION","managed-staging:"+env.get("MB_DB_HOST"));
        env.put("MB_DB_PORT","5432");
        env.put("MB_DB_SSLMODE","verify-full");
        env.put("MB_STAFF_ENABLED","false");
        env.put("PORT","10000");
        env.put("MB_API_ORIGIN","https://example.onrender.com");
        var ed=KeyPairGenerator.getInstance("Ed25519");
        for(String realm:List.of("PARTICIPANT","STAFF")) {
            String id=realm.toLowerCase(Locale.ROOT);
            env.put("MB_"+realm+"_SITE_ID",id);
            env.put("MB_"+realm+"_ORIGIN","https://"+id+".netlify.app");
            env.put("MB_"+realm+"_KEYS","v1:"+Base64.getEncoder().encodeToString(ed.generateKeyPair().getPublic().getEncoded()));
        }
        env.put("MB_FRONTEND_ORIGIN",env.get("MB_PARTICIPANT_ORIGIN"));
        env.put("MB_GITHUB_REDIRECT",env.get("MB_FRONTEND_ORIGIN")+"/api/v1/oauth/callback");
        return env;
    }

    private static void reject(Map<String,String> env,boolean migration,String name,String value) {
        var copy=new HashMap<>(env);
        if(value==null) copy.remove(name); else copy.put(name,value);
        assertThatIllegalStateException().as(name).isThrownBy(()->Release.validate(copy,migration));
    }

    @Test void retainedRuntime(@TempDir Path dir) throws Exception {
        var env=retained(dir);
        Release.validate(env,false);
        for(String k:List.of(SELECTOR,"MB_DB_CA","MB_STAGE","MB_DB_PASSWORD","MB_DEPLOYMENT_MODE",
                "MB_RELEASE_AUTHORIZATION","MB_IDENTITY_PROOF","MB_OPERATOR_PROOF")) reject(env,false,k,null);
        for(String value:List.of(""," ","other","retained-bootstrap ","RETAINED-BOOTSTRAP")) reject(env,false,SELECTOR,value);
        for(String db:List.of("mergebase_staging","mergebase_test","other")) reject(env,false,"MB_DATABASE",db);
        for(String host:List.of("localhost","ep-a-pooler.region.neon.tech","ep-a.neon.tech.invalid")) {
            var bad=new HashMap<>(env);
            bad.put("MB_RELEASE_AUTHORIZATION","managed-staging:"+host);
            reject(bad,false,"MB_DB_HOST",host);
        }
        reject(env,false,"MB_DB_HOST","ep-other.region.neon.tech");
        reject(env,false,"MB_DB_SSLMODE","disable");
        reject(env,false,"MB_DB_PORT","5433");
        reject(env,false,"MB_FINANCE_MODE","live");
        reject(env,false,"MB_SYNTHETIC_AUTH","true");
        reject(env,false,"MB_BIND_ADDRESS","127.0.0.1");
        reject(env,false,"MB_MIGRATION_APPROVAL","migrate:staging");
        reject(env,false,"MB_MIGRATION_PASSWORD",key());
    }

    @Test void migrationAndBootstrap(@TempDir Path dir) throws Exception {
        var env=retained(dir);
        env.put("MB_MIGRATION_PASSWORD",env.remove("MB_DB_PASSWORD"));
        env.put("MB_MIGRATION_APPROVAL","migrate:staging");
        Release.validate(env,true);
        reject(env,true,"MB_DB_PASSWORD",key());
        reject(env,true,"MB_MIGRATION_APPROVAL",null);
        reject(env,true,"MB_MIGRATION_APPROVAL","bootstrap:mergebase_dev");
        reject(env,true,SELECTOR,null);
        env.remove(SELECTOR);
        env.put("MB_MIGRATION_APPROVAL","bootstrap:mergebase_dev");
        Release.validate(env,true);
    }

    @Test void canonicalManaged(@TempDir Path dir) throws Exception {
        var env=retained(dir);
        env.remove(SELECTOR);
        env.put("MB_DATABASE","mergebase_staging");
        Release.validate(env,false);
        env.put("MB_MIGRATION_PASSWORD",env.remove("MB_DB_PASSWORD"));
        env.put("MB_MIGRATION_APPROVAL","migrate:staging");
        Release.validate(env,true);
        reject(env,true,SELECTOR,"retained-bootstrap");
    }

    @Test void isolatedProfiles(@TempDir Path dir) throws Exception {
        for(String profile:List.of("local","test","staging","production")) {
            var env=Release.deployed(profile)?controlled(dir,profile):Map.of("SPRING_PROFILES_ACTIVE",profile);
            Release.validate(env,false);
            reject(env,false,SELECTOR,"retained-bootstrap");
            reject(env,true,SELECTOR,"retained-bootstrap");
        }
    }

    private static String key() {
        return Base64.getEncoder().encodeToString(new SecureRandom().generateSeed(32));
    }
}
