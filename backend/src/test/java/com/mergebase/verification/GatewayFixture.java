package com.mergebase.verification;

import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jwt.*;
import java.net.URI;
import java.net.http.*;
import java.security.*;
import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;

/** Test issuer signs real JWTs offline. This class is never shipped. */
public final class GatewayFixture {
    public static final String ORIGIN="https://127.0.0.1:3443",ISSUER="https://gateway.example.invalid";
    public static final String START="/admin/challenges",SESSION="/admin/session",EXIT="/admin/logout";
    public static final String RETURN="{\"returnPath\":\"/admin\"}",CONFIRM="{\"confirmed\":true}";
    private static final KeyPair KEYS=keys(), REPLACEMENT=keys();
    private final JdbcTemplate sql;
    private final HttpClient client;
    private final String base;
    private final ObjectMapper mapper;

    public GatewayFixture(JdbcTemplate sql,HttpClient client,String base,ObjectMapper mapper) {
        this.sql=sql;
        this.client=client;
        this.base=base;
        this.mapper=mapper;
    }

    static KeyPair keys() {
        try {
            var gen=KeyPairGenerator.getInstance("RSA");
            gen.initialize(2048);
            return gen.generateKeyPair();
        } catch (GeneralSecurityException failure) { throw new IllegalStateException(); }
    }

    public static Map<String,Object> properties() {
        return properties(false);
    }

    static Map<String,Object> properties(boolean rotated) {
        return Map.of("MB_STAFF_ENABLED","true","MB_STAFF_ORIGIN",ORIGIN,"MB_STAFF_ISSUER",ISSUER,
                "MB_STAFF_PUBLIC_KEY",Base64.getEncoder().encodeToString((rotated?REPLACEMENT:KEYS).getPublic().getEncoded()));
    }

    public record Account(String subject,UUID enrollment,UUID id) {}
    public record Browser(String cookies,String csrf) {
        public String toString() { return "Test browser"; }
    }
    public record Challenge(UUID id,String nonce) {
        public String toString() { return "Test challenge"; }
    }

    public UUID manage(String task,Account account,String role,long epoch) {
        return sql.queryForObject("SELECT test_manage(?,?,?,?,?)",UUID.class,task,account.subject(),account.enrollment(),role,epoch);
    }

    public Account provision(String label) {
        var a=new Account("fixture."+UUID.randomUUID(),UUID.randomUUID(),null);
        return new Account(a.subject,a.enrollment,manage("provision",a,label,0));
    }

    public Account active(String label) {
        var a=provision(label);
        manage("activate",a,null,1);
        return a;
    }

    public static String decision(Account a,UUID person,UUID sid,String purpose,UUID key,String command,
                                  int age,String hold) throws Exception {
        Instant now=Instant.now();
        var claims=new JWTClaimsSet.Builder().issuer(ISSUER).subject(a.subject).audience(ORIGIN)
                .issueTime(Date.from(now)).expirationTime(Date.from(now.plusSeconds(50)))
                .claim("enrollment",a.enrollment.toString()).claim("purpose","b12."+purpose)
                .claim("sid",sid.toString()).claim("person",person.toString()).claim("assurance","synthetic")
                .claim("command",command).claim("acr","phishing-resistant-mfa")
                .claim("auth_time",now.minusSeconds(age).getEpochSecond()).jwtID(key.toString());
        if (hold!=null) claims.claim("hold",hold);
        var jwt=new SignedJWT(new JWSHeader(JWSAlgorithm.RS256),claims.build());
        jwt.sign(new RSASSASigner(KEYS.getPrivate()));
        return jwt.serialize();
    }

    static String signed(Account a,Challenge c,UUID binding,String mode) throws Exception {
        Instant now=Instant.now();
        var claims=new JWTClaimsSet.Builder().issuer(ISSUER).subject(a.subject)
                .audience(mode.equals("audience")?"https://other.invalid":ORIGIN)
                .issueTime(Date.from(now.minusSeconds(1))).expirationTime(Date.from(now.plusSeconds(mode.equals("expired")?-1:50)))
                .claim("enrollment",a.enrollment.toString()).claim("purpose",c==null?"staff":"mfa")
                .jwtID(binding.toString()).claim("role","Restricted Superadmin");
        if (c!=null) claims.claim("staff_jti",binding.toString()).claim("challenge",c.id.toString())
                .claim("nonce",c.nonce).claim("acr",mode.equals("weak")?"password":"phishing-resistant-mfa")
                .claim("auth_time",now.minusSeconds(mode.equals("stale")?400:0).getEpochSecond())
                .issueTime(Date.from(now));
        switch(mode) {
            case "issuer" -> claims.issuer("https://other.invalid");
            case "noIssuer" -> claims.issuer(null);
            case "noAudience" -> claims.audience(List.of());
            case "multiple" -> claims.audience(List.of(ORIGIN,ISSUER));
            case "long" -> claims.expirationTime(Date.from(now.plusSeconds(301)));
            case "future" -> claims.issueTime(Date.from(now.plusSeconds(10)));
            case "nbf" -> claims.notBeforeTime(Date.from(now.plusSeconds(10)));
            case "purpose" -> claims.claim("purpose","participant");
            case "ordinary" -> claims.claim("acr","mfa").claim("mfa",true);
            case "missing" -> claims.claim("acr",null);
        }
        var header=new JWSHeader.Builder(mode.equals("algorithm")?JWSAlgorithm.RS512:JWSAlgorithm.RS256)
                .type(JOSEObjectType.JWT);
        if (mode.equals("kid")) header.keyID("unknown");
        String json=claims.build().toString();
        if (mode.equals("duplicate")) json="{\"purpose\":\"staff\","+json.substring(1);
        if (mode.equals("numeric")) json=json.replaceFirst("\"iat\":[0-9]+","\"iat\":1.5");
        var jwt=new JWSObject(header.build(),new Payload(json));
        jwt.sign(new RSASSASigner((mode.equals("forged")?keys():mode.equals("new")?REPLACEMENT:KEYS).getPrivate()));
        String raw=jwt.serialize();
        int dot=raw.indexOf('.'),last=raw.lastIndexOf('.');
        var encoder=Base64.getUrlEncoder().withoutPadding();
        return switch (mode) {
            case "truncated" -> raw.substring(0,raw.length()-4);
            case "unsigned" -> raw.substring(0,last+1);
            case "header","duplicateHeader" -> encoder.encodeToString((mode.equals("header")?
                    "{\"alg\":\"RS256\"}":"{\"alg\":\"RS256\",\"alg\":\"RS256\"}").getBytes(java.nio.charset.StandardCharsets.UTF_8))
                    +raw.substring(dot);
            case "payload" -> raw.substring(0,dot+1)+encoder.encodeToString(json.replace(a.subject,"fixture.changed")
                    .getBytes(java.nio.charset.StandardCharsets.UTF_8))+raw.substring(last);
            default -> raw;
        };
    }

    public HttpResponse<String> send(String path,String cookies,String body,String... headers) throws Exception {
        var req=HttpRequest.newBuilder(URI.create(base+path)).timeout(Duration.ofSeconds(10));
        if (cookies!=null) req.header("Cookie",cookies);
        if (headers.length>0) req.headers(headers);
        if (body!=null) req.header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(body));
        var r=client.send(req.build(),HttpResponse.BodyHandlers.ofString());
        UUID.fromString(header(r,"X-Correlation-ID"));
        return r;
    }
    public static String header(HttpResponse<String> r,String name) {
        return r.headers().firstValue(name).orElseThrow();
    }
    public static void status(HttpResponse<String> r,int expected) {
        assertThat(r.statusCode()).isEqualTo(expected);
        if (expected>=400) assertThat(r.body().contains(header(r,"X-Correlation-ID"))).isTrue();
    }

    public HttpResponse<String> post(Browser b,String path,String body,UUID key) throws Exception {
        return send(path,b.cookies,body,"Origin",ORIGIN,"X-CSRF-Token",b.csrf,"Idempotency-Key",key.toString());
    }
    public HttpResponse<String> post(Browser b,String path,String body) throws Exception {
        return post(b,path,body,UUID.randomUUID());
    }
    public Browser bootstrap(Account a,UUID binding,Browser old) throws Exception {
        String cookies="__Host-staff="+signed(a,null,binding,"ok")+(old==null?"":"; "+old.cookies);
        var r=send(SESSION,cookies,null);
        status(r,old==null?401:200);
        return new Browser(cookies,header(r,old==null?"X-CSRF-Token":"X-Staff-CSRF-Token"));
    }

    public Challenge begin(Browser staff,UUID key) throws Exception {
        var r=post(staff,START,RETURN,key);
        status(r,200);
        var url=URI.create(mapper.readTree(r.body()).get("url").asString());
        assertThat(url.getHost()).isEqualTo("gateway.example.invalid");
        var parts=url.getQuery().split("&");
        return new Challenge(UUID.fromString(parts[0].split("=")[1]),parts[1].split("=")[1]);
    }

    public String proof(Account account,Challenge c,UUID binding,String mode) throws Exception {
        return "{\"challengeId\":\""+c.id+"\",\"assertion\":\""+signed(account,c,binding,mode)+"\"}";
    }

    public Browser issued(HttpResponse<String> r) {
        status(r,200);
        String raw=header(r,"Set-Cookie");
        assertThat(raw.startsWith("__Host-ops=") && raw.contains("Secure") && raw.contains("HttpOnly")
                && raw.contains("Path=/") && raw.contains("SameSite=Strict") && !raw.contains("Domain")).isTrue();
        var pair=raw.split(";")[0];
        assertThat(pair.split("=")[1].matches("[A-Za-z0-9_-]{43}")).isTrue();
        return new Browser(pair,header(r,"X-CSRF-Token"));
    }

    public Browser login(Account account) throws Exception {
        UUID binding=UUID.randomUUID();
        var staff=bootstrap(account,binding,null);
        var challenge=begin(staff,UUID.randomUUID());
        return issued(post(staff,SESSION,proof(account,challenge,binding,"ok")));
    }
}
