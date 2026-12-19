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
    SecurityFilterChain filterChain(HttpSecurity http, Problems problems, com.mergebase.identity.application.Identity identity,
            @Value("${mergebase.origin}") String origin) throws Exception {
        var source = new UrlBasedCorsConfigurationSource();
        var participants=new ParticipantFilter(identity,problems,origin);
        var browser=cors(origin);
        browser.setAllowCredentials(true);
        browser.setExposedHeaders(List.of(CorrelationFilter.HEADER,"ETag","X-CSRF-Token"));
        ParticipantFilter.PATHS.forEach(path -> source.registerCorsConfiguration(path,browser));
        source.registerCorsConfiguration("/api/v1/**", cors(origin));
        return http
                .cors(c -> c.configurationSource(source))
                .sessionManagement(s -> s.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.STATELESS))
                .addFilterBefore(participants,org.springframework.security.web.csrf.CsrfFilter.class)
                .csrf(c -> c.csrfTokenRepository(participants)
                    .csrfTokenRequestHandler(new org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler()))
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(a -> a
                    .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/liveness",
                            "/actuator/health/readiness").permitAll()
                    .requestMatchers(HttpMethod.GET, ParticipantFilter.CALLBACK).permitAll()
                    .requestMatchers(HttpMethod.POST, ParticipantFilter.START).permitAll()
                    .requestMatchers(HttpMethod.GET, ParticipantFilter.READ).authenticated()
                    .requestMatchers(HttpMethod.POST, ParticipantFilter.WRITE).authenticated()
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
