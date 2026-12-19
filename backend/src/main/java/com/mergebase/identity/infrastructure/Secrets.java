package com.mergebase.identity.infrastructure;

import java.nio.ByteBuffer;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import org.springframework.stereotype.Component;

@Component
final class Secrets {
    private final SecureRandom random=new SecureRandom();
    private final byte[] master;

    Secrets(IdentityConfig config) {
        master=(config.proof.isEmpty()?nonce():config.proof).getBytes(UTF_8);
    }

    private byte[] bytes(int size) {
        byte[] data=new byte[size];
        random.nextBytes(data);
        return data;
    }

    private static String encode(byte[] data) { return Base64.getUrlEncoder().withoutPadding().encodeToString(data); }
    String nonce() { return encode(bytes(32)); }

    static String digest(String text) {
        try { return encode(MessageDigest.getInstance("SHA-256").digest(text.getBytes(UTF_8))); }
        catch (GeneralSecurityException impossible) { throw new IllegalStateException(); }
    }

    private byte[] derive(String purpose) {
        try {
            var mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(master,"HmacSHA256"));
            return mac.doFinal(purpose.getBytes(UTF_8));
        } catch (GeneralSecurityException impossible) { throw new IllegalStateException(); }
    }

    String csrf(String binding) { return encode(derive("csrf:"+binding)); }

    byte[] seal(String binding,String data) {
        byte[] iv=bytes(12);
        byte[] encrypted=transform(Cipher.ENCRYPT_MODE,binding,iv,data.getBytes(UTF_8));
        return ByteBuffer.allocate(iv.length+encrypted.length).put(iv).put(encrypted).array();
    }

    String open(String binding,byte[] data) {
        return new String(transform(Cipher.DECRYPT_MODE,binding,Arrays.copyOf(data,12),
                Arrays.copyOfRange(data,12,data.length)),UTF_8);
    }

    private byte[] transform(int mode,String binding,byte[] iv,byte[] data) {
        try {
            var cipher=Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(mode,new SecretKeySpec(derive("oauth.github.v1"),"AES"),new GCMParameterSpec(128,iv));
            cipher.updateAAD(binding.getBytes(UTF_8));
            return cipher.doFinal(data);
        } catch (GeneralSecurityException failure) { throw new com.mergebase.identity.application.Identity.Failure(403); }
    }
}
