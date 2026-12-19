package com.mergebase.audit.infrastructure;

import com.mergebase.audit.application.Commands;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
final class PostgresCommands implements Commands {
    private final Boundaries tx;
    private final MeterRegistry metrics;
    private final int attempts;

    PostgresCommands(Boundaries tx, MeterRegistry metrics, @Value("${mergebase.delivery.attempts:5}") int attempts) {
        this.tx = tx;
        this.metrics = metrics;
        if (attempts<1 || attempts>20) throw new IllegalArgumentException("Invalid delivery limit");
        this.attempts = attempts;
    }

    public Result execute(Request request, Authority authority, LocalWrite effect) {
        Result result;
        try {
            result = tx.run(() -> apply(request, authority, effect));
        } catch (RuntimeException failure) {
            count(failure instanceof Conflict ? "conflict" : "failure");
            throw failure;
        }
        count(result.replay() ? "replay" : "commit");
        return result;
    }

    private void count(String outcome) {
        metrics.counter("mergebase.command", "outcome", outcome).increment();
    }

    private Result apply(Request request, Authority authority, LocalWrite effect) {
        var target = request.target();
        var actor = authority.lockAndAuthorize(target);
        UUID id = UUID.randomUUID();
        int written = tx.sql.update("""
                INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
                VALUES (?,?,?,?,?,?) ON CONFLICT (principal,operation,idem_key) DO NOTHING
                """, id,actor.principal(),target.operation(),request.key(),request.digest(),id.toString());
        if (written == 0) {
            if (!actor.equals(authority.lockAndAuthorize(target))) throw new SecurityException();
            return tx.sql.queryForObject("""
                    SELECT request_digest,result_ref FROM command_receipt
                    WHERE principal=? AND operation=? AND idem_key=?
                    """, (row,n) -> {
                if (!request.digest().equals(row.getString(1))) throw new Conflict();
                return new Result(UUID.fromString(row.getString(2)),true);
            },actor.principal(),target.operation(),request.key());
        }
        effect.apply(id);
        append(id,actor,target,request.correlation(),request.source(),Outcome.SUCCESS);
        return new Result(id,false);
    }

    public void appendAtomic(Actor actor, Target target, UUID correlation) {
        if (!org.springframework.transaction.support.TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Local transaction required");
        append(UUID.randomUUID(),actor,target,correlation,Source.INTERNAL,Outcome.SUCCESS);
    }

    public void record(Actor actor, Target target, UUID correlation, Source source, Outcome outcome) {
        tx.run(() -> {
            append(UUID.randomUUID(),actor,target,correlation,source,outcome);
            return null;
        });
    }

    private void append(UUID id, Actor actor, Target target, UUID correlation, Source source, Outcome outcome) {
        int recorded = tx.sql.update("""
                INSERT INTO audit_event(id,user_id,operator_id,actor_kind,action,resource_key,correlation,outcome,org_id,metadata)
                VALUES (?,?,?,?,?,?,?,?,?,jsonb_build_object('source',?::text))
                """,id,actor.kind()==Kind.USER ? actor.identity() : null,
                actor.kind()==Kind.OPERATOR ? actor.identity() : null,actor.kind().name(),
                target.action(),target.key(),correlation,outcome.name(),actor.organization(),source.name());
        UUID event = UUID.randomUUID();
        int published = tx.sql.update("""
                INSERT INTO outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
                SELECT ?,id::text,version,'audit.recorded.v1',
                    jsonb_build_object('id',?::uuid,'type','audit.recorded.v1','aggregateId',id,
                    'version',version,'correlationId',correlation,'occurredAt',created_at),?
                FROM audit_event WHERE id=?
                """,event,event,attempts,id);
        if (recorded != 1 || published != 1) throw new IllegalStateException("Incomplete audit transaction");
    }
}
