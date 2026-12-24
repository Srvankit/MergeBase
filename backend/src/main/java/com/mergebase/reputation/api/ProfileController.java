package com.mergebase.reputation.api;

import com.mergebase.reputation.application.Profiles;
import com.mergebase.reputation.application.Profiles.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class ProfileController {
    private final Profiles service;
    private final ObjectReader reader;
    ProfileController(Profiles service,ObjectMapper mapper) {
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

    @GetMapping("/developers/{slug}")
    ResponseEntity<?> profile(@PathVariable String slug) {
        return response(service.published(slug,false));
    }

    @GetMapping("/developers/{slug}/passport")
    ResponseEntity<?> passport(@PathVariable String slug) {
        return response(service.published(slug,true));
    }

    @GetMapping("/me/profile")
    ResponseEntity<?> owner(HttpServletRequest r) {
        return response(service.owner(token(r)));
    }

    @PostMapping("/me/profile")
    ResponseEntity<?> update(HttpServletRequest r) throws IOException {
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        var bytes=r.getInputStream().readNBytes(32769);
        if (bytes.length>32768) throw new Failure(413);
        JsonNode input;
        try { input=reader.readTree(bytes); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        return response(service.update(token(r),input,header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),uuid((String)r.getAttribute("X-Correlation-ID"))));
    }
}
