package com.mergebase.foundation.api;

import java.util.*;
import java.security.KeyFactory;
import java.security.interfaces.RSAKey;
import java.security.spec.*;
import java.nio.file.*;
import java.security.cert.CertificateFactory;

/** Validate the process contract before Spring, Flyway or a worker can start. */
public final class Release {
    private Release() {}
    public static boolean deployed(String stage) {
        return "production".equals(stage) || "staging".equals(stage);
    }
    public static boolean origin(String value) {
        return value != null && value.matches("https://(app|staff)[.](?:[a-z0-9][a-z0-9-]{0,60}[a-z0-9][.])+[a-z]{2,24}")
            && !value.matches(".*[.](localhost|local|test|invalid)");
    }
    private static void check(boolean ok) {
        if (!ok) throw new IllegalStateException("Release configuration rejected");
    }
    private static void uniqueKey(Set<String> keys,String value) {
        byte[] bytes=Base64.getDecoder().decode(value);
        check(bytes.length==32 && Base64.getEncoder().encodeToString(bytes).equals(value) && keys.add(value));
    }
    public static void validate(Map<String,String> env, boolean migration) {
        String stage=env.get("SPRING_PROFILES_ACTIVE");
        boolean managed="managed-staging".equals(env.get("MB_DEPLOYMENT_MODE"));
        if(env.containsKey("MB_DEPLOYMENT_MODE")) check(managed && "staging".equals(stage));
        boolean retained=env.containsKey("MB_MANAGED_DB_IDENTITY");
        if(retained) check(managed && "retained-bootstrap".equals(env.get("MB_MANAGED_DB_IDENTITY")));
        if (!deployed(stage)) {
            check(!env.containsKey("MB_RELEASE_AUTHORIZATION") && !env.containsKey("MB_DB_CA")
                && "simulation".equals(env.getOrDefault("MB_FINANCE_MODE","simulation")));
            return;
        }
        try {
            String domain=env.get("MB_DOMAIN");
            String app=managed?env.get("MB_PARTICIPANT_ORIGIN"):"https://app."+domain;
            if(managed) Managed.validate(env,migration);
            else {
            check(origin(app) && (stage+":"+domain).equals(env.get("MB_RELEASE_AUTHORIZATION")));
            }
            check("simulation".equals(env.get("MB_FINANCE_MODE")));
            boolean bootstrap=managed && migration && "bootstrap:mergebase_dev".equals(env.get("MB_MIGRATION_APPROVAL"));
            check(!(retained && bootstrap));
            check(((bootstrap || retained)?"mergebase_dev":"mergebase_"+stage).equals(env.get("MB_DATABASE")));
            if(!managed) check(("db."+stage+".internal").equals(env.get("MB_DB_HOST")));
            check((managed || !env.containsKey("MB_DB_PORT")) && !env.containsKey("MB_VERIFY_BASELINE"));
            Path ca=Path.of(env.get("MB_DB_CA"));
            check(ca.isAbsolute() && Files.isRegularFile(ca));
            try (var stream=Files.newInputStream(ca)) {
                var cert=(java.security.cert.X509Certificate)CertificateFactory.getInstance("X.509").generateCertificate(stream);
                cert.checkValidity();
                check(cert.getBasicConstraints()>=0);
            }
            for(String key:env.keySet()) {
                check(!key.matches("(?i)(SPRING_(?!PROFILES_ACTIVE$)|SERVER_|MANAGEMENT_|LOGGING_|DEBUG$|TRACE$|MB_(MOCK|SYNTHETIC|FIXTURE|PAYMENT|PAYOUT|SIM_|GITHUB_.*_URL)|MERGEBASE_(?!COMPETITION_SCHEDULED$|NOTIFICATIONS_SCHEDULED$|REPUTATION_SCHEDULED$)).*"));
            }
            var keys=new HashSet<String>();
            check(!env.containsKey(migration?"MB_DB_PASSWORD":"MB_MIGRATION_PASSWORD"));
            for(String key:List.of(migration?"MB_MIGRATION_PASSWORD":"MB_DB_PASSWORD","MB_IDENTITY_PROOF","MB_OPERATOR_PROOF"))
                uniqueKey(keys,env.get(key));
            if(migration) {
                check(bootstrap || ("migrate:"+stage).equals(env.get("MB_MIGRATION_APPROVAL")));
                return;
            }
            check(!env.containsKey("MB_MIGRATION_APPROVAL"));
            if(!managed) {
            check("127.0.0.1".equals(env.get("MB_BIND_ADDRESS")) && !env.containsKey("MB_PORT"));
            check(app.equals(env.get("MB_FRONTEND_ORIGIN")) && ("https://staff."+domain).equals(env.get("MB_STAFF_ORIGIN")));
            check(("https://gateway."+domain).equals(env.get("MB_STAFF_ISSUER")));
            }
            check((app+"/api/v1/oauth/callback").equals(env.get("MB_GITHUB_REDIRECT")));
            check(env.getOrDefault("MB_GITHUB_SCOPE","").isEmpty());
            check(env.get("MB_GITHUB_CLIENT_ID").matches("[A-Za-z0-9_-]{6,100}"));
            check(env.get("MB_GITHUB_CLIENT_SECRET").matches("[!-~]{20,256}") && keys.add(env.get("MB_GITHUB_CLIENT_SECRET")));
            check(env.get("MB_GH_APP_ID").matches("[1-9][0-9]{0,17}"));
            for(String key:List.of("MB_GITHUB_ENABLED","MB_GH_APP_ENABLED",
                    "MERGEBASE_NOTIFICATIONS_SCHEDULED","MERGEBASE_COMPETITION_SCHEDULED","MERGEBASE_REPUTATION_SCHEDULED"))
                check("true".equals(env.get(key)));
            check("INFO".equals(env.getOrDefault("MB_LOG_LEVEL","INFO")));
            uniqueKey(keys,env.get("MB_COMPANY_CURSOR_KEY"));
            String[] hooks=env.get("MB_GH_HOOK_KEYS").split(",",-1);
            check(hooks.length<=2);
            for(String key:hooks) uniqueKey(keys,key);
            var versions=new HashSet<Integer>();
            for(String entry:env.get("MB_GH_ROUTE_KEYS").split(",",-1)) {
                String[] pair=entry.split(":",-1);
                check(pair.length==2 && Integer.parseInt(pair[0])>0 && versions.add(Integer.valueOf(pair[0])));
                uniqueKey(keys,pair[1]);
            }
            var factory=KeyFactory.getInstance("RSA");
            if(!managed) check("true".equals(env.get("MB_STAFF_ENABLED")));
            var staff=managed?null:(RSAKey)factory.generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(env.get("MB_STAFF_PUBLIC_KEY"))));
            var github=(RSAKey)factory.generatePrivate(new PKCS8EncodedKeySpec(Base64.getDecoder().decode(env.get("MB_GH_PRIVATE_KEY"))));
            check(github.getModulus().bitLength()>=2048);
            if(managed) return;
            int size=staff.getModulus().bitLength();
            check(size>=2048 && size<=4096 && github.getModulus().bitLength()>=2048 && !staff.getModulus().equals(github.getModulus()));
        } catch(Exception invalid) {
            throw new IllegalStateException("Release configuration rejected");
        }
    }
}
