package com.mergebase.foundation;

import com.mergebase.foundation.api.Managed;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.*;
import java.net.*;
import java.security.*;
import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;
import javax.sql.DataSource;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import static java.nio.charset.StandardCharsets.UTF_8;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
final class ManagedIngress extends OncePerRequestFilter {
    static final List<String> HEADERS=List.of("accept","content-type","x-csrf-token","if-match",
        "idempotency-key","x-correlation-id","origin","sec-fetch-site","cookie");
    private final DataSource db;
    private final Map<String,PublicKey> keys;
    private final List<Pattern> routes;
    ManagedIngress(DataSource db) throws Exception {
        this.db=db;
        keys=Managed.enabled()?Managed.keys(System.getenv()):Map.of();
        try(var stream=getClass().getResourceAsStream("/managed-routes.txt")) {
            routes=new String(stream.readAllBytes(),UTF_8).lines().map(Pattern::compile).toList();
        }
    }
    @Override protected boolean shouldNotFilter(HttpServletRequest req) {return !Managed.enabled();}
    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws IOException,ServletException {
        res.setHeader("Cache-Control","no-store");
        String path=req.getRequestURI(),method=req.getMethod();
        if(!System.getenv("MB_API_ORIGIN").equals("https://"+req.getHeader("host"))) {res.setStatus(403);return;}
        if(path.equals("/healthz") && method.equals("GET") && req.getQueryString()==null) {
            res.setStatus(204);return;
        }
        if(path.equals("/api/v1/hooks/github") && method.equals("POST") && req.getQueryString()==null
            && req.getHeader("X-Hub-Signature-256")!=null && req.getHeader("cookie")==null) {
            chain.doFilter(req,res);return;
        }
        HttpServletRequest verified;
        try {
            if(routes.stream().noneMatch(p->p.matcher(method+" "+path).matches())) throw new SecurityException();
            String query=req.getQueryString();
            String target=path+(query==null?"":"?"+query);
            if(target.length()>8192 || !target.matches("[!-~]+") || target.contains("#")) throw new SecurityException();
            if(query!=null) {
                var names=new HashSet<String>();
                for(String pair:query.split("&",-1)) {
                    if(!names.add(URLDecoder.decode(pair.split("=",2)[0],UTF_8))
                        || URLDecoder.decode(pair,UTF_8).chars().anyMatch(Character::isISOControl)) throw new SecurityException();
                }
            }
            for(String name:List.of("authorization","content-encoding","x-decision-proof","x-http-method-override"))
                if(req.getHeader(name)!=null) throw new SecurityException();
            var headers=new HashMap<String,String>();
            for(String name:HEADERS) headers.put(name,single(req,name));
            String origin=headers.get("origin"),cookies=headers.get("cookie");
            if((method.equals("POST")||origin!=null)&&!System.getenv("MB_PARTICIPANT_ORIGIN").equals(origin))
                throw new SecurityException();
            if(cookies!=null && !cookies.matches("__Host-(mb|flow)=[^,; ]+(; __Host-(mb|flow)=[^,; ]+)?"))
                throw new SecurityException();
            byte[] body=req.getInputStream().readNBytes(262145);
            if(body.length>262144 || (method.equals("GET")&&body.length>0)) throw new SecurityException();
            var proof=verify(keys,System.getenv("MB_API_ORIGIN"),single(req,"x-mb-envelope"),method,target,headers,body,Instant.now().getEpochSecond());
            if(!reserve(db,proof) || !proof.fresh(Instant.now().getEpochSecond())) throw new SecurityException();
            verified=new HttpServletRequestWrapper(req) {
                final ByteArrayInputStream bytes=new ByteArrayInputStream(body);
                @Override public ServletInputStream getInputStream(){
                    return new ServletInputStream(){
                        public int read(){return bytes.read();}
                        public int read(byte[] b,int off,int len){return bytes.read(b,off,len);}
                        public boolean isFinished(){return bytes.available()==0;}
                        public boolean isReady(){return true;}
                        public void setReadListener(ReadListener l){throw new UnsupportedOperationException();}
                    };
                }
                @Override public BufferedReader getReader(){return new BufferedReader(new InputStreamReader(getInputStream(),UTF_8));}
            };
        } catch(SecurityException|IllegalArgumentException e){res.setStatus(403);return;}
        catch(Exception unavailable){res.setStatus(503);return;}
        chain.doFilter(verified,res);
    }
    private static String single(HttpServletRequest req,String name) {
        var values=Collections.list(req.getHeaders(name));
        if(values.size()>1) throw new SecurityException();
        return values.isEmpty()?null:values.getFirst();
    }
    record Proof(String site,String realm,String version,long time,byte[] digest) {
        boolean fresh(long now){return time>=now-30 && time<=now+30;}
    }
    static Proof verify(Map<String,PublicKey> keys,String api,String token,String method,String target,
            Map<String,String> headers,byte[] body,long now) throws Exception {
        if(token==null || !token.matches("[a-z0-9-]{1,64}\\.participant\\.[a-z0-9-]{1,32}\\.[0-9]{10}\\.[\\w-]{43}\\.[\\w-]{86}"))
            throw new SecurityException();
        var f=token.split("\\.");
        var key=keys.get(f[0]+":"+f[1]+":"+f[2]);
        var hash=MessageDigest.getInstance("SHA-256");
        var decoder=Base64.getUrlDecoder();
        var proof=new Proof(f[0],f[1],f[2],Long.parseLong(f[3]),hash.digest(decoder.decode(f[4])));
        if(key==null || !proof.fresh(now)) throw new SecurityException();
        var fields=new ArrayList<>(List.of("MB1","staging",api,f[0],f[1],f[2],f[3],f[4],method,target,
            HexFormat.of().formatHex(hash.digest(body))));
        HEADERS.forEach(k->fields.add(headers.get(k)));
        var bytes=new ByteArrayOutputStream();
        var data=new DataOutputStream(bytes);
        for(String field:fields) {
            if(field==null){data.writeInt(-1);continue;}
            byte[] value=field.getBytes(UTF_8);
            data.writeInt(value.length);
            data.write(value);
        }
        var verifier=Signature.getInstance("Ed25519");
        verifier.initVerify(key);
        verifier.update(bytes.toByteArray());
        if(!verifier.verify(decoder.decode(f[5]))) throw new SecurityException();
        return proof;
    }
    static boolean reserve(DataSource source,Proof proof) throws java.sql.SQLException {
        try(var c=source.getConnection()) {
            c.setAutoCommit(false);
            try(var s=c.prepareStatement("select mergebase.reserve_ingress(?,?,?,?,?)")) {
                s.setQueryTimeout(3);
                s.setString(1,proof.site());s.setString(2,proof.realm());s.setString(3,proof.version());
                s.setBytes(4,proof.digest());s.setLong(5,proof.time());
                boolean ok;
                try(var result=s.executeQuery()){ok=result.next() && result.getBoolean(1);}
                c.commit();
                return ok;
            } catch(java.sql.SQLException failure){c.rollback();throw failure;}
        }
    }
}
