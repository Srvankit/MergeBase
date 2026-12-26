package com.mergebase.foundation;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.ConstraintViolationException;
import java.io.IOException;
import java.util.Map;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tools.jackson.databind.ObjectMapper;

@RestControllerAdvice
final class Problems {
    private static final Logger LOG = LoggerFactory.getLogger(Problems.class);
    private final ObjectMapper mapper;

    Problems(ObjectMapper mapper) { this.mapper = mapper; }

    record Body(String type, String title, int status, String code, String correlationId,
                Map<String, String> errors) {}

    static Body body(int status, String id, Map<String, String> fields) {
        String code = switch (status) {
            case 401 -> "SESSION";
            case 403 -> "DENIED";
            case 404 -> "ABSENT";
            case 409 -> "DUPLICATE";
            case 410 -> "TRANSITION";
            case 412 -> "STALE";
            case 429 -> "LIMIT";
            case 502 -> "UPSTREAM";
            case 413 -> "TOO_LARGE";
            case 503 -> "UNAVAILABLE";
            default -> status >= 500 ? "UNAVAILABLE" : "INVALID";
        };
        return new Body("https://mergebase.invalid/problems/" + code, HttpStatus.valueOf(status).getReasonPhrase(),
                status, code, id, fields);
    }

    void reject(HttpServletRequest request, HttpServletResponse response, int status) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        mapper.writeValue(response.getOutputStream(),
                body(status, (String) request.getAttribute(CorrelationFilter.HEADER), Map.of()));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Body> handle(Exception failure, HttpServletRequest request) {
        int status = switch (failure) {
            case com.mergebase.repositories.application.Repositories.Failure error -> error.status;
            case com.mergebase.contributions.application.Contributions.Failure error -> error.status;
            case com.mergebase.notifications.application.Notifications.Failure error -> error.status;
            case com.mergebase.recruitment.application.Recruitment.Failure error -> error.status;
            case com.mergebase.reputation.application.Profiles.Failure error -> error.status;
            case com.mergebase.competition.application.Competition.Failure error -> error.status;
            case com.mergebase.marketplace.application.Marketplace.Failure error -> error.status;
            case com.mergebase.finance.application.Finance.Failure error -> error.status;
            case com.mergebase.bounties.application.Governance.Failure error -> error.status;
            case com.mergebase.learning.application.Learning.Failure error -> error.status;
            case com.mergebase.organizations.application.Companies.Failure error -> error.status;
            case com.mergebase.admin.application.StaffAccess.Denied denied -> denied.status;
            case com.mergebase.identity.application.Identity.Failure error -> error.status;
            case org.springframework.dao.DuplicateKeyException duplicate -> 409;
            case org.springframework.dao.DataAccessException database -> 503;
            case org.springframework.transaction.TransactionException transaction -> 503;
            case ConstraintViolationException invalid -> 400;
            case org.springframework.http.converter.HttpMessageNotReadableException malformed -> 400;
            case ErrorResponse problem -> problem.getStatusCode().value();
            default -> 500;
        };
        var fields = new TreeMap<String, String>();
        if (failure instanceof MethodArgumentNotValidException invalid) {
            invalid.getFieldErrors().forEach(error -> fields.put(error.getField(), "Invalid value"));
        }
        if (status >= 500) LOG.error("Request failed status={}", status);
        var response = ResponseEntity.status(status).contentType(MediaType.APPLICATION_PROBLEM_JSON);
        if (status == 405 && failure instanceof ErrorResponse error) response.allow(error.getHeaders().getAllow().toArray(org.springframework.http.HttpMethod[]::new));
        return response.body(body(status, (String) request.getAttribute(CorrelationFilter.HEADER), fields));
    }
}
