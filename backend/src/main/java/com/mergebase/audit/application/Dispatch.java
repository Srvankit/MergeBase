package com.mergebase.audit.application;

import java.time.Instant;
import java.util.UUID;

public interface Dispatch {
    record Event(UUID id, String type, UUID aggregateId, long version, UUID correlationId, Instant occurredAt,
                 String aggregateScope) {
        public Event(UUID id,String type,UUID aggregateId,long version,UUID correlationId,Instant occurredAt) {
            this(id,type,aggregateId,version,correlationId,occurredAt,null);
        }
    }
    record Claim(Event event, UUID token, int attempt, int limit) {
        public Claim {
            if (event==null || token==null || attempt<1 || limit<attempt || limit>20)
                throw new IllegalArgumentException("Invalid claim");
        }
        @Override public String toString() { return "Claim[redacted]"; }
    }
    record Backlog(long pending, long leased, long parked) {}
    Backlog backlog();
    enum Decision { ACK, RETRY, PARK }
    interface Handler { Decision handle(Event event); }
    /** One poll. Handler runs outside the database transaction. */
    boolean poll(Handler handler);
    /** Local writes only. Run atomically with the fenced consumer receipt. */
    boolean consume(Claim claim, Runnable localEffect);
    Claim claim(UUID optionalEventId);
    /** Only RETRY and PARK. Acknowledgement requires a handler or local effect. */
    boolean finish(Claim claim, Decision decision);
}
