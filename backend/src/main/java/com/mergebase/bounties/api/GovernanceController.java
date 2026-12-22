package com.mergebase.bounties.api;

import com.mergebase.bounties.application.Governance;
import com.mergebase.bounties.application.Governance.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class GovernanceController {
    private final Governance service;
    private final ObjectReader reader;
    private final ObjectMapper mapper;

    GovernanceController(Governance service,ObjectMapper mapper) {
        this.service=service;
        this.mapper=mapper;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static ResponseEntity<?> response(View view) {
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag(view.tag()).body(view.body());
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

    @GetMapping({"/me/drafts","/me/proposals"})
    ResponseEntity<?> list(HttpServletRequest req) {
        if (req.getQueryString()!=null && req.getQueryString().length()>4096) throw new Failure(400);
        var fields=new HashMap<String,String>();
        req.getParameterMap().forEach((k,v)->{
            if (v.length!=1 || !Set.of("q","limit","sort","filter","cursor").contains(k)) throw new Failure(400);
            fields.put(k,v[0]);
        });
        return response(service.page(token(req),req.getRequestURI().endsWith("/drafts")?"drafts":"proposals",fields));
    }

    @GetMapping("/proposals/{id}/consent")
    ResponseEntity<?> review(@PathVariable String id,HttpServletRequest req) {
        return response(service.review(token(req),uuid(id)));
    }

    @PostMapping("/me/drafts")
    ResponseEntity<?> save(HttpServletRequest req) throws IOException { return write(req,"save",null); }

    @PostMapping("/me/drafts/{id}/discard")
    ResponseEntity<?> discard(@PathVariable String id,HttpServletRequest req) throws IOException {
        return write(req,"discard",uuid(id));
    }

    @PostMapping("/proposals")
    ResponseEntity<?> submit(HttpServletRequest req) throws IOException { return write(req,"submit",null); }

    @PostMapping("/proposals/{id}/consent")
    ResponseEntity<?> decide(@PathVariable String id,HttpServletRequest req) throws IOException {
        return write(req,"decide",uuid(id));
    }

    private ResponseEntity<?> write(HttpServletRequest req,String op,UUID id) throws IOException {
        if (req.getQueryString()!=null || req.getContentType()==null
                || !req.getContentType().matches("(?i)application/json( *; *charset=utf-8)?")) throw new Failure(400);
        var bytes=req.getInputStream().readNBytes(262145);
        if (bytes.length>262144) throw new Failure(413);
        Map<String,Object> fields;
        try {
            JsonNode tree=reader.readTree(bytes);
            if (tree==null || !tree.isObject()) throw new Failure(400);
            fields=mapper.convertValue(tree,new tools.jackson.core.type.TypeReference<Map<String,Object>>() {});
        } catch (tools.jackson.core.JacksonException | IllegalArgumentException invalid) { throw new Failure(400); }
        return response(service.write(token(req),op,id,fields,op.equals("submit")?"":header(req,"If-Match"),
                uuid(header(req,"Idempotency-Key")),uuid((String)req.getAttribute("X-Correlation-ID"))));
    }
}
