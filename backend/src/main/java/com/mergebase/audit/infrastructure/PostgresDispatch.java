package com.mergebase.audit.infrastructure;

import com.mergebase.audit.application.Dispatch;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
final class PostgresDispatch implements Dispatch {
    private final Boundaries tx;
    private final MeterRegistry metrics;
    private final int lease, base, cap;

    PostgresDispatch(Boundaries tx, MeterRegistry metrics,
            @Value("${mergebase.delivery.lease-ms:30000}") int lease,
            @Value("${mergebase.delivery.base-ms:1000}") int base,
            @Value("${mergebase.delivery.cap-ms:300000}") int cap) {
        if (lease<100 || lease>300000 || base<10 || base>cap || cap>3600000)
            throw new IllegalArgumentException("Invalid delivery bounds");
        this.tx=tx;
        this.metrics=metrics;
        this.lease=lease;
        this.base=base;
        this.cap=cap;
    }

    public Backlog backlog() {
        return tx.run(() -> tx.sql.queryForObject("""
                SELECT count(*) FILTER (WHERE NOT parked AND (NOT leased OR next_run<=now())),
                       count(*) FILTER (WHERE leased AND next_run>now()),
                       count(*) FILTER (WHERE parked) FROM outbox WHERE delivered_at IS NULL
                """, (row,n) -> new Backlog(row.getLong(1),row.getLong(2),row.getLong(3))));
    }

    public Claim claim(UUID eventId) {
        Claim claim = tx.run(() -> tx.sql.query("""
                SELECT id,event_type,aggregate_key,aggregate_version,envelope->>'correlationId',
                       created_at,lease_token,attempts,max_attempts,envelope->>'aggregateScope' FROM claim_event(?,?)
                """, rs -> rs.next() ? new Claim(new Event(rs.getObject(1,UUID.class),rs.getString(2),
                        UUID.fromString(rs.getString(3)),rs.getLong(4),UUID.fromString(rs.getString(5)),
                        rs.getTimestamp(6).toInstant(),rs.getString(10)),rs.getObject(7,UUID.class),rs.getInt(8),rs.getInt(9)) : null,
                eventId,lease));
        if (claim != null) count(claim.attempt()==1 ? "claimed" : "reclaimed");
        return claim;
    }

    public boolean poll(Handler handler) {
        Objects.requireNonNull(handler);
        Claim job = claim(null);
        if (job==null) return false;
        Decision decision;
        try {
            decision = Objects.requireNonNull(handler.handle(job.event()));
        } catch (RuntimeException unknown) {
            // Unknown outcomes are never classified as safe to retry.
            decision = Decision.PARK;
        }
        return complete(job,decision,() -> {});
    }

    public boolean consume(Claim claim, Runnable localEffect) {
        Objects.requireNonNull(localEffect);
        return complete(claim,Decision.ACK,() -> {
            localEffect.run();
            // A callback can swallow a SQL exception. PostgreSQL would then roll
            // back an aborted transaction on COMMIT without an error to the caller.
            tx.sql.execute("SELECT 1");
        });
    }

    public boolean finish(Claim claim, Decision decision) {
        if (decision==Decision.ACK) throw new IllegalArgumentException("Use consume or poll to acknowledge");
        return complete(claim,decision,() -> {});
    }

    private boolean complete(Claim claim, Decision decision, Runnable localEffect) {
        int delay = retryDelay(base,cap,claim.attempt());
        boolean done = tx.run(() -> {
            if (!Boolean.TRUE.equals(tx.sql.queryForObject("SELECT finish_event(?,?,?,?)",
                    Boolean.class,claim.event().id(),claim.token(),decision.name(),delay))) return false;
            localEffect.run();
            return true;
        });
        boolean exhausted = decision==Decision.RETRY && claim.attempt()>=claim.limit();
        count(!done ? "stale" : exhausted ? "exhausted" : decision.name());
        return done;
    }

    static int retryDelay(int base, int cap, int attempt) {
        int ceiling = (int)Math.min(cap,(long)base << (attempt-1));
        return ThreadLocalRandom.current().nextInt(ceiling/2,ceiling+1);
    }

    private void count(String outcome) {
        metrics.counter("mergebase.delivery","outcome",outcome).increment();
    }
}
