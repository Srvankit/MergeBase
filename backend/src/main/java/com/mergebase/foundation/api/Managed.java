package com.mergebase.foundation.api;

import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;

public final class Managed {
    private Managed() {}
    public static boolean enabled() {
        return "managed-staging".equals(System.getenv("MB_DEPLOYMENT_MODE"));
    }
    public static boolean site(String origin) {
        return origin!=null && origin.matches("https://[a-z0-9][a-z0-9-]{0,61}[a-z0-9][.]netlify[.]app")
                && !origin.contains("--");
    }
    private static void require(boolean ok) {
        if(!ok) throw new IllegalStateException("Invalid managed staging configuration");
    }
    public static Map<String,PublicKey> keys(Map<String,String> env) throws GeneralSecurityException {
        var result=new HashMap<String,PublicKey>();
        var ids=new HashSet<String>();
        for(String realm:List.of("participant","staff")) {
            String prefix="MB_"+realm.toUpperCase(Locale.ROOT);
            String site=env.get(prefix+"_SITE_ID");
            require(site.matches("[a-z0-9][a-z0-9-]{0,63}") && ids.add(site));
            String[] entries=env.get(prefix+"_KEYS").split(",",-1);
            require(entries.length<=2);
            for(String entry:entries) {
                String[] pair=entry.split(":",-1);
                require(pair.length==2 && pair[0].matches("[a-z0-9][a-z0-9-]{0,31}"));
                var key=KeyFactory.getInstance("Ed25519").generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(pair[1])));
                require(!result.containsValue(key) && result.put(site+":"+realm+":"+pair[0],key)==null);
            }
        }
        return Map.copyOf(result);
    }
    static void validate(Map<String,String> env,boolean migration) throws GeneralSecurityException {
        String db=env.get("MB_DB_HOST");
        require("staging".equals(env.get("MB_STAGE")) && "5432".equals(env.get("MB_DB_PORT"))
            && "verify-full".equals(env.get("MB_DB_SSLMODE"))
            && db.matches("ep-[a-z0-9-]+([.][a-z0-9-]+)+[.]neon[.]tech") && !db.contains("-pooler")
            && !env.containsKey("MB_DOMAIN") && !env.containsKey("MB_BIND_ADDRESS") && !env.containsKey("MB_PORT")
            && ("managed-staging:"+db).equals(env.get("MB_RELEASE_AUTHORIZATION")));
        if(migration) return;
        String app=env.get("MB_PARTICIPANT_ORIGIN"), staff=env.get("MB_STAFF_ORIGIN");
        require(site(app) && site(staff) && !app.equals(staff) && app.equals(env.get("MB_FRONTEND_ORIGIN"))
            && env.get("MB_API_ORIGIN").matches("https://[a-z0-9][a-z0-9-]{0,61}[a-z0-9][.]onrender[.]com")
            && "false".equals(env.get("MB_STAFF_ENABLED")) && !env.containsKey("MB_STAFF_ISSUER")
            && !env.containsKey("MB_STAFF_PUBLIC_KEY") && env.get("PORT").matches("[1-9][0-9]{3,4}")
            && Integer.parseInt(env.get("PORT"))<=65535);
        keys(env);
    }
}
