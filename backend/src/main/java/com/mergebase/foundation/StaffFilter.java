package com.mergebase.foundation;

import com.mergebase.admin.application.StaffAccess;
import com.mergebase.admin.application.StaffAccess.Denied;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.net.URI;
import java.util.*;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.csrf.*;
import org.springframework.web.filter.OncePerRequestFilter;

/** Only installed inside the admin chain. No participant cookie lookup or fallback. */
final class StaffFilter extends OncePerRequestFilter implements CsrfTokenRepository {
    static final String ROOT="/api/v1/admin", SESSION=ROOT+"/session", START=ROOT+"/challenges",
            RESERVE=ROOT+"/settlements/*/authorization", ACK=ROOT+"/disputes/*/acknowledgements",
            END=ROOT+"/logout", REPORTS=ROOT+"/reports/*";
    private static final String CSRF="X-CSRF-Token";
    private final StaffAccess access;
    private final Problems problems;
    private final Map<String,Integer> counters=new HashMap<>();
    private long minute;

    StaffFilter(StaffAccess access,Problems problems) {
        this.access=access;
        this.problems=problems;
    }

    private synchronized boolean allowed(String bucket,int max) {
        long now=System.nanoTime()/60_000_000_000L;
        if (minute!=now) { minute=now; counters.clear(); }
        if (counters.size()>=2048 && !counters.containsKey(bucket)) return false;
        return counters.merge(bucket,1,Integer::sum)<=max;
    }

    private static String cookie(HttpServletRequest req,String name) {
        String result=null;
        if (req.getCookies()!=null) for (Cookie current:req.getCookies()) if (name.equals(current.getName())) {
            if (result!=null || current.getValue().isEmpty()) throw new Denied(401);
            result=current.getValue();
        }
        return result;
    }

    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException,IOException {
        res.setHeader("Cache-Control","no-store");
        try { authenticate(req,res); }
        catch (Denied failure) {
            int status=failure.status;
            if (access.enabled() && status!=429 && allowed("denial:"+req.getRemoteAddr(),30)) {
                try { access.denied(UUID.fromString((String)req.getAttribute(CorrelationFilter.HEADER))); }
                catch (RuntimeException unavailable) { status=503; }
            }
            problems.reject(req,res,status);
            return;
        } catch (RuntimeException unavailable) { problems.reject(req,res,503); return; }
        chain.doFilter(req,res);
    }

    private void authenticate(HttpServletRequest req,HttpServletResponse res) {
        if (!access.enabled()) throw new Denied(401);
        String path=req.getRequestURI();
        boolean post=req.getMethod().equals("POST");
        boolean bootstrap=!post && req.getMethod().equals("GET") && path.equals(SESSION);
        boolean challenge=post && (path.equals(SESSION)||path.equals(START));
        if (!allowed("source:"+req.getRemoteAddr(),240) || challenge && !allowed("auth:"+req.getRemoteAddr(),60))
            throw new Denied(429);
        if (!URI.create(access.origin()).getHost().equalsIgnoreCase(req.getServerName())
                || req.getHeader("Authorization")!=null) throw new Denied(403);
        if (post && (!access.origin().equals(req.getHeader("Origin"))
                || Collections.list(req.getHeaders("Origin")).size()!=1
                || Collections.list(req.getHeaders(CSRF)).size()!=1)) throw new Denied(403);
        if (!path.startsWith(ROOT+"/reports/") && req.getQueryString()!=null) throw new Denied(400);
        String token=cookie(req,"__Host-ops");
        String sessionCsrf=null;
        if (token!=null) {
            StaffAccess.Principal principal;
            try { principal=access.resolve(token); }
            catch (Denied failure) {
                if (bootstrap || path.equals(END)) res.addHeader("Set-Cookie",ResponseCookie.from("__Host-ops","")
                        .path("/").secure(true).httpOnly(true).sameSite("Strict").maxAge(0).build().toString());
                throw failure;
            }
            if (!allowed("operator:"+principal.operator().operatorId(),180)) throw new Denied(429);
            var context=SecurityContextHolder.createEmptyContext();
            context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(principal,null,List.of()));
            SecurityContextHolder.setContext(context);
            req.setAttribute("opsToken",token);
            sessionCsrf=access.sessionCsrf(token);
            if (bootstrap) res.setHeader(CSRF,sessionCsrf);
        }
        if (bootstrap || challenge) {
            String staff=cookie(req,"__Host-staff");
            if (staff!=null) {
                try {
                    String csrf=access.staffCsrf(staff);
                    if (bootstrap) res.setHeader(token==null?CSRF:"X-Staff-CSRF-Token",csrf);
                    if (challenge) {
                        req.setAttribute("staffCookie",staff);
                        req.setAttribute(CSRF,csrf);
                    }
                } catch (Denied failure) {
                    if (!bootstrap || token==null) throw failure;
                }
            } else if (challenge) throw new Denied(401);
        }
        if (!challenge && sessionCsrf!=null) req.setAttribute(CSRF,sessionCsrf);
    }

    public CsrfToken loadToken(HttpServletRequest req) {
        String value=(String)req.getAttribute(CSRF);
        return value==null?null:new DefaultCsrfToken(CSRF,"_csrf",value);
    }
    public CsrfToken generateToken(HttpServletRequest req) {
        return new DefaultCsrfToken(CSRF,"_csrf",UUID.randomUUID().toString());
    }
    public void saveToken(CsrfToken token,HttpServletRequest req,HttpServletResponse res) {}
}
