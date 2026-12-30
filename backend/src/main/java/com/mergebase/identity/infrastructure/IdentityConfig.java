package com.mergebase.identity.infrastructure;

import java.net.URI;
import java.time.Duration;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
final class IdentityConfig {
    final String client, secret, callback, proof;
    final URI authorize, token, user;
    final Duration timeout;
    final int idle, lifetime;
    final boolean enabled;

    IdentityConfig(Environment env) {
        enabled = switch (env.getProperty("MB_GITHUB_ENABLED","false")) {
            case "false" -> false;
            case "true" -> true;
            default -> throw invalid();
        };
        String origin=env.getRequiredProperty("mergebase.origin");
        if (env.matchesProfiles("staging") && "managed-staging".equals(env.getProperty("MB_DEPLOYMENT_MODE")) ? !origin.equals(env.getRequiredProperty("MB_PARTICIPANT_ORIGIN")) : env.matchesProfiles("production","staging") ? (!env.containsProperty("MB_DOMAIN") || !origin.equals("https://app."+env.getProperty("MB_DOMAIN"))) : !origin.matches("https?://(localhost|127[.]0[.]0[.]1)(:[0-9]{1,5})?"))
            throw invalid();
        int port=URI.create(origin).getPort();
        if (port==0 || port>65535) throw invalid();
        authorize=trusted(env,"AUTHORIZE","https://github.com/login/oauth/authorize");
        token=trusted(env,"TOKEN","https://github.com/login/oauth/access_token");
        user=trusted(env,"USER","https://api.github.com/user");
        client=env.getProperty("MB_GITHUB_CLIENT_ID","");
        secret=env.getProperty("MB_GITHUB_CLIENT_SECRET","");
        proof=env.getProperty("MB_IDENTITY_PROOF","");
        callback=env.getProperty("MB_GITHUB_REDIRECT","");
        if (!env.getProperty("MB_GITHUB_SCOPE","").isEmpty()
            || enabled && (!client.matches("[A-Za-z0-9_-]{6,100}") || !secret.matches("[!-~]{20,256}")
                || !proof.matches("[A-Za-z0-9+/=_-]{43,128}") || !callback.equals(origin+"/api/v1/oauth/callback")
                || !origin.startsWith("https://"))) throw invalid();
        timeout=Duration.ofMillis(bound(env,"MB_GITHUB_TIMEOUT_MS",4000,250,8000));
        idle=bound(env,"MB_SESSION_IDLE_SECONDS",1800,60,3600);
        lifetime=bound(env,"MB_SESSION_MAX_SECONDS",28800,idle,86400);
    }

    private static URI trusted(Environment env,String name,String exact) {
        if (!exact.equals(env.getProperty("MB_GITHUB_"+name+"_URL",exact))) throw invalid();
        return URI.create(exact);
    }

    private static int bound(Environment env,String name,int fallback,int min,int max) {
        try {
            int value=Integer.parseInt(env.getProperty(name,String.valueOf(fallback)));
            if (value>=min && value<=max) return value;
        } catch (NumberFormatException ignored) { }
        throw invalid();
    }

    private static IllegalStateException invalid() { return new IllegalStateException("Invalid identity configuration"); }
}
