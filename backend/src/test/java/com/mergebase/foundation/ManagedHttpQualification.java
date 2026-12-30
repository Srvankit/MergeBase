package com.mergebase.foundation;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.*;
import static org.junit.jupiter.api.Assertions.*;
import static java.nio.charset.StandardCharsets.UTF_8;

/** Explicit -Ingress rehearsal. No hosted credentials, accounts or live server. */
class ManagedHttpQualification {
    private static MockHttpServletRequest request(String proof,String body) {
        var req=new MockHttpServletRequest("POST","/api/v1/session/end");
        req.addHeader("Host","api.invalid");
        req.addHeader("Content-Type","application/json");
        req.addHeader("Origin","https://participant.invalid");
        req.addHeader("X-CSRF-Token","test");
        req.addHeader("Cookie","__Host-mb=test");
        if(proof!=null) req.addHeader("X-MB-Envelope",proof);
        req.setContent(body.getBytes(UTF_8));
        return req;
    }
    private static void blocked(ManagedIngress filter,MockHttpServletRequest request,int status) throws Exception {
        var response=new MockHttpServletResponse();
        filter.doFilter(request,response,(req,res)->fail("Unexpected dispatch"));
        assertEquals(status,response.getStatus());
        assertEquals("no-store",response.getHeader("Cache-Control"));
    }
    @Test void signedNodeRequestReachesApplicationOnce() throws Exception {
        String token=System.getenv("D02_PROBE");
        assertNotNull(token);
        var pool=Database.open("test",System.getenv(),false,2,3000);
        var filter=new ManagedIngress(pool);
        try(pool) {
            blocked(filter,request(null,"{}"),403);
            blocked(filter,request(token,"[]"),403);
            var changed=request(token,"{}");
            changed.addHeader("X-CSRF-Token","other");
            blocked(filter,changed,403);
            var direct=new MockHttpServletRequest("GET","/actuator/health");
            direct.addHeader("Host","api.invalid");
            blocked(filter,direct,403);
            var response=new MockHttpServletResponse();
            filter.doFilter(request(token,"{}"),response,(req,res)->{
                assertEquals("{}",new String(req.getInputStream().readAllBytes(),UTF_8));
                // Application remains free to deny the simulated session.
                response.setStatus(401);
            });
            assertEquals(401,response.getStatus());
            blocked(new ManagedIngress(pool),request(token,"{}"),403);
        }
        blocked(filter,request(token,"{}"),503);
    }
}
