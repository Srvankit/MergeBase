package com.mergebase.learning.api;

import com.mergebase.learning.application.Learning;
import com.mergebase.learning.application.Learning.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class LearningController {
    private final Learning learning;
    private final ObjectReader reader;
    private final ObjectMapper mapper;

    LearningController(Learning learning,ObjectMapper mapper) {
        this.learning=learning;
        this.mapper=mapper;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static ResponseEntity<?> response(View view) {
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag(view.tag()).body(view.body());
    }

    private static String header(HttpServletRequest req,String name) {
        var values=Collections.list(req.getHeaders(name));
        if (values.size()!=1 || values.getFirst().length()>2000) throw new Failure(400);
        return values.getFirst();
    }

    @GetMapping("/learning")
    ResponseEntity<?> catalogue(HttpServletRequest req) { return page(req,null); }

    @GetMapping("/me/learning")
    ResponseEntity<?> progress(HttpServletRequest req) {
        return page(req,Objects.requireNonNull((String)req.getAttribute("participantToken")));
    }

    private ResponseEntity<?> page(HttpServletRequest req,String token) {
        if (req.getQueryString()!=null && req.getQueryString().length()>4096) throw new Failure(400);
        var fields=new HashMap<String,String>();
        req.getParameterMap().forEach((k,v) -> {
            if (v.length!=1 || !Set.of("q","limit","sort","filter","cursor").contains(k)) throw new Failure(400);
            fields.put(k,v[0]);
        });
        return response(learning.page(token,fields));
    }

    @PostMapping({"/me/learning","/me/assessments","/me/practice"})
    ResponseEntity<?> change(HttpServletRequest req) throws IOException {
        if (req.getContentType()==null || !req.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"))
            throw new Failure(400);
        var bytes=req.getInputStream().readNBytes(65537);
        if (bytes.length>65536) throw new Failure(413);
        Map<String,Object> fields;
        UUID key;
        try {
            JsonNode input=reader.readTree(bytes);
            if (input==null || !input.isObject()) throw new Failure(400);
            fields=mapper.convertValue(input,new tools.jackson.core.type.TypeReference<Map<String,Object>>() {});
            String raw=header(req,"Idempotency-Key");
            key=UUID.fromString(raw);
            if (!key.toString().equalsIgnoreCase(raw)) throw new Failure(400);
        } catch (tools.jackson.core.JacksonException | IllegalArgumentException malformed) { throw new Failure(400); }
        String path=req.getRequestURI();
        return response(learning.change((String)req.getAttribute("participantToken"),path.substring(path.lastIndexOf('/')+1),
                fields,header(req,"If-Match"),key,UUID.fromString((String)req.getAttribute("X-Correlation-ID"))));
    }
}
