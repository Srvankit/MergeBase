package com.mergebase.notifications.api;

import com.mergebase.notifications.application.Notifications;
import com.mergebase.notifications.application.Notifications.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class NotificationsController {
    private final Notifications service;
    private final ObjectReader reader;
    NotificationsController(Notifications service,ObjectMapper mapper) {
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


    @GetMapping("/me/notifications")
    ResponseEntity<?> inbox(HttpServletRequest r) {
        Map<String,String> query=new TreeMap<>();
        r.getParameterMap().forEach((name,values)->{
            require(values.length==1 && Set.of("limit","q","filter","sort","cursor").contains(name));
            query.put(name,values[0]);
        });
        return response(service.read(token(r),"inbox",null,query));
    }

    @GetMapping("/me/notifications/{id}/destination")
    ResponseEntity<?> destination(HttpServletRequest r,@PathVariable String id) {
        return response(service.read(token(r),"destination",uuid(id),Map.of()));
    }

    @GetMapping("/bounties/{id}/specification")
    ResponseEntity<?> specification(HttpServletRequest r,@PathVariable String id) {
        require(r.getQueryString()==null);
        return response(service.read(null,"spec",uuid(id),Map.of()));
    }

    @PostMapping("/me/notifications")
    ResponseEntity<?> mark(HttpServletRequest r) throws IOException { return command(r,"mark"); }

    @PostMapping("/me/notifications/preferences")
    ResponseEntity<?> preferences(HttpServletRequest r) throws IOException { return command(r,"preferences"); }

    private ResponseEntity<?> command(HttpServletRequest r,String op) throws IOException {
        require(r.getQueryString()==null);
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        var bytes=r.getInputStream().readNBytes(32769);
        if (bytes.length>32768) throw new Failure(413);
        JsonNode input;
        try { input=reader.readTree(bytes); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        return response(service.write(token(r),new Command(op,input,header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),uuid((String)r.getAttribute("X-Correlation-ID")))));
    }
}
