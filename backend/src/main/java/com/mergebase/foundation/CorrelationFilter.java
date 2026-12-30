package com.mergebase.foundation;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
final class CorrelationFilter extends OncePerRequestFilter {
    static final String HEADER = "X-Correlation-ID";
    private static final Pattern UUID_TEXT = Pattern.compile(
            "(?i)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}");
    private static final Logger LOG = LoggerFactory.getLogger(CorrelationFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long start=System.nanoTime();
        String supplied = request.getHeader(HEADER);
        String id = supplied != null && UUID_TEXT.matcher(supplied).matches()
                ? supplied : UUID.randomUUID().toString();
        response.setHeader(HEADER, id);
        request.setAttribute(HEADER, id);
        try (var ignored = MDC.putCloseable("correlationId", id)) {
            boolean completed=false;
            try {
                chain.doFilter(request, response);
                completed=true;
            } finally {
                int status=completed ? response.getStatus() : 500;
                String path=request.getRequestURI();
                String category=path.startsWith("/api/v1/hooks/") ? "hook" :
                        path.startsWith("/api/v1/admin/") ? "staff" :
                        path.startsWith("/actuator/") ? "health" : "participant";
                if(LOG.isDebugEnabled() || "true".equals(System.getenv("MB_PRIVATE_METRICS")))
                    LOG.info("event=request correlation={} category={} status={} elapsed_us={}",
                            id,category,status,(System.nanoTime()-start)/1000);
            }
        }
    }
}
