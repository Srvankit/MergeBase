package com.mergebase.repositories.infrastructure;

import com.mergebase.repositories.application.Repositories.Failure;
import java.nio.ByteBuffer;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import org.springframework.core.env.Environment;
import tools.jackson.databind.*;
import static java.nio.charset.StandardCharsets.UTF_8;

final class DeliveryVault {
    private final List<byte[]> signing=new ArrayList<>();
    private final Map<Integer,byte[]> keys=new TreeMap<>();
    private final ObjectReader reader;
    final int current;
    DeliveryVault(Environment env,ObjectMapper mapper) {
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
        var seen=new HashSet<String>();
        for (var name:List.of("MB_OPERATOR_PROOF","MB_IDENTITY_PROOF","MB_DB_PASSWORD","MB_COMPANY_CURSOR_KEY","MB_GITHUB_CLIENT_SECRET"))
            seen.add(env.getProperty(name));
        try {
            for (String value:env.getRequiredProperty("MB_GH_HOOK_KEYS").split(",",-1)) {
                if (!seen.add(value) || signing.size()>=2) throw new IllegalArgumentException();
                signing.add(decode(value));
            }
            for (String entry:env.getRequiredProperty("MB_GH_ROUTE_KEYS").split(",",-1)) {
                String[] pair=entry.split(":",-1);
                int id=Integer.parseInt(pair[0]);
                if (id<1 || pair.length!=2 || !seen.add(pair[1]) || keys.put(id,decode(pair[1]))!=null)
                    throw new IllegalArgumentException();
            }
            current=Collections.max(keys.keySet());
        } catch (RuntimeException e) { throw new IllegalStateException("Invalid GitHub delivery configuration"); }
    }
    private byte[] decode(String value) {
        byte[] bytes=Base64.getDecoder().decode(value);
        if (bytes.length!=32 || !Base64.getEncoder().encodeToString(bytes).equals(value)) throw new IllegalArgumentException();
        return bytes;
    }
    record Hint(long installation,long repository,long owner,String event) {}
    Hint verify(String signature,String event,byte[] body) {
        if (body.length>262144) throw new Failure(413);
        if (signature==null || !signature.matches("sha256=[0-9a-f]{64}")) throw new Failure(401);
        try {
            boolean verified=false;
            var supplied=HexFormat.of().parseHex(signature.substring(7));
            for (byte[] secret:signing) {
                Mac mac=Mac.getInstance("HmacSHA256");
                mac.init(new SecretKeySpec(secret,"HmacSHA256"));
                verified|=MessageDigest.isEqual(mac.doFinal(body),supplied);
            }
            if (!verified) throw new Failure(401);
        } catch (GeneralSecurityException e) { throw new Failure(503); }
        try {
            var data=reader.readTree(body);
            if (!Set.of("installation","installation_repositories","repository","issues").contains(event)
                    || !data.path("action").isString() || data.path("action").asString().isBlank()) throw new Failure(400);
            Set<String> actions=switch(event) {
                case "installation" -> Set.of("created","deleted","suspend","unsuspend","new_permissions_accepted");
                case "installation_repositories" -> Set.of("added","removed");
                case "repository" -> Set.of("created","edited","archived","unarchived","deleted","privatized",
                        "publicized","renamed","transferred");
                default -> Set.of("opened","edited","closed","reopened","deleted","transferred","assigned",
                        "unassigned","labeled","unlabeled","locked","unlocked","milestoned","demilestoned","pinned","unpinned");
            };
            if (!actions.contains(data.path("action").asString())) throw new Failure(400);
            long id=GitHubApp.number(data.path("installation").path("id"));
            long owner;
            if ("issues".equals(event)) GitHubApp.number(data.path("issue").path("id"));
            if (!event.startsWith("installation")) {
                owner=GitHubApp.number(data.path("repository").path("owner").path("id"));
            } else {
                owner=GitHubApp.number(data.path("installation").path("account").path("id"));
            }
            if ("installation_repositories".equals(event) && !data.path("repositories_added").isArray()
                    && !data.path("repositories_removed").isArray()) throw new Failure(400);
            return new Hint(id,event.startsWith("installation")?0:GitHubApp.number(data.path("repository").path("id")),owner,event);
        } catch (RuntimeException e) { throw new Failure(400); }
    }
    static byte[] digest(byte[] body) {
        try { return MessageDigest.getInstance("SHA-256").digest(body); }
        catch (GeneralSecurityException e) { throw new Failure(503); }
    }
    private Cipher cipher(int mode,int version,byte[] iv,UUID id,String digest,String event) throws GeneralSecurityException {
        Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(mode,new SecretKeySpec(keys.get(version),"AES"),new GCMParameterSpec(128,iv));
        cipher.updateAAD(("github:v1:"+version+":"+id+":"+digest+":"+event).getBytes(UTF_8));
        return cipher;
    }
    byte[] seal(UUID id,String digest,Hint hint,long sequence) {
        try {
            var iv=ByteBuffer.allocate(12).putInt(current).putLong(sequence).array();
            var raw=ByteBuffer.allocate(16).putLong(hint.installation()).putLong(hint.repository()).array();
            return ByteBuffer.allocate(44).put(iv).put(cipher(Cipher.ENCRYPT_MODE,current,iv,id,digest,hint.event()).doFinal(raw)).array();
        } catch (GeneralSecurityException e) { throw new Failure(503); }
    }
    Hint open(UUID id,String digest,int version,byte[] bytes,String event) {
        if (bytes==null || bytes.length!=44 || !keys.containsKey(version)) throw new Failure(503);
        try {
            var plain=ByteBuffer.wrap(cipher(Cipher.DECRYPT_MODE,version,Arrays.copyOf(bytes,12),id,digest,event).doFinal(bytes,12,32));
            return new Hint(plain.getLong(),plain.getLong(),0,event);
        } catch (Exception e) { throw new Failure(503); }
    }
}
