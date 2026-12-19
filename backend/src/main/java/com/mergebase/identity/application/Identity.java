package com.mergebase.identity.application;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.*;
import tools.jackson.databind.JsonNode;

public interface Identity {
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record Session(UUID accountId, String status, List<String> roles, String active, Instant expiresAt, long version) {}
    record Principal(UUID sessionId, Session session, JsonNode settings) {
        @Override public String toString() { return "Participant"; }
    }
    record Redirect(String url, Instant expiresAt) {
        @Override public String toString() { return "Redirect[protected]"; }
    }
    record Receipt(UUID id,long version,String status) {}
    record Reply(Object body,long version,String token) {
        @Override public String toString() { return "Reply[protected]"; }
    }
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    Optional<Principal> resolve(String credential, boolean activity);
    Redirect start(String browser, String path, UUID key, UUID correlation);
    Reply callback(String browser, String state, String code, UUID correlation);
    Reply write(String credential, String action, JsonNode input, long expected, UUID key, UUID correlation);
    String nonce();
    String csrf(String binding);
}
