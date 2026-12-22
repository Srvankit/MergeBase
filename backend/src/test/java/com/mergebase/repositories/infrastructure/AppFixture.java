package com.mergebase.repositories.infrastructure;

import java.net.http.HttpHeaders;
import java.security.*;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import static java.nio.charset.StandardCharsets.UTF_8;

public final class AppFixture {
    static final KeyPair PAIR=pair();
    static KeyPair pair() {
        try {
            var generator=KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            return generator.generateKeyPair();
        } catch (Exception failure) { throw new AssertionError(); }
    }
    static String random() {
        byte[] key=new byte[32];
        new SecureRandom().nextBytes(key);
        return Base64.getEncoder().encodeToString(key);
    }
    final String hook=random(), route=random(), token=random();
    public volatile String mode="ok";
    public volatile long subject=6001;
    public volatile long installation=7001;
    public volatile Runnable beforeCommit=()->{};
    final AtomicInteger minted=new AtomicInteger();
    public static final long REPO=9007199254740993L;
    public Map<String,String> properties() {
        return Map.of("MB_GH_APP_ENABLED","true","MB_GH_APP_ID","123","MB_GH_PRIVATE_KEY",
            Base64.getEncoder().encodeToString(PAIR.getPrivate().getEncoded()),"MB_GH_HOOK_KEYS",hook,"MB_GH_ROUTE_KEYS","1:"+route);
    }
    public void register(GenericApplicationContext c) { c.registerBean(GitHubApp.Exchange.class,()->this::response); }
    public void run(GenericApplicationContext c) { c.getBean(Mirror.class).process(); }
    public List<String> sensitive() { return List.of(hook,route,token,properties().get("MB_GH_PRIVATE_KEY")); }
    public String sign(String body) throws Exception {
        var mac=Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(Base64.getDecoder().decode(hook),"HmacSHA256"));
        return "sha256="+HexFormat.of().formatHex(mac.doFinal(body.getBytes(UTF_8)));
    }
    static GitHubApp.Response reply(int status,String body,Map<String,List<String>> headers) {
        var all=new HashMap<>(headers);
        all.putIfAbsent("Content-Type",List.of("application/json"));
        return new GitHubApp.Response(status,body.getBytes(UTF_8),HttpHeaders.of(all,(k,v)->true));
    }
    GitHubApp.Response response(String path,String bearer,String body) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) throw new AssertionError("Network under lock");
        String permissions="\"permissions\":{\"metadata\":\"read\",\"issues\":\"read\"}";
        if (mode.equals("outage")) return reply(503,"",Map.of());
        if (mode.equals("missing")) return reply(404,"",Map.of());
        String data;
        int code=200;
        long repo=REPO+installation-7001;
        if (path.endsWith("access_tokens")) {
            minted.incrementAndGet();
            code=201;
            data="{\"token\":\""+token+"\",\"expires_at\":\""+Instant.now().plusSeconds(3500)+"\","+permissions+"}";
        } else if (path.startsWith("/app/")) {
            data="{\"id\":"+installation+",\"app_id\":123,\"suspended_at\":null,\"repository_selection\":\"selected\","
                +permissions+",\"account\":{\"id\":88}}";
        } else {
            if (!token.equals(bearer)) throw new AssertionError("Invalid authentication");
            if (path.startsWith("/user/")) data="{\"id\":"+subject+",\"login\":\"person\"}";
            else if (path.startsWith("/installation/")) data="{\"total_count\":1,\"repositories\":[{\"id\":"+repo+",\"private\":false}]}";
            else if (path.endsWith("permission")) data="{\"permission\":\""+(mode.equals("denied")?"read":"admin")
                    +"\",\"user\":{\"id\":"+subject+"}}";
            else if (path.contains("issues?")) data="[{\"id\":"+(repo+10000)+",\"number\":1,\"title\":\"Task\","
                    +"\"state\":\"open\",\"updated_at\":\"2026-01-01T00:00:00Z\",\"repository_url\":\"https://api.github.com"
                    +path.substring(0,path.indexOf("/issues"))+"\"}]";
            else {
                if (path.startsWith("/repos/")) beforeCommit.run();
                data="{\"id\":"+repo+",\"owner\":{\"id\":"+(mode.equals("transfer")?99:88)+"},\"private\":"
                    +mode.equals("private")+",\"archived\":"+mode.equals("archive")+",\"disabled\":false,\"visibility\":\"public\","
                    +"\"full_name\":\"org/"+(mode.equals("rename")?"renamed":"project")+"\"}";
            }
        }
        return reply(code,data,Map.of());
    }
}
