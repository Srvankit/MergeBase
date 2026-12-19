package com.mergebase.audit.application;

import java.util.Objects;
import java.util.UUID;

/** Internal ports only. Never bind an actor or an operation from a request DTO. */
public interface Commands {
    enum Kind { USER, OPERATOR, SYSTEM, WORKER }
    enum Source {
        INTERNAL, SCHEDULED;

        public static Source from(java.util.Map<String,?> metadata) {
            if (metadata != null && metadata.size()==1 && metadata.get("source") instanceof String label) {
                for (Source source : values()) if (source.name().equals(label)) return source;
            }
            throw new IllegalArgumentException("Invalid audit metadata");
        }
    }
    enum Outcome { SUCCESS, DENIED, FAILURE }

    record Actor(Kind kind, UUID identity, UUID organization) {
        public Actor {
            Objects.requireNonNull(kind);
            if ((kind == Kind.USER || kind == Kind.OPERATOR) != (identity != null))
                throw new IllegalArgumentException("Invalid attribution");
        }
        public String principal() { return kind + ":" + identity + ":" + organization; }
    }

    record Target(String action, String resource, UUID id) {
        public Target {
            if (!action.matches("[a-z][a-z0-9_.]{0,47}") || !resource.matches("[a-z_]{1,32}"))
                throw new IllegalArgumentException("Invalid operation");
            Objects.requireNonNull(id);
        }
        public String key() { return resource + ":" + id; }
        public String operation() { return action + ":" + key(); }
    }

    record Request(Target target, UUID key, UUID correlation, Source source, String digest) {
        public Request {
            Objects.requireNonNull(target);
            Objects.requireNonNull(key);
            Objects.requireNonNull(correlation);
            Objects.requireNonNull(source);
            if (!digest.matches("v1:[a-f0-9]{64}")) throw new IllegalArgumentException("Invalid digest");
        }
        @Override public String toString() { return "Request[redacted]"; }
        public static UUID parseKey(String value) {
            if (value == null || !value.matches("(?i)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"))
                throw new IllegalArgumentException("UUID key required");
            return UUID.fromString(value);
        }
    }

    record Result(UUID reference, boolean replay) {}
    interface Authority { Actor lockAndAuthorize(Target target); }
    interface LocalWrite { void apply(UUID resultReference); }
    final class Conflict extends RuntimeException {}
    Result execute(Request request, Authority authority, LocalWrite effect);
    /** Join an existing local write, including its rollback. */
    void appendAtomic(Actor actor, Target target, UUID correlation);
    void record(Actor actor, Target target, UUID correlation, Source source, Outcome outcome);
}
