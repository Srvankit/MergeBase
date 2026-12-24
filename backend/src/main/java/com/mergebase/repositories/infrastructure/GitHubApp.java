package com.mergebase.repositories.infrastructure;

import com.mergebase.repositories.application.Repositories.Failure;
import java.net.URI;
import java.net.http.*;
import java.security.*;
import java.security.interfaces.RSAPrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;
import tools.jackson.databind.*;

final class GitHubApp {
    record Response(int status,byte[] bytes,HttpHeaders headers) {
        @Override public String toString() { return "Provider response"; }
    }
    interface Exchange { Response send(String path,String bearer,String body) throws Exception; }

    static final class Direct implements Exchange {
        private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        public Response send(String path,String bearer,String body) throws Exception {
            var req=HttpRequest.newBuilder(URI.create("https://api.github.com"+path))
                    .timeout(Duration.ofSeconds(8)).header("Authorization","Bearer "+bearer)
                    .header("Accept","application/vnd.github+json").header("User-Agent","MergeBase");
            if (body!=null) req.header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(body));
            var result=http.send(req.build(),HttpResponse.BodyHandlers.ofInputStream());
            try (var in=result.body()) {
                var task=CompletableFuture.supplyAsync(()->{
                    try { return in.readNBytes(2_097_153); }
                    catch (Exception invalid) { throw new Failure(502); }
                });
                return new Response(result.statusCode(),task.get(8,TimeUnit.SECONDS),result.headers());
            }
        }
    }

    private final String app;
    private final PrivateKey key;
    private final Clock clock;
    private volatile long blockedUntil;
    private final Semaphore scans=new Semaphore(2);
    private final ThreadLocal<Long> deadline=new ThreadLocal<>();
    private final Exchange exchange;
    private final ObjectReader reader;
    private final Map<Long,Token> tokens=new LinkedHashMap<>();
    private record Token(String value,Instant expires) {
        @Override public String toString() { return "Installation token"; }
    }
    GitHubApp(String app,String encoded,Clock clock,Exchange exchange,ObjectMapper mapper) {
        this.app=app;
        this.clock=clock;
        this.exchange=exchange;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
        try {
            key=KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(Base64.getDecoder().decode(encoded)));
            if (((RSAPrivateKey)key).getModulus().bitLength()<2048 || !app.matches("[1-9][0-9]{0,17}"))
                throw new IllegalArgumentException();
        } catch (Exception invalid) { throw new IllegalStateException("Invalid GitHub App configuration"); }
    }
    private static String part(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }
    String jwt() {
        long now=clock.instant().getEpochSecond();
        String prefix=part("{\"alg\":\"RS256\",\"typ\":\"JWT\"}")+"."+
                part("{\"iss\":\""+app+"\",\"iat\":"+(now-60)+",\"exp\":"+(now+480)+"}");
        try {
            var signer=Signature.getInstance("SHA256withRSA");
            signer.initSign(key);
            signer.update(prefix.getBytes(StandardCharsets.US_ASCII));
            return prefix+"."+Base64.getUrlEncoder().withoutPadding().encodeToString(signer.sign());
        } catch (GeneralSecurityException e) { throw new Failure(503); }
    }
    static long id(String value) {
        if (value!=null && value.matches("[1-9][0-9]{0,18}")) {
            try { return Long.parseLong(value); } catch (NumberFormatException ignored) { }
        }
        throw new Failure(400);
    }
    static long number(JsonNode n) {
        if (!n.isIntegralNumber() || !n.canConvertToLong() || n.asLong()<=0) throw new Failure(502);
        return n.asLong();
    }
    private static String field(JsonNode node,String name) {
        var f=node.path(name);
        if (!f.isString() || f.asString().isBlank()) throw new Failure(502);
        return f.asString();
    }
    private static boolean flag(JsonNode node,String name) {
        var f=node.path(name);
        if (!f.isBoolean()) throw new Failure(502);
        return f.asBoolean();
    }
    record Page(JsonNode data,boolean more) {
        @Override public String toString() { return "GitHub page"; }
    }
    Page request(String path,String bearer,String body) {
        for (int attempt=0;attempt<3;attempt++) {
            try {
                if (deadline.get()!=null && System.nanoTime()-deadline.get()>=0) throw new Failure(503);
                if (clock.instant().getEpochSecond()<blockedUntil) throw new Failure(429);
                var response=exchange.send(path,bearer,body);
                var headers=response.headers();
                int status=response.status();
                if (status==429 || (status==403 && (headers.firstValue("Retry-After").isPresent()
                        || headers.firstValue("X-RateLimit-Remaining").orElse("").equals("0")))) {
                    long now=clock.instant().getEpochSecond();
                    long delay=60;
                    try {
                        delay=Math.max(delay,Long.parseLong(headers.firstValue("Retry-After").orElse("0")));
                        delay=Math.max(delay,Long.parseLong(headers.firstValue("X-RateLimit-Reset").orElse("0"))-now);
                    } catch (NumberFormatException ignored) { /* conservative default */ }
                    blockedUntil=now+Math.min(delay,86400);
                    throw new Failure(429);
                }
                if (status==401 && !path.startsWith("/app/")) throw new Failure(502);
                if (status==401 || status==403 || status==404 || status==410) throw new Failure(403);
                if (status>=500 && attempt<2 && body==null) {
                    Thread.sleep(ThreadLocalRandom.current().nextLong(20,50)<<attempt);
                    continue;
                }
                String type=headers.firstValue("Content-Type").orElse("").split(";",2)[0].strip();
                if (!type.equalsIgnoreCase("application/json") && !type.equalsIgnoreCase("application/vnd.github+json"))
                    throw new Failure(502);
                if (status!=(body==null || path.equals("/graphql")?200:201) || response.bytes().length>2_097_152) throw new Failure(502);
                boolean next=false;
                for (String links:headers.allValues("Link")) for (String link:links.split(",")) {
                    if (!link.strip().startsWith("<https://api.github.com/")) throw new Failure(502);
                    var parts=link.strip().split(">;\\s*rel=",2);
                    if (parts.length!=2 || !parts[1].matches("\"(next|prev|first|last)\"")) throw new Failure(502);
                    var uri=URI.create(parts[0].substring(1));
                    if (!uri.getRawPath().equals(path.split("[?]",2)[0]) || uri.getFragment()!=null
                            || uri.getRawQuery()==null || uri.getRawQuery().contains("%")) throw new Failure(502);
                    if (parts[1].equals("\"next\"")) {
                        if (next || !path.contains("&page=")) throw new Failure(502);
                        int expected=Integer.parseInt(path.substring(path.lastIndexOf('=')+1))+1;
                        if (!Arrays.asList(uri.getRawQuery().split("&")).contains("page="+expected)) throw new Failure(502);
                        next=true;
                    }
                }
                return new Page(reader.readTree(response.bytes()),next);
            } catch (Failure f) { throw f; }
            catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new Failure(503); }
            catch (HttpTimeoutException | TimeoutException e) { throw new Failure(503); }
            catch (Exception invalid) { throw new Failure(502); }
        }
        throw new Failure(503);
    }
    private static void permissions(JsonNode data) {
        var p=data.path("permissions");
        if (!p.propertyNames().equals(Set.of("metadata","issues")) || !"read".equals(field(p,"metadata"))
                || !"read".equals(field(p,"issues"))) throw new Failure(403);
    }
    synchronized void invalidate(long installation) { tokens.remove(installation); }
    synchronized String token(long installation) {
        var cached=tokens.get(installation);
        if (cached!=null && cached.expires.isAfter(clock.instant().plusSeconds(60))) return cached.value;
        var data=request("/app/installations/"+installation+"/access_tokens",jwt(),
                "{\"permissions\":{\"issues\":\"read\",\"metadata\":\"read\"}}").data;
        permissions(data);
        var token=new Token(field(data,"token"),Instant.parse(field(data,"expires_at")));
        if (!token.expires.isAfter(clock.instant().plusSeconds(60)) || token.expires.isAfter(clock.instant().plusSeconds(3660)))
            throw new Failure(502);
        if (tokens.size()>=64) tokens.remove(tokens.keySet().iterator().next());
        tokens.put(installation,token);
        return token.value;
    }
    private List<JsonNode> pages(String path,String collection,long installation) {
        var rows=new LinkedHashMap<Long,JsonNode>();
        int expected=-1;
        for (int n=1;n<=10;n++) {
            var page=request(path+"per_page=100&page="+n,token(installation),null);
            if (collection!=null) {
                var count=page.data.path("total_count");
                if (!count.isIntegralNumber() || !count.canConvertToInt() || count.asInt()<0 || count.asInt()>1000
                        || expected>=0 && expected!=count.asInt()) throw new Failure(502);
                expected=count.asInt();
            }
            var items=collection==null?page.data:page.data.path(collection);
            if (!items.isArray() || items.size()>100) throw new Failure(502);
            for (var item:items) {
                var prior=rows.putIfAbsent(number(item.path("id")),item);
                if (prior!=null && !prior.equals(item)) throw new Failure(502);
            }
            if (!page.more) {
                if (expected>=0 && rows.size()!=expected) throw new Failure(502);
                return List.copyOf(rows.values());
            }
        }
        throw new Failure(502);
    }
    List<Map<String,Object>> snapshot(long installation,long owner,long subject) {
        if (!scans.tryAcquire()) throw new Failure(503);
        try {
            deadline.set(System.nanoTime()+TimeUnit.SECONDS.toNanos(75));
            var info=request("/app/installations/"+installation,jwt(),null).data;
            if (number(info.path("id"))!=installation || number(info.path("account").path("id"))!=owner
                    || !info.path("suspended_at").isNull() || !"selected".equals(field(info,"repository_selection"))
                    || number(info.path("app_id"))!=Long.parseLong(app)) throw new Failure(403);
            // Installation may include B11 reads. Mirror tokens still require exactly the original two.
            var granted=info.path("permissions");
            if (!Set.of("metadata","issues","pull_requests","checks","statuses").containsAll(granted.propertyNames())
                    || !granted.has("metadata") || !granted.has("issues")
                    || granted.propertyNames().stream().anyMatch(k->!"read".equals(field(granted,k)))) throw new Failure(403);
            var user=request("/user/"+subject,token(installation),null).data;
            String login=field(user,"login");
            if (!login.matches("[a-zA-Z0-9-]{1,39}") || number(user.path("id"))!=subject) throw new Failure(403);
            var results=new ArrayList<Map<String,Object>>();
            boolean lost=false;
            int budget=5000;
            for (var ref:pages("/installation/repositories?","repositories",installation)) {
                if (flag(ref,"private")) continue;
                long repoId=number(ref.path("id"));
                var repo=request("/repositories/"+repoId,token(installation),null).data;
                if (number(repo.path("id"))!=repoId) throw new Failure(502);
                if (number(repo.path("owner").path("id"))!=owner) { lost=true; continue; }
                if (flag(repo,"private") || flag(repo,"archived") || flag(repo,"disabled")
                        || !"public".equals(field(repo,"visibility"))) continue;
                String name=field(repo,"full_name");
                if (!name.matches("[a-zA-Z0-9-]{1,39}/[a-zA-Z0-9_.-]{1,100}") || name.endsWith("/.") || name.endsWith("/.."))
                    throw new Failure(502);
                String path="/repos/"+name;
                var permission=request(path+"/collaborators/"+login+"/permission",token(installation),null).data;
                if (number(permission.path("user").path("id"))!=subject || !"admin".equals(field(permission,"permission"))) {
                    lost=true;
                    continue;
                }
                var issues=new ArrayList<Map<String,Object>>();
                for (var i:pages(path+"/issues?state=all&",null,installation)) {
                    if (i.has("pull_request")) continue;
                    if (--budget<0 || field(i,"title").length()>1024 || !Set.of("open","closed").contains(field(i,"state")))
                        throw new Failure(502);
                    if (!field(i,"repository_url").equals("https://api.github.com"+path)) throw new Failure(502);
                    issues.add(Map.of("id",number(i.path("id")),"number",number(i.path("number")),
                        "title",field(i,"title"),"state",field(i,"state"),"updated",Instant.parse(field(i,"updated_at")).toString()));
                }
                var finalRepo=request(path,token(installation),null).data;
                if (number(finalRepo.path("id"))!=repoId || number(finalRepo.path("owner").path("id"))!=owner
                        || flag(finalRepo,"private") || flag(finalRepo,"archived") || flag(finalRepo,"disabled")
                        || !"public".equals(field(finalRepo,"visibility")) || !name.equals(field(finalRepo,"full_name"))) {
                    lost=true;
                    continue;
                }
                results.add(Map.of("id",repoId,"name",name,"issues",issues,"cursor",clock.instant().toString()));
            }
            if (lost && results.isEmpty()) throw new Failure(403);
            if (System.nanoTime()-deadline.get()>=0) throw new Failure(503);
            return results;
        } catch (Failure f) { invalidate(installation); throw f; }
        catch (RuntimeException e) { invalidate(installation); throw new Failure(502); }
        finally { deadline.remove(); scans.release(); }
    }
}
