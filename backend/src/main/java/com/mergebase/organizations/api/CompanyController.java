package com.mergebase.organizations.api;

import com.mergebase.organizations.application.Companies;
import com.mergebase.organizations.application.Companies.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class CompanyController {
    private final Companies companies;
    private final ObjectReader reader;
    CompanyController(Companies companies,ObjectMapper mapper) {
        this.companies=companies;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static ResponseEntity<?> response(View<?> view) {
        return ResponseEntity.ok().header("Cache-Control","no-store").eTag(view.tag()).body(view.body());
    }

    private static UUID uuid(String value) {
        try {
            UUID id=UUID.fromString(value);
            if (id.toString().equalsIgnoreCase(value)) return id;
        } catch (IllegalArgumentException invalid) { }
        throw new Failure(400);
    }

    private static String header(HttpServletRequest req,String name) {
        var values=Collections.list(req.getHeaders(name));
        if (values.size()!=1 || values.getFirst().length()>2000) throw new Failure(400);
        return values.getFirst();
    }

    @GetMapping("/companies/{slug}")
    ResponseEntity<?> company(@PathVariable String slug,HttpServletRequest req) {
        if (req.getQueryString()!=null) throw new Failure(400);
        return response(companies.published(slug));
    }

    @GetMapping("/me/organizations")
    ResponseEntity<?> seats(HttpServletRequest req) {
        if (req.getQueryString()!=null && req.getQueryString().length()>4096) throw new Failure(400);
        var fields=new HashMap<String,String>();
        req.getParameterMap().forEach((k,v) -> {
            if (v.length!=1 || !Set.of("q","limit","sort","filter","cursor").contains(k)) throw new Failure(400);
            fields.put(k,v[0]);
        });
        return response(companies.seats((String)req.getAttribute("participantToken"),fields));
    }

    @PostMapping("/organizations/{org}/profile")
    ResponseEntity<?> editCompany(@PathVariable String org,HttpServletRequest req) throws IOException {
        if (req.getContentType()==null || !req.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"))
            throw new Failure(400);
        var bytes=req.getInputStream().readNBytes(65537);
        if (bytes.length>65536) throw new Failure(413);
        var fields=new HashMap<String,Object>();
        try {
            JsonNode input=reader.readTree(bytes);
            if (input==null || !input.isObject()) throw new Failure(400);
            input.properties().forEach(entry -> {
                var node=entry.getValue();
                if (node.isString()) fields.put(entry.getKey(),node.asString());
                else if (node.isBoolean()) fields.put(entry.getKey(),node.asBoolean());
                else throw new Failure(400);
            });
        } catch (tools.jackson.core.JacksonException malformed) { throw new Failure(400); }
        return response(companies.edit((String)req.getAttribute("participantToken"),uuid(org),fields,
                header(req,"If-Match"),uuid(header(req,"Idempotency-Key")),
                uuid((String)req.getAttribute("X-Correlation-ID"))));
    }
}
