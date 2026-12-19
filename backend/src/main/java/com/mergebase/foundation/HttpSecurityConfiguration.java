package com.mergebase.foundation;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration(proxyBeanMethods = false)
class HttpSecurityConfiguration {
    static CorsConfiguration cors(String origin) {
        if (!origin.matches("https?://(localhost|127[.]0[.]0[.]1)(:[0-9]{1,5})?")) {
            throw new IllegalArgumentException("A single local frontend origin is required");
        }
        var config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(origin));
        config.setAllowedMethods(List.of("GET", "POST"));
        config.setAllowedHeaders(List.of("Content-Type", CorrelationFilter.HEADER, "X-CSRF-Token",
                "Idempotency-Key", "If-Match"));
        config.setExposedHeaders(List.of(CorrelationFilter.HEADER));
        config.setAllowCredentials(false);
        return config;
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, Problems problems,
            @Value("${mergebase.origin}") String origin) throws Exception {
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/v1/**", cors(origin));
        return http
                .cors(c -> c.configurationSource(source))
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(a -> a
                    .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/liveness",
                            "/actuator/health/readiness").permitAll()
                    .anyRequest().denyAll())
                .exceptionHandling(e -> e
                    .authenticationEntryPoint((req, res, cause) -> problems.reject(req, res, 401))
                    .accessDeniedHandler((req, res, cause) -> problems.reject(req, res, 403)))
                .headers(h -> h
                    .contentSecurityPolicy(c -> c.policyDirectives("default-src 'none'; frame-ancestors 'none'; base-uri 'none'"))
                    .referrerPolicy(r -> r.policy(ReferrerPolicy.NO_REFERRER)))
                .build();
    }
}
