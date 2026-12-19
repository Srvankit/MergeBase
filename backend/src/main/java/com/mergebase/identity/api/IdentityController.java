package com.mergebase.identity.api;

import com.mergebase.identity.application.Identity;
import com.mergebase.identity.application.Identity.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.*;

@RestController
@RequestMapping("/api/v1")
final class IdentityController {
    private final Identity identity;
    private final ObjectReader reader;

    IdentityController(Identity identity,ObjectMapper mapper) {
        this.identity=identity;
        reader=mapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS,
                DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY);
    }

    private static UUID correlation(HttpServletRequest request) {
        return UUID.fromString((String)request.getAttribute("X-Correlation-ID"));
    }

    private static String header(HttpServletRequest request,String name) {
        var values=Collections.list(request.getHeaders(name));
        if (values.size()!=1) throw new Failure(400);
        return values.getFirst();
    }

    private static UUID key(HttpServletRequest request) {
        String value=header(request,"Idempotency-Key");
        try {
            var parsed=UUID.fromString(value);
            if (parsed.toString().equalsIgnoreCase(value)) return parsed;
        } catch (IllegalArgumentException ignored) { }
        throw new Failure(400);
    }

    private JsonNode body(HttpServletRequest request) throws IOException {
        if (request.getContentType()==null || !request.getContentType().matches("(?i)application/json( *; *charset=utf-8)?"))
            throw new Failure(400);
        byte[] data=request.getInputStream().readNBytes(32769);
        if (data.length>32768) throw new Failure(413);
        try {
            JsonNode input=reader.readTree(data);
            if (input!=null && input.isObject()) return input;
        } catch (tools.jackson.core.JacksonException ignored) { }
        throw new Failure(400);
    }

    @GetMapping("/session")
    ResponseEntity<?> session(@AuthenticationPrincipal Principal p) {
        return response(new Reply(p.session(),p.session().version(),null));
    }

    @GetMapping("/me/settings")
    ResponseEntity<?> settings(@AuthenticationPrincipal Principal p) {
        if (!p.session().status().equals("active")) throw new Failure(403);
        return response(new Reply(p.settings(),p.session().version(),null));
    }

    @PostMapping("/oauth/start")
    ResponseEntity<?> start(HttpServletRequest req) throws IOException {
        var input=body(req);
        if (input.size()!=1 || !input.path("returnPath").isString()) throw new Failure(400);
        var redirect=identity.start((String)req.getAttribute("browser"),input.get("returnPath").asString(),
                key(req),correlation(req));
        return ResponseEntity.ok().eTag("\""+UUID.nameUUIDFromBytes(redirect.url().getBytes(java.nio.charset.StandardCharsets.UTF_8))+"\"").body(redirect);
    }

    @GetMapping("/oauth/callback")
    ResponseEntity<?> callback(HttpServletRequest req) {
        String query=req.getQueryString();
        if (query==null || query.length()>4096 || query.startsWith("&") || query.endsWith("&")
                || query.contains("&&") || query.matches(".*%(?![0-9A-Fa-f]{2}).*"))
            throw new Failure(400);
        var params=req.getParameterMap();
        if (!params.containsKey("state") || params.get("state").length!=1) throw new Failure(400);
        String code=params.size()==2 && params.containsKey("code") && params.get("code").length==1
                ?req.getParameter("code"):null;
        var reply=identity.callback((String)req.getAttribute("browser"),req.getParameter("state"),code,correlation(req));
        return responseBuilder(reply).header("Set-Cookie",ResponseCookie.from("__Host-flow","")
                .secure(true).httpOnly(true).path("/").sameSite("Lax").maxAge(0).build().toString()).body(reply.body());
    }

    @PostMapping({"/me/github","/me/github/unlink","/session/end","/me/onboarding","/me/completion",
                  "/session/role","/me/settings"})
    ResponseEntity<?> mutate(HttpServletRequest req) throws IOException {
        String action=switch(req.getRequestURI()) {
            case "/api/v1/me/github" -> "link";
            case "/api/v1/me/github/unlink" -> "unlink";
            case "/api/v1/session/end" -> "logout";
            case "/api/v1/me/onboarding" -> "onboarding";
            case "/api/v1/me/completion" -> "complete";
            case "/api/v1/session/role" -> "role";
            case "/api/v1/me/settings" -> "settings";
            default -> throw new Failure(403);
        };
        long expected=0;
        if (!action.equals("logout")) {
            String tag=header(req,"If-Match");
            if (!tag.matches("\"[1-9][0-9]{0,15}\"")) throw new Failure(400);
            expected=Long.parseLong(tag.substring(1,tag.length()-1));
        }
        return response(identity.write((String)req.getAttribute("participantToken"),action,body(req),expected,key(req),correlation(req)));
    }

    private ResponseEntity<?> response(Reply reply) {
        return responseBuilder(reply).body(reply.body());
    }

    private ResponseEntity.BodyBuilder responseBuilder(Reply reply) {
        var response=ResponseEntity.ok().eTag("\""+reply.version()+"\"");
        if (reply.token()!=null) {
            boolean clear=reply.token().isEmpty();
            response.header("Set-Cookie",ResponseCookie.from("__Host-mb",reply.token()).secure(true)
                    .httpOnly(true).sameSite("Lax").path("/").maxAge(clear?0:-1).build().toString());
            if (!clear) response.header("X-CSRF-Token",identity.csrf("session:"+reply.token()));
        }
        return response;
    }
}
