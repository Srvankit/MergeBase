package com.mergebase.finance.api;

import com.mergebase.finance.application.Finance;
import com.mergebase.finance.application.Finance.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class FinanceController {
    private final Finance service;
    private final ObjectReader reader;

    FinanceController(Finance service,ObjectMapper mapper) {
        this.service=service;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static ResponseEntity<?> response(View view,int status) {
        return ResponseEntity.status(status).header("X-MergeBase-Simulation","payment-sim").header("Cache-Control","no-store").eTag(view.tag()).body(view.body());
    }

    private static String token(HttpServletRequest req) {
        return (String)req.getAttribute("participantToken");
    }

    private static UUID uuid(String raw) {
        try {
            UUID id=UUID.fromString(raw);
            if (id.toString().equalsIgnoreCase(raw)) return id;
        } catch (IllegalArgumentException invalid) { }
        throw new Failure(400);
    }

    private static String header(HttpServletRequest req,String name) {
        var values=Collections.list(req.getHeaders(name));
        if (values.size()!=1 || values.getFirst().length()>2000) throw new Failure(400);
        return values.getFirst();
    }

    @GetMapping({"/me/projects","/me/transactions"})
    ResponseEntity<?> list(HttpServletRequest req) {
        if (req.getQueryString()!=null && req.getQueryString().length()>4096) throw new Failure(400);
        var fields=new HashMap<String,String>();
        req.getParameterMap().forEach((k,v)->{
            if (v.length!=1 || !Set.of("q","limit","sort","filter","cursor").contains(k)) throw new Failure(400);
            fields.put(k,v[0]);
        });
        return response(service.read(token(req),req.getRequestURI().endsWith("/projects")?"projects":"transactions",null,fields),200);
    }

    private static UUID trace(HttpServletRequest r) { return UUID.fromString((String)r.getAttribute("X-Correlation-ID")); }
    private static byte[] raw(HttpServletRequest r) throws IOException {
        if (r.getQueryString()!=null || r.getContentType()==null
            || !r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?")) throw new Failure(400);
        var bytes=r.getInputStream().readNBytes(4097);
        if (bytes.length>4096) throw new Failure(413);
        return bytes;
    }
    @PostMapping("/proposals/{id}/funding")
    ResponseEntity<?> fund(HttpServletRequest r,@PathVariable String id) throws IOException {
        JsonNode n;
        try { n=reader.readTree(raw(r)); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        if (n==null || !n.isObject() || n.size()!=2 || !n.path("confirmed").isBoolean()
                || !n.get("confirmed").asBoolean() || !n.path("edition").isIntegralNumber()
                || !n.get("edition").canConvertToInt()) throw new Failure(400);
        return response(service.fund(token(r),uuid(id),n.get("edition").asInt(),header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),trace(r)),202);
    }
    @GetMapping("/funding/{id}")
    ResponseEntity<?> receipt(HttpServletRequest r,@PathVariable String id) {
        return response(service.read(token(r),"receipt",uuid(id),Map.of()),200);
    }
    @PostMapping("/hooks/payments")
    ResponseEntity<?> event(HttpServletRequest r) throws IOException {
        if (r.getHeader("Provider-Signature")==null || r.getHeader("Provider-Delivery")==null) throw new Failure(401);
        return response(service.delivery(uuid(header(r,"Provider-Delivery")),header(r,"Provider-Signature"),raw(r),trace(r)),202);
    }
}
