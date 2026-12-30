package com.mergebase.foundation;

import java.io.*;
import java.security.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static java.nio.charset.StandardCharsets.UTF_8;

class ManagedSignatureTest {
    @Test void bindsAllFieldsAndRejectsRevocation() throws Exception {
        var pair=KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        var keys=Map.of("site:participant:v1",pair.getPublic());
        var api="https://example.onrender.com";
        var path="/api/v1/session?x=1";
        var headers=Map.of("cookie","__Host-mb=session","x-csrf-token","token");
        long now=1800000000L;
        String nonce=Base64.getUrlEncoder().withoutPadding().encodeToString(new byte[32]);
        byte[] body="{}".getBytes(UTF_8);
        var bytes=new ByteArrayOutputStream();
        var data=new DataOutputStream(bytes);
        for(String v:new String[]{"MB1","staging",api,"site","participant","v1",Long.toString(now),nonce,"POST",path,
                HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(body)),
                null,null,"token",null,null,null,null,null,"__Host-mb=session"}){
            data.writeInt(v==null?-1:v.length());
            if(v!=null)data.write(v.getBytes(UTF_8));
        }
        var signer=Signature.getInstance("Ed25519");
        signer.initSign(pair.getPrivate());
        signer.update(bytes.toByteArray());
        String token="site.participant.v1."+now+"."+nonce+"."+Base64.getUrlEncoder().withoutPadding().encodeToString(signer.sign());
        assertTrue(ManagedIngress.verify(keys,api,token,"POST",path,headers,body,now).fresh(now+30));
        for(String invalid:List.of(token.replace("site","other"),token.replace("participant","staff"),token.replace("v1","v2"),""))
            assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,invalid,"POST",path,headers,body,now));
        for(long clock:List.of(now+31,now-31))
            assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,token,"POST",path,headers,body,clock));
        assertThrows(SecurityException.class,()->ManagedIngress.verify(Map.of(),api,token,"POST",path,headers,body,now));
        assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,token,"GET",path,headers,body,now));
        assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,token,"POST",path+"2",headers,body,now));
        assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,token,"POST",path,Map.of(),body,now));
        assertThrows(SecurityException.class,()->ManagedIngress.verify(keys,api,token,"POST",path,headers,new byte[0],now));
    }
}
