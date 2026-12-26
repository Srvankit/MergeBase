package com.mergebase.foundation;

import com.mergebase.identity.application.Identity;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.*;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.csrf.*;
import org.springframework.web.filter.OncePerRequestFilter;

final class ParticipantFilter extends OncePerRequestFilter implements CsrfTokenRepository {
    static final String ROOT="/api/v1";
    static final String LEARNING=ROOT+"/me/learning", SEATS=ROOT+"/me/organizations", PROFILE=ROOT+"/organizations/*/profile";
    static final String DRAFTS=ROOT+"/me/drafts", PROPOSALS=ROOT+"/me/proposals", CONSENT=ROOT+"/proposals/*/consent";
    static final String[] READ={ROOT+"/me/notifications",ROOT+"/me/notifications/*/destination",ROOT+"/me/interests",ROOT+"/organizations/*/talent",ROOT+"/organizations/*/collections",ROOT+"/organizations/*/interests",ROOT+"/me/profile",ROOT+"/me/repositories",ROOT+"/claims/*/attempts",ROOT+"/me/claims",ROOT+"/bounties/*/eligibility",ROOT+"/bounties/*/queue",ROOT+"/me/library",ROOT+"/funding/*",ROOT+"/me/projects",ROOT+"/me/transactions",DRAFTS,PROPOSALS,CONSENT,ROOT+"/session",ROOT+"/me/settings",SEATS,LEARNING};
    static final String[] WRITE={ROOT+"/me/notifications",ROOT+"/me/notifications/preferences",ROOT+"/me/recruitment",ROOT+"/me/interests/*/responses",ROOT+"/organizations/*/collections",ROOT+"/organizations/*/interests",ROOT+"/organizations/*/interests/*",ROOT+"/me/profile",ROOT+"/claims/*/attempts",ROOT+"/attempts/*/reviews",ROOT+"/bounties/*/participations",ROOT+"/me/library",ROOT+"/issues/*/requests",ROOT+"/proposals/*/funding",DRAFTS,ROOT+"/me/drafts/*/discard",ROOT+"/proposals",CONSENT,
            LEARNING,ROOT+"/me/assessments",ROOT+"/me/practice",ROOT+"/me/github",ROOT+"/me/github/unlink",ROOT+"/session/end",
            ROOT+"/me/onboarding",ROOT+"/me/completion",ROOT+"/session/role",ROOT+"/me/settings",ROOT+"/repositories/installations",PROFILE};
    static final String START=ROOT+"/oauth/start", CALLBACK=ROOT+"/oauth/callback";
    static final Set<String> PATHS=new HashSet<>(List.of(START,CALLBACK));
    static {
        PATHS.add(ROOT+"/opportunities");
        PATHS.addAll(List.of(READ));
        PATHS.addAll(List.of(WRITE));
    }
    private static final String CSRF="X-CSRF-Token";
    private final Identity identity;
    private final Problems problems;
    private final String origin;
    private final Map<String,Integer> budgets=new HashMap<>();
    private long minute;

    ParticipantFilter(Identity identity,Problems problems,String origin) {
        this.identity=identity;
        this.problems=problems;
        this.origin=origin;
    }

    private synchronized boolean allow(String key,int limit) {
        long now=System.nanoTime()/60_000_000_000L;
        if (minute!=now) { minute=now; budgets.clear(); }
        if (budgets.size()>=4096 && !budgets.containsKey(key)) return false;
        return budgets.merge(key,1,Integer::sum)<=limit;
    }

    private static String cookie(HttpServletRequest req,String name) {
        String result=null;
        if (req.getCookies()!=null) for (Cookie c:req.getCookies()) if (name.equals(c.getName())) {
            if (result!=null || !c.getValue().matches("[A-Za-z0-9_-]{43}")) throw new Identity.Failure(401);
            result=c.getValue();
        }
        return result;
    }

    private static void cookie(HttpServletResponse res,String name,String value,long age) {
        res.addHeader("Set-Cookie",ResponseCookie.from(name,value).httpOnly(true).secure(true)
                .path("/").sameSite("Lax").maxAge(age).build().toString());
    }

    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException,IOException {
        String path=req.getRequestURI();
        if (PATHS.contains(path) || path.matches("/api/v1/(me/notifications/[^/]+/destination|developers/[^/]+(/passport)?|claims/[^/]+/attempts|attempts/[^/]+/reviews|bounties/[^/]+/(eligibility|participations|queue)|issues/[^/]+/requests|opportunities/[^/]+|me/drafts/[^/]+/discard|proposals/[^/]+/(consent|funding)|funding/[^/]+)")
                || path.matches("/api/v1/(me/interests/[^/]+/responses|organizations/[^/]+/(profile|collections|talent|interests(/[^/]+)?))")) {
            res.setHeader("Cache-Control","no-store");
            try { authenticate(req,res,path); }
            catch (Identity.Failure failure) { problems.reject(req,res,failure.status); return; }
            catch (RuntimeException unavailable) { problems.reject(req,res,503); return; }
        }
        chain.doFilter(req,res);
    }

    private void authenticate(HttpServletRequest req,HttpServletResponse res,String path) {
        String ip=req.getRemoteAddr();
        if (!allow("source:"+ip,300) || ((path.equals(START)||path.equals(CALLBACK)) && !allow(path+ip,60)))
            throw new Identity.Failure(429);
        if (req.getHeader("Authorization")!=null) throw new Identity.Failure(401);
        boolean post="POST".equals(req.getMethod());
        if (post && (!origin.equals(req.getHeader("Origin")) || Collections.list(req.getHeaders("Origin")).size()!=1
                || Collections.list(req.getHeaders(CSRF)).size()!=1)) throw new Identity.Failure(403);
        if (req.getQueryString()!=null && (post || !path.matches("/api/v1/(me/notifications|me/interests|organizations/[^/]+/(collections|talent|interests))")) && !path.equals(CALLBACK) && !path.equals(ROOT+"/opportunities") && !path.equals(SEATS) && !path.equals(LEARNING)
                && !path.equals(DRAFTS) && !path.equals(PROPOSALS)
                && !path.equals(ROOT+"/me/repositories") && !path.matches("/api/v1/claims/[^/]+/attempts")
                && !path.equals(ROOT+"/me/claims") && !path.matches("/api/v1/bounties/[^/]+/queue")
                && !path.equals(ROOT+"/me/projects") && !path.equals(ROOT+"/me/transactions")) throw new Identity.Failure(400);
        String credential=cookie(req,"__Host-mb");
        String browser=cookie(req,"__Host-flow");
        // POST activity is recorded only by change_identity inside the authorized transaction.
        boolean activity=req.getMethod().equals("GET") && !path.equals(SEATS) && !path.equals(LEARNING) && !path.equals(DRAFTS)
                && !path.equals(PROPOSALS) && List.of(READ).contains(path)
                && !"cross-site".equals(req.getHeader("Sec-Fetch-Site"));
        var principal=identity.resolve(credential,activity);
        if (principal.isPresent()) {
            if (path.equals(START) || path.equals(CALLBACK)) throw new Identity.Failure(403);
            var p=principal.get();
            if (!allow("account:"+p.session().accountId(),180)) throw new Identity.Failure(429);
            var context=SecurityContextHolder.createEmptyContext();
            context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(p,null,List.of()));
            SecurityContextHolder.setContext(context);
            req.setAttribute("participantToken",credential);
        } else {
            if (credential!=null && path.equals(ROOT+"/session/end")) cookie(res,"__Host-mb","",0);
            if (path.equals(ROOT+"/session") && req.getMethod().equals("GET")) {
                if (browser==null) browser=identity.nonce();
                cookie(res,"__Host-flow",browser,600);
            }
            if (browser!=null) req.setAttribute("browser",browser);
        }
        String binding=principal.isPresent()?"session:"+credential:browser==null?null:"guest:"+browser;
        if (binding!=null) {
            String token=identity.csrf(binding);
            req.setAttribute(CSRF,token);
            if (path.equals(ROOT+"/session") && req.getMethod().equals("GET")) res.setHeader(CSRF,token);
        }
    }

    // Spring's CsrfFilter performs verification. No servlet session or form parameter is needed.
    public CsrfToken generateToken(HttpServletRequest request) { return token(identity.nonce()); }
    public void saveToken(CsrfToken token,HttpServletRequest request,HttpServletResponse response) { }
    public CsrfToken loadToken(HttpServletRequest request) {
        String value=(String)request.getAttribute(CSRF);
        return value==null?null:token(value);
    }
    private CsrfToken token(String value) { return new DefaultCsrfToken(CSRF,"_csrf",value); }
}
