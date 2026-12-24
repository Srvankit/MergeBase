package com.mergebase.contributions.api;

import com.mergebase.contributions.application.Contributions;
import com.mergebase.contributions.application.Contributions.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class ContributionController {
    private final Contributions service;
    private final ObjectReader reader;
    ContributionController(Contributions service,ObjectMapper mapper) {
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

    @GetMapping({"/claims/{id}/attempts","/me/repositories"})
    ResponseEntity<?> page(HttpServletRequest r,@PathVariable(required=false) String id) {
        require(r.getQueryString()==null || r.getQueryString().length()<=4096);
        var params=new TreeMap<String,String>();
        r.getParameterMap().forEach((k,v)->{
            require(Set.of("limit","q","cursor","sort","filter").contains(k) && v.length==1);
            params.put(k,v[0]);
        });
        return response(service.read(token(r),id==null?null:uuid(id),params));
    }

    @PostMapping("/claims/{id}/attempts")
    ResponseEntity<?> submit(HttpServletRequest r,@PathVariable String id) throws IOException {
        return write(r,id,false);
    }

    @PostMapping("/attempts/{id}/reviews")
    ResponseEntity<?> review(HttpServletRequest r,@PathVariable String id) throws IOException {
        return write(r,id,true);
    }

    private ResponseEntity<?> write(HttpServletRequest r,String id,boolean review) throws IOException {
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        byte[] bytes=r.getInputStream().readNBytes(65537);
        if (bytes.length>65536) throw new Failure(413);
        JsonNode body;
        try { body=reader.readTree(bytes); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        require(body!=null && body.isObject());
        return response(service.write(token(r),uuid(id),review,body,header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),uuid((String)r.getAttribute("X-Correlation-ID"))));
    }
}
