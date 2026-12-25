package com.mergebase.recruitment.api;

import com.mergebase.recruitment.application.Recruitment;
import com.mergebase.recruitment.application.Recruitment.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class RecruitmentController {
    private final Recruitment service;
    private final ObjectReader reader;
    RecruitmentController(Recruitment service,ObjectMapper mapper) {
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

    @GetMapping("/organizations/{org}/talent")
    ResponseEntity<?> talent(HttpServletRequest r,@PathVariable String org) throws IOException {
        return page(r,"talent",uuid(org));
    }

    @GetMapping("/organizations/{org}/collections")
    ResponseEntity<?> collections(HttpServletRequest r,@PathVariable String org) throws IOException {
        return page(r,"collections",uuid(org));
    }

    @GetMapping("/organizations/{org}/interests")
    ResponseEntity<?> outreach(HttpServletRequest r,@PathVariable String org) throws IOException {
        return page(r,"outreach",uuid(org));
    }

    @GetMapping("/me/interests")
    ResponseEntity<?> inbox(HttpServletRequest r) throws IOException {
        return page(r,"inbox",null);
    }

    @PostMapping("/me/recruitment")
    ResponseEntity<?> discoverability(HttpServletRequest r) throws IOException {
        return command(r,"discoverability",null,null);
    }

    @PostMapping("/organizations/{org}/collections")
    ResponseEntity<?> shortlist(HttpServletRequest r,@PathVariable String org) throws IOException {
        return command(r,"shortlist",uuid(org),null);
    }

    @PostMapping("/organizations/{org}/interests")
    ResponseEntity<?> send(HttpServletRequest r,@PathVariable String org) throws IOException {
        return command(r,"send",uuid(org),null);
    }

    @PostMapping("/organizations/{org}/interests/{id}")
    ResponseEntity<?> advance(HttpServletRequest r,@PathVariable String org,@PathVariable String id) throws IOException {
        return command(r,"advance",uuid(org),uuid(id));
    }

    @PostMapping("/me/interests/{id}/responses")
    ResponseEntity<?> respond(HttpServletRequest r,@PathVariable String id) throws IOException {
        return command(r,"respond",null,uuid(id));
    }

    private ResponseEntity<?> page(HttpServletRequest r,String op,UUID org) {
        Map<String,String> query=new TreeMap<>();
        r.getParameterMap().forEach((name,values)->{
            require(values.length==1 && Set.of("limit","q","filter","sort","cursor").contains(name));
            query.put(name,values[0]);
        });
        return response(service.read(token(r),op,org,query));
    }

    private ResponseEntity<?> command(HttpServletRequest r,String op,UUID org,UUID id) throws IOException {
        require(r.getQueryString()==null);
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        var bytes=r.getInputStream().readNBytes(32769);
        if (bytes.length>32768) throw new Failure(413);
        JsonNode input;
        try { input=reader.readTree(bytes); }
        catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
        return response(service.write(token(r),new Command(op,org,id,input,header(r,"If-Match"),
                uuid(header(r,"Idempotency-Key")),uuid((String)r.getAttribute("X-Correlation-ID")))));
    }
}
