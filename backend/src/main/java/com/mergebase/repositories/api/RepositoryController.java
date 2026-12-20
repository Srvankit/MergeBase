package com.mergebase.repositories.api;

import com.mergebase.repositories.application.Repositories;
import com.mergebase.repositories.application.Repositories.Failure;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class RepositoryController {
    private final Repositories service;
    private final ObjectReader reader;
    RepositoryController(Repositories service,ObjectMapper mapper) {
        this.service=service;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }
    private String header(HttpServletRequest req,String key) {
        var values=Collections.list(req.getHeaders(key));
        if (values.size()!=1 || values.getFirst().length()>200) throw new Failure(400);
        return values.getFirst();
    }
    private byte[] bytes(HttpServletRequest req,int max) throws Exception {
        if (req.getQueryString()!=null || req.getHeader("Content-Encoding")!=null) throw new Failure(400);
        var data=req.getInputStream().readNBytes(max+1);
        if (data.length>max) throw new Failure(413);
        return data;
    }
    private ResponseEntity<?> reply(int code,Object body) {
        return ResponseEntity.status(code).header("Cache-Control","no-store").eTag("\""+UUID.randomUUID()+"\"").body(body);
    }
    @GetMapping("/repositories")
    ResponseEntity<?> list(HttpServletRequest req) {
        Map<String,String> fields=new HashMap<>();
        req.getParameterMap().forEach((k,v)->{
            if (v.length!=1 || !Set.of("limit","q","filter","sort","cursor").contains(k)) throw new Failure(400);
            fields.put(k,v[0]);
        });
        return reply(200,service.list(fields));
    }
    @PostMapping(value="/repositories/installations",consumes="application/json")
    ResponseEntity<?> install(HttpServletRequest req) throws Exception {
        byte[] raw=bytes(req,8192);
        UUID key;
        JsonNode input;
        try {
            var value=header(req,"Idempotency-Key");
            key=UUID.fromString(value);
            if (!key.toString().equalsIgnoreCase(value)) throw new Failure(400);
            input=reader.readTree(raw);
            if (!input.propertyNames().equals(Set.of("state","installationId")) || !input.path("state").isString()
                    || !input.path("installationId").isString()) throw new Failure(400);
        } catch (RuntimeException invalid) { throw new Failure(400); }
        return reply(200,service.install((String)req.getAttribute("participantToken"),input.get("installationId").asString(),
                input.get("state").asString(),key,UUID.fromString((String)req.getAttribute("X-Correlation-ID"))));
    }
    @PostMapping(value="/hooks/github",consumes="application/json")
    ResponseEntity<?> hook(HttpServletRequest req) throws Exception {
        if (req.getHeader("X-Hub-Signature-256")==null) throw new Failure(401);
        return reply(202,service.webhook(header(req,"X-Hub-Signature-256"),header(req,"X-GitHub-Event"),
                header(req,"X-GitHub-Delivery"),bytes(req,262144)));
    }
}
