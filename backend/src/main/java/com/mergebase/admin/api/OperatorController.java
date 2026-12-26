package com.mergebase.admin.api;

import com.mergebase.admin.application.StaffAccess;
import com.mergebase.admin.application.StaffAccess.Denied;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1/admin")
final class OperatorController {
    private final StaffAccess access;
    private final ObjectReader reader;

    OperatorController(StaffAccess access,ObjectMapper mapper) {
        this.access=access;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static String token(HttpServletRequest req) { return (String)req.getAttribute("opsToken"); }
    private static String staff(HttpServletRequest req) { return (String)req.getAttribute("staffCookie"); }
    private static UUID correlation(HttpServletRequest req) {
        return UUID.fromString((String)req.getAttribute("X-Correlation-ID"));
    }
    private static UUID uuid(String value) {
        if (value==null || !value.matches("(?i)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"))
            throw new Denied(400);
        return UUID.fromString(value);
    }
    private static UUID key(HttpServletRequest req) {
        var values=Collections.list(req.getHeaders("Idempotency-Key"));
        if (values.size()!=1) throw new Denied(400);
        return uuid(values.getFirst());
    }

    private JsonNode body(HttpServletRequest req,int size) throws IOException {
        if (req.getContentType()==null || !req.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"))
            throw new Denied(400);
        var bytes=req.getInputStream().readNBytes(4097);
        if (bytes.length>4096) throw new Denied(413);
        try {
            JsonNode node=reader.readTree(bytes);
            if (node!=null && node.isObject() && node.size()==size) return node;
        } catch (tools.jackson.core.JacksonException invalid) { }
        throw new Denied(400);
    }

    @GetMapping("/session")
    ResponseEntity<?> session(HttpServletRequest req) {
        var principal=access.read(token(req),null,correlation(req));
        return ResponseEntity.ok().eTag("\""+principal.epoch()+"\"").body(principal.operator());
    }

    @PostMapping("/challenges")
    ResponseEntity<?> challenge(HttpServletRequest req) throws IOException {
        var path=body(req,1).path("returnPath");
        if (!path.isString()) throw new Denied(400);
        try {
            var redirect=access.challenge(staff(req),token(req),path.asString(),key(req),correlation(req));
            return ResponseEntity.ok().eTag("\""+key(req)+"\"").body(redirect);
        } catch (Denied failure) {
            access.denied(correlation(req));
            throw failure;
        }
    }

    @PostMapping("/session")
    ResponseEntity<?> verify(HttpServletRequest req) throws IOException {
        var input=body(req,2);
        var cid=uuid(input.path("challengeId").asString(""));
        var assertion=input.path("assertion");
        try {
            var issued=access.verify(staff(req),token(req),cid,
                    assertion.isString()?assertion.asString():"",key(req),correlation(req));
            return ResponseEntity.ok().header("Set-Cookie",cookie(issued.credential()))
                    .header("X-CSRF-Token",access.sessionCsrf(issued.credential()))
                    .eTag("\""+key(req)+"\"").body(issued.operator());
        } catch (Denied failure) {
            access.denied(correlation(req));
            throw failure;
        }
    }

    private static String cookie(String token) {
        return ResponseCookie.from("__Host-ops",token).secure(true).httpOnly(true)
                .path("/").sameSite("Strict").maxAge(token.isEmpty()?0:-1).build().toString();
    }

    @PostMapping("/logout")
    ResponseEntity<?> logout(HttpServletRequest req) throws IOException {
        var confirmed=body(req,1).path("confirmed");
        if (!confirmed.isBoolean() || !confirmed.asBoolean()) throw new Denied(400);
        var receipt=access.logout(token(req),key(req),correlation(req));
        return ResponseEntity.ok().header("Set-Cookie",cookie("")).eTag("\""+receipt.id()+"\"").body(receipt);
    }

    @PostMapping({"/settlements/{id}/authorization","/disputes/{id}/acknowledgements"})
    ResponseEntity<?> financial(HttpServletRequest req,@PathVariable String id) throws IOException {
        var proofs=Collections.list(req.getHeaders("X-Decision-Proof"));
        if (proofs.size()!=1) throw new Denied(403);
        var tags=Collections.list(req.getHeaders("If-Match"));
        if (tags.size()!=1 || !tags.getFirst().matches("\"[a-f0-9]{64}\"")) throw new Denied(400);
        var n=body(req,2);
        if (!n.path("reason").isString() || n.get("reason").asString().isBlank()
                || n.get("reason").asString().length()>2000 || !n.path("confirmed").isBoolean()
                || !n.get("confirmed").asBoolean()) throw new Denied(400);
        String action=req.getRequestURI().endsWith("/authorization")?"reserve":"acknowledge";
        var receipt=access.financial(token(req),action,uuid(id),n.get("reason").asString(),tags.getFirst(),
                key(req),correlation(req),proofs.getFirst());
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag("\""+receipt.id()+"\"").body(receipt);
    }

    @PostMapping("/reviews")
    ResponseEntity<?> inspect(HttpServletRequest req) throws IOException {
        var tags=Collections.list(req.getHeaders("If-Match"));
        if (tags.size()!=1) throw new Denied(403);
        var input=body(req,4);
        String area=input.path("area").asString("");
        String reason=input.path("reason").asString("");
        if (!Set.of("users","repositories","bounties","verification").contains(area)
                || !input.path("reason").isString() || reason.isBlank() || reason.length()>2000
                || !input.path("confirmed").isBoolean() || !input.get("confirmed").asBoolean()
                || !input.path("targetId").isString()) throw new Denied(400);
        var receipt=access.inspect(token(req),area,uuid(input.get("targetId").asString()),reason,tags.getFirst(),
                key(req),correlation(req));
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag(receipt.id().toString()).body(receipt);
    }

    @GetMapping("/reports/{area}")
    ResponseEntity<?> report(HttpServletRequest req,@PathVariable String area) {
        UUID target=null;
        if (req.getQueryString()!=null) {
            if (!req.getQueryString().matches("targetId=[a-fA-F0-9-]{36}")) throw new Denied(400);
            target=uuid(req.getParameter("targetId"));
        }
        access.read(token(req),area,correlation(req));
        var items=access.reports(token(req),area,target);
        String revision=UUID.nameUUIDFromBytes((area+items).getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag("\""+revision+"\"").body(Map.of("items",items));
    }
}
