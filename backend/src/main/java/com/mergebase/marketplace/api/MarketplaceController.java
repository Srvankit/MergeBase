package com.mergebase.marketplace.api;

import com.mergebase.marketplace.application.Marketplace;
import com.mergebase.marketplace.application.Marketplace.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class MarketplaceController {
    private final Marketplace service;
    private final ObjectReader reader;
    private static final Set<String> PARAMS=Set.of("q","sort","category","filter","limit","page","min","max");
    private static final Map<String,List<String>> OPTIONS=Map.ofEntries(
        Map.entry("difficulty",List.of("Beginner","Intermediate","Advanced","Expert")),
        Map.entry("mode",List.of("exclusive-assignment","limited-competition","open-race")),
        Map.entry("availability",List.of("Available","Limited","Full","Queue","Expired","Unknown","Restricted")),
        Map.entry("deadline",List.of("1","7","30")),Map.entry("fresh",List.of("1","7","30")),
        Map.entry("trust",List.of("verified","unverified","unknown")),
        Map.entry("reliability",List.of("Established","Unrated")),Map.entry("currency",List.of("USD")),
        Map.entry("repo",List.of()),Map.entry("tech",List.of()),Map.entry("language",List.of()),Map.entry("labels",List.of()));

    MarketplaceController(Marketplace service,ObjectMapper mapper) {
        this.service=service;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static String token(HttpServletRequest r) { return (String)r.getAttribute("participantToken"); }
    private static void require(boolean valid) { if (!valid) throw new Failure(400); }
    private static UUID uuid(String raw) {
        try {
            var id=UUID.fromString(raw);
            require(id.toString().equalsIgnoreCase(raw));
            return id;
        } catch (IllegalArgumentException invalid) { throw new Failure(400); }
    }
    private static String opportunityKey(String raw) {
        require(raw.matches("(funded|discover|requested|practice)-[0-9a-f-]{36}"));
        uuid(raw.substring(raw.indexOf('-')+1));
        return raw;
    }
    private static String header(HttpServletRequest req,String name) {
        var values=Collections.list(req.getHeaders(name));
        require(values.size()==1 && values.getFirst().length()<=2000);
        return values.getFirst();
    }
    private static long number(String s,long min,long max) {
        require(s.matches("[0-9]{1,16}"));
        long n=Long.parseLong(s);
        require(n>=min && n<=max);
        return n;
    }
    private static ResponseEntity<?> response(View view) {
        var result=ResponseEntity.ok().header("Cache-Control","no-store");
        if (view.tag()!=null) result.eTag(view.tag());
        return result.body(view.body());
    }

    @GetMapping("/opportunities/{key}")
    Object detail(@PathVariable String key) { return service.read(null,Map.of("key",opportunityKey(key))); }

    @GetMapping("/opportunities")
    Object browse(HttpServletRequest r) {
        require(r.getQueryString()==null || r.getQueryString().length()<=4096);
        var input=new HashMap<String,String>();
        r.getParameterMap().forEach((k,v)->{
            require(PARAMS.contains(k) && v.length==1 && !v[0].contains("\u0000"));
            input.put(k,v[0]);
        });
        String cat=input.getOrDefault("category","funded"),sort=input.getOrDefault("sort","relevance");
        require(Set.of("funded","requested","discover","practice","saved","recent").contains(cat));
        require(Set.of("relevance","newest","updated","high","low","ending","difficulty","recent").contains(sort));
        require(!sort.equals("recent") || cat.equals("recent"));
        boolean paid=Set.of("funded","recent","saved").contains(cat);
        require(paid || !Set.of("high","low","ending").contains(sort));
        var opts=new HashMap<String,Object>();
        opts.put("category",cat);
        opts.put("sort",sort);
        opts.put("page",number(input.getOrDefault("page","1"),1,500));
        opts.put("limit",number(input.getOrDefault("limit","20"),1,100));
        long bound=9007199254740991L;
        long min=number(input.getOrDefault("min","0"),0,bound);
        long max=number(input.getOrDefault("max",Long.toString(bound)),0,bound);
        require(min<=max && (paid || !input.containsKey("min") && !input.containsKey("max")));
        if (input.containsKey("min")) opts.put("min",min);
        if (input.containsKey("max")) opts.put("max",max);
        String q=input.getOrDefault("q","");
        require(q.codePointCount(0,q.length())<=120);
        opts.put("terms",Arrays.stream(q.strip().split("(?U)\\s+")).filter(t->!t.isBlank()).distinct().toList());
        var filters=new HashMap<String,Set<String>>();
        if (input.containsKey("filter")) {
            String raw=input.get("filter");
            require(raw.length()<=512);
            for (String term:raw.split(";",-1)) {
                int split=term.indexOf('=');
                require(split>0);
                String field=term.substring(0,split),value=term.substring(split+1);
                require(OPTIONS.containsKey(field) && !value.isBlank() && value.length()<=200);
                require(OPTIONS.get(field).isEmpty() || OPTIONS.get(field).contains(value));
                require(paid || !Set.of("mode","availability","deadline","currency").contains(field));
                require(!cat.equals("practice") || !Set.of("trust","fresh","repo","reliability").contains(field));
                filters.computeIfAbsent(field,k->new HashSet<>()).add(value);
            }
        }
        opts.put("filters",filters);
        return service.read(token(r),opts);
    }

    @GetMapping("/me/library")
    ResponseEntity<?> library(HttpServletRequest r) { return response(service.library(token(r))); }

    private JsonNode body(HttpServletRequest r) throws IOException {
        require(r.getContentType()!=null && r.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"));
        byte[] bytes=r.getInputStream().readNBytes(65537);
        if (bytes.length>65536) throw new Failure(413);
        try {
            var n=reader.readTree(bytes);
            require(n!=null && n.isObject() && n.size()==3);
            return n;
        } catch (tools.jackson.core.JacksonException invalid) { throw new Failure(400); }
    }

    private static List<String> keys(JsonNode array,int max) {
        require(array.isArray() && array.size()<=max);
        var keys=new LinkedHashSet<String>();
        for (var key:array) require(key.isString() && keys.add(opportunityKey(key.asString())));
        return List.copyOf(keys);
    }

    private ResponseEntity<?> write(HttpServletRequest r,UUID issue,Map<String,Object> fields,String tag) {
        return response(service.change(token(r),issue,fields,tag,uuid(header(r,"Idempotency-Key")),
                UUID.fromString((String)r.getAttribute("X-Correlation-ID"))));
    }

    @PostMapping("/me/library")
    ResponseEntity<?> save(HttpServletRequest r) throws IOException {
        var n=body(r);
        require(n.path("view").isString() && Set.of("grid","list").contains(n.get("view").asString()));
        var fields=new TreeMap<String,Object>();
        fields.put("view",n.get("view").asString());
        fields.put("saved",keys(n.path("saved"),240).stream().sorted().toList());
        fields.put("recent",keys(n.path("recent"),10));
        return write(r,null,fields,header(r,"If-Match"));
    }

    @PostMapping("/issues/{id}/requests")
    ResponseEntity<?> request(HttpServletRequest r,@PathVariable String id) throws IOException {
        var n=body(r);
        var fields=new TreeMap<String,Object>();
        for (String name:List.of("why","impact")) {
            require(n.path(name).isString());
            String s=n.get(name).asString().strip();
            require(!s.isBlank() && s.codePointCount(0,s.length())<=2000 && !s.contains("\u0000"));
            fields.put(name,s);
        }
        var amount=n.path("suggestedMinor");
        require(amount.isIntegralNumber() && amount.canConvertToInt());
        fields.put("suggestedMinor",number(amount.asString(),2500,500000));
        return write(r,uuid(id),fields,"");
    }
}
