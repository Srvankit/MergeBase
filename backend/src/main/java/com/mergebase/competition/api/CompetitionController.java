package com.mergebase.competition.api;

import com.mergebase.competition.application.Competition;
import com.mergebase.competition.application.Competition.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class CompetitionController {
    private final Competition service;
    private final ObjectReader reader;
    CompetitionController(Competition service,ObjectMapper mapper) {
        this.service=service;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }
    private static void require(boolean valid) { if (!valid) throw new Failure(400); }
    private static UUID uuid(String raw) {
        try {
            var id=UUID.fromString(raw);
            require(id.toString().equalsIgnoreCase(raw));
            return id;
        } catch (IllegalArgumentException invalid) { throw new Failure(400); }
    }
    private static String token(HttpServletRequest r) { return (String)r.getAttribute("participantToken"); }
    private static String header(HttpServletRequest r,String name) {
        var values=Collections.list(r.getHeaders(name));
        require(values.size()==1 && values.getFirst().length()<=2000);
        return values.getFirst();
    }
    private static ResponseEntity<?> response(View view) {
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag(view.tag()).body(view.body());
    }

    @GetMapping("/bounties/{id}/eligibility")
    ResponseEntity<?> eligibility(HttpServletRequest r,@PathVariable String id) {
        return response(service.eligibility(token(r),uuid(id)));
    }

    @PostMapping("/bounties/{id}/participations")
    ResponseEntity<?> participate(HttpServletRequest r,@PathVariable String id) throws IOException {
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        var bytes=r.getInputStream().readNBytes(4097);
        if (bytes.length>4096) throw new Failure(413);
        JsonNode input;
        try { input=reader.readTree(bytes); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        require(input!=null && input.isObject() && input.size()==2 && input.path("action").isString()
                && input.path("edition").isIntegralNumber() && input.get("edition").canConvertToLong());
        String action=input.get("action").asString();
        require(Set.of("claim","withdraw","join","leave","accept").contains(action));
        long edition=input.get("edition").asLong();
        require(edition>=0 && edition<=9007199254740991L);
        return response(service.participate(token(r),uuid(id),action,edition,header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),uuid((String)r.getAttribute("X-Correlation-ID"))));
    }

    @GetMapping({"/bounties/{id}/queue","/me/claims"})
    ResponseEntity<?> page(HttpServletRequest r,@PathVariable(required=false) String id) {
        require(r.getQueryString()==null || r.getQueryString().length()<=4096);
        var params=new TreeMap<String,String>();
        r.getParameterMap().forEach((k,v)->{
            require(Set.of("limit","filter","cursor","q","sort").contains(k) && v.length==1);
            params.put(k,v[0]);
        });
        return response(service.page(token(r),id==null?null:uuid(id),params));
    }
}
