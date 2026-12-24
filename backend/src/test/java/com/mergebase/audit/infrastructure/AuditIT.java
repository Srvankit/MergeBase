package com.mergebase.audit.infrastructure;

import com.mergebase.MergeBaseApplication;
import com.mergebase.audit.application.*;
import com.mergebase.audit.application.Commands.*;
import com.mergebase.audit.application.Dispatch.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.function.*;
import java.util.stream.IntStream;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.test.system.*;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.*;
import static java.util.UUID.randomUUID;
import static org.assertj.core.api.Assertions.*;
import static org.awaitility.Awaitility.await;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@ExtendWith(OutputCaptureExtension.class)
@Timeout(45)
class AuditIT {
    ConfigurableApplicationContext context;
    Commands commands;
    Dispatch dispatch;
    JdbcTemplate sql;
    final Actor actor = new Actor(Kind.SYSTEM,null,null);
    final Authority permit = target -> actor;

    @BeforeAll void start() {
        assertThat(System.getenv("SPRING_PROFILES_ACTIVE")).isEqualTo("test");
        assertThat(System.getenv("MB_MIGRATION_PASSWORD")).isNull();
        context = SpringApplication.run(MergeBaseApplication.class,"--spring.profiles.active=test",
                "--mergebase.delivery.attempts=3","--mergebase.delivery.lease-ms=1500",
                "--mergebase.delivery.base-ms=200","--mergebase.delivery.cap-ms=300");
        commands = context.getBean(Commands.class);
        dispatch = context.getBean(Dispatch.class);
        sql = context.getBean(JdbcTemplate.class);
        assertThat(sql.queryForObject("SELECT current_database() || ':' || current_user",String.class))
                .isEqualTo("mergebase_test:mergebase_test_app");
    }

    @AfterAll void close() { if (context != null) context.close(); }

    Request request() {
        var target = new Target("record","audit",randomUUID());
        return new Request(target,randomUUID(),randomUUID(),Source.INTERNAL,Fingerprint.of(target,0,Map.of()));
    }

    void effect(UUID id) { sql.update("INSERT INTO test_effect VALUES (?)",id); }
    Result execute(Request r) { return commands.execute(r,permit,this::effect); }

    UUID event(Result result) {
        return sql.queryForObject("SELECT id FROM outbox WHERE aggregate_key=?",UUID.class,result.reference().toString());
    }

    void state(Request r, int expected) {
        for (String query : List.of(
                "SELECT count(*) FROM command_receipt WHERE idem_key=?",
                "SELECT count(*) FROM audit_event WHERE correlation=?",
                "SELECT count(*) FROM outbox WHERE envelope->>'correlationId'=?",
                "SELECT count(*) FROM test_effect JOIN command_receipt USING(id) WHERE idem_key=?")) {
            Object filter = query.contains("idem_key") ? r.key() :
                    query.contains("outbox") ? r.correlation().toString() : r.correlation();
            assertThat(sql.queryForObject(query,Integer.class,filter)).as(query).isEqualTo(expected);
        }
    }

    @Test @Order(0) void dispatchProvisionedProfiles() {
        // Populated upgrades provision private profiles before the B01 empty-queue test.
        var ids=sql.queryForList("SELECT id FROM outbox WHERE event_type='profile.changed.v1' "
                +"AND aggregate_version=1 AND delivered_at IS NULL",UUID.class);
        for (UUID id:ids) {
            var job=dispatch.claim(id);
            assertThat(job.event().type()).isEqualTo("profile.changed.v1");
            assertThat(dispatch.consume(job,()->{})).isTrue();
            assertThat(sql.queryForObject("SELECT count(*) FROM consumer_receipt "
                    +"WHERE event_id=? AND consumer='audit.dispatch.v1'",Integer.class,id)).isOne();
        }
    }

    @Test @Order(1) void dispatchOutsideTransaction() {
        assertThat(sql.queryForObject("SELECT count(*) FROM test_effect",Integer.class)).isZero();
        assertThat(dispatch.backlog()).isEqualTo(new Backlog(0,0,0));
        UUID id = event(execute(request()));
        assertThat(dispatch.backlog().pending()).isOne();
        assertThat(dispatch.poll(e -> {
            assertThat(e.id()).isEqualTo(id);
            assertThat(TransactionSynchronizationManager.isActualTransactionActive()).isFalse();
            return Decision.RETRY;
        })).isTrue();
        due(id);
        assertThat(dispatch.poll(e -> { throw new IllegalStateException(); })).isTrue();
        assertThat(flag(id,"parked")).isTrue();
        assertThat(dispatch.backlog().parked()).isOne();
    }

    @Test void atomicReplayAndLostResponse() {
        Request r = request();
        assertThatThrownBy(() -> {
            execute(r);
            throw new IllegalStateException("response lost");
        }).hasMessage("response lost");
        var replay = execute(r);
        assertThat(replay.replay()).isTrue();
        assertThat(execute(r)).isEqualTo(replay);
        assertThatThrownBy(() -> commands.execute(r,t -> {throw new SecurityException();},this::effect))
                .isInstanceOf(SecurityException.class);
        assertThat(sql.queryForObject("""
                SELECT count(*) FROM command_receipt c JOIN test_effect e USING(id)
                JOIN audit_event a USING(id) JOIN outbox o ON o.aggregate_key=a.id::text
                WHERE c.id=? AND a.correlation=? AND o.envelope->>'correlationId'=a.correlation::text
                  AND c.result_ref=c.id::text AND a.outcome='SUCCESS'
                """,Integer.class,replay.reference(),r.correlation())).isOne();
        state(r,1);
    }

    @Test void rollbackStages() {
        for (String stage : List.of("before","reserved","effect","audit_event","outbox","commit","nested")) {
            Request r=request();
            AtomicReference<UUID> id=new AtomicReference<>();
            assertThatThrownBy(() -> commands.execute(r,t -> {
                if (stage.equals("before")) throw new SecurityException();
                return actor;
            },ref -> {
                id.set(ref);
                if (stage.equals("reserved")) throw new IllegalStateException();
                effect(ref);
                switch (stage) {
                    case "effect" -> effect(ref);
                    case "nested" -> execute(request());
                    case "audit_event","outbox" -> sql.queryForObject(
                            "SELECT set_config('fixture.failure',?,true)",String.class,stage);
                    case "commit" -> TransactionSynchronizationManager.registerSynchronization(
                            new TransactionSynchronization() {
                                public void beforeCommit(boolean readOnly) { throw new IllegalStateException(); }
                            });
                }
            })).as(stage).isInstanceOf(switch (stage) {
                case "effect","audit_event","outbox" -> DataAccessException.class;
                case "before" -> SecurityException.class;
                default -> IllegalStateException.class;
            });
            state(r,0);
            assertThat(sql.queryForObject("SELECT count(*) FROM test_effect WHERE id=?",Integer.class,id.get())).isZero();
            assertThat(execute(r).replay()).isFalse();
        }
    }

    private void barrier(CyclicBarrier gate) {
        try { gate.await(5,TimeUnit.SECONDS); }
        catch (Exception ex) { throw new AssertionError(ex); }
    }

    private <T> List<T> race(int size, IntFunction<T> action) throws Exception {
        var gate=new CyclicBarrier(size);
        try (var pool=Executors.newFixedThreadPool(size)) {
            var futures=IntStream.range(0,size).mapToObj(i -> pool.submit(() -> {
                barrier(gate);
                return action.apply(i);
            })).toList();
            List<T> results=new ArrayList<>();
            for (var f:futures) results.add(f.get(12,TimeUnit.SECONDS));
            return results;
        }
    }

    @Test void concurrentReplay() throws Exception {
        for (int n : List.of(2,4)) {
            Request r=request();
            var gate=new CyclicBarrier(2);
            Set<Integer> connections=ConcurrentHashMap.newKeySet();
            AtomicInteger calls=new AtomicInteger();
            var results=race(n,i -> commands.execute(r,t -> {
                if (calls.incrementAndGet()<=2) {
                    connections.add(sql.queryForObject("SELECT pg_backend_pid()",Integer.class));
                    barrier(gate);
                }
                return actor;
            },this::effect));
            assertThat(connections).hasSize(2);
            assertThat(results.stream().filter(v -> !v.replay()).count()).isOne();
            assertThat(results.stream().map(Result::reference).distinct().count()).isOne();
            state(r,1);
        }
    }

    @Test void conflictingRaceAndIsolation() throws Exception {
        Request r=request();
        Request other=new Request(r.target(),r.key(),r.correlation(),r.source(),Fingerprint.of(r.target(),1,Map.of()));
        var outcomes=race(2,i -> {
            try { execute(i==0?r:other); return "won"; }
            catch (Conflict conflict) { return "conflict"; }
        });
        assertThat(outcomes).containsExactlyInAnyOrder("won","conflict");
        assertThat(execute(outcomes.getFirst().equals("won")?r:other).replay()).isTrue();
        state(r,1);
        Request independent=request();
        var references=race(2,i -> commands.execute(independent,
                t -> new Actor(Kind.SYSTEM,null,new UUID(0,i+1)),this::effect).reference());
        assertThat(references).doesNotHaveDuplicates();
        state(independent,2);
    }

    @Test void boundedLockTimeout() throws Exception {
        var request=request();
        var gate=new CyclicBarrier(2);
        var results=race(2,i -> {
            if (i==0) {
                commands.execute(request,permit,id -> {
                    effect(id);
                    barrier(gate);
                    barrier(gate);
                });
                return "committed";
            }
            barrier(gate);
            try {
                execute(request);
                return "unexpected";
            } catch (DataAccessException failure) {
                assertThat(failure.getRootCause()).isInstanceOf(java.sql.SQLException.class);
                return ((java.sql.SQLException)failure.getRootCause()).getSQLState();
            } finally { barrier(gate); }
        });
        assertThat(results).containsExactly("committed","55P03");
        assertThat(execute(request).replay()).isTrue();
        state(request,1);
    }

    @Test void caughtDatabaseFailureCannotReportSuccess() {
        UUID id=event(execute(request()));
        var claim=dispatch.claim(id);
        UUID local=randomUUID();
        assertThatThrownBy(() -> dispatch.consume(claim,() -> {
            effect(local);
            try { effect(local); } catch (DataAccessException deliberatelyIgnored) {
                // Simulate a faulty consumer returning normally after SQL aborted its transaction.
            }
        })).isInstanceOf(DataAccessException.class);
        assertThat(flag(id,"leased AND delivered_at IS NULL")).isTrue();
        assertThat(sql.queryForObject("SELECT count(*) FROM consumer_receipt WHERE event_id=?",Integer.class,id)).isZero();
        assertThat(dispatch.consume(claim,() -> effect(local))).isTrue();
    }

    @Test void waitsForRollbackBeforeTakingReservation() throws Exception {
        Request r=request();
        var gate=new CyclicBarrier(2);
        AtomicInteger contender=new AtomicInteger();
        var outcomes=race(2,i -> {
            if (i==0) {
                assertThatThrownBy(() -> commands.execute(r,permit,id -> {
                    effect(id);
                    barrier(gate);
                    // Poll using this transaction's connection. The two-slot pool is fully occupied.
                    await().pollInSameThread().pollInterval(10,TimeUnit.MILLISECONDS).atMost(1,TimeUnit.SECONDS)
                            .until(() -> Boolean.TRUE.equals(sql.queryForObject(
                                    "SELECT pg_backend_pid()=ANY(pg_blocking_pids(?))",Boolean.class,contender.get())));
                    throw new IllegalStateException("abort while contended");
                })).hasMessage("abort while contended");
                return "aborted";
            }
            commands.execute(r,t -> {
                contender.set(sql.queryForObject("SELECT pg_backend_pid()",Integer.class));
                barrier(gate);
                return actor;
            },this::effect);
            return "committed";
        });
        assertThat(outcomes).containsExactly("aborted","committed");
        state(r,1);
    }

    @Test void rollbackUnderContention() throws Exception {
        var r=request();
        var gate=new CyclicBarrier(2);
        var first=new AtomicBoolean(true);
        var outcomes=race(2,i -> {
            try {
                commands.execute(r,t -> {barrier(gate);return actor;},id -> {
                    effect(id);
                    if (first.getAndSet(false)) throw new IllegalStateException("abort");
                });
                return "ok";
            } catch (IllegalStateException failure) {return failure.getMessage();}
        });
        assertThat(outcomes).containsExactlyInAnyOrder("abort","ok");
        state(r,1);
    }

    boolean flag(UUID id,String condition) {
        return Boolean.TRUE.equals(sql.queryForObject("SELECT "+condition+" FROM outbox WHERE id=?",Boolean.class,id));
    }

    void due(UUID id) {
        await().atMost(6,TimeUnit.SECONDS).until(() -> flag(id,"next_run<=clock_timestamp()"));
    }

    @Test void exclusiveWorkersAndCompletion() throws Exception {
        UUID id=event(execute(request()));
        var claims=race(2,i -> dispatch.claim(id)).stream().filter(Objects::nonNull).toList();
        assertThat(claims).hasSize(1);
        var job=claims.getFirst();
        assertThat(flag(id,"attempts=1 AND delivered_at IS NULL AND leased")).isTrue();
        assertThatIllegalArgumentException().isThrownBy(() -> dispatch.finish(job,Decision.ACK));
        UUID local=randomUUID();
        assertThat(race(2,i -> dispatch.consume(job,() -> effect(local)))).containsExactlyInAnyOrder(true,false);
        assertThat(sql.queryForObject("SELECT count(*) FROM consumer_receipt WHERE event_id=?",Integer.class,id)).isOne();
        var ids=List.of(event(execute(request())),event(execute(request())));
        var workers=race(2,i -> dispatch.claim(ids.get(i)));
        assertThat(workers.stream().map(c -> c.event().id()).toList()).containsExactlyElementsOf(ids);
    }

    @Test void interruptedDeliveryAndFencing() {
        UUID id=event(execute(request()));
        var first=dispatch.claim(id);
        // External delivery may already have happened. Simulate lost acknowledgement.
        due(id);
        assertThat(dispatch.consume(first,() -> fail("expired write"))).isFalse();
        for (var disposition:List.of(Decision.RETRY,Decision.PARK)) assertThat(dispatch.finish(first,disposition)).isFalse();
        var next=dispatch.claim(id);
        assertThat(dispatch.finish(first,Decision.RETRY)).isFalse();
        assertThat(dispatch.consume(first,() -> fail("stale write"))).isFalse();
        assertThat(next.event()).isEqualTo(first.event());
        assertThat(next.token()).isNotEqualTo(first.token());
        assertThat(dispatch.finish(first,Decision.PARK)).isFalse();
        UUID local=randomUUID();
        assertThatThrownBy(() -> dispatch.consume(next,() -> {effect(local);throw new IllegalStateException();}))
                .isInstanceOf(IllegalStateException.class);
        assertThat(flag(id,"delivered_at IS NULL")).isTrue();
        assertThat(dispatch.consume(next,() -> effect(local))).isTrue();
        assertThat(dispatch.consume(next,() -> fail("duplicate"))).isFalse();
        assertThat(flag(id,"delivered_at IS NOT NULL")).isTrue();
    }

    @Test void retriesAndExhaustion() {
        UUID id=event(execute(request()));
        for (int i=1;i<=3;i++) {
            var job=dispatch.claim(id);
            assertThat(job.attempt()).isEqualTo(i);
            assertThat(dispatch.finish(job,Decision.RETRY)).isTrue();
            if (i<3) {
                assertThat(flag(id,"next_run<=clock_timestamp()+interval '300 milliseconds' AND NOT parked")).isTrue();
                due(id);
            }
        }
        assertThat(flag(id,"parked AND attempts=3 AND delivered_at IS NULL")).isTrue();
        assertThat(dispatch.claim(id)).isNull();
    }

    @Test void interruptedClaimAndSchedule() {
        UUID id=event(execute(request()));
        var boundaries=context.getBean(Boundaries.class);
        assertThatThrownBy(() -> boundaries.run(() -> {
            sql.queryForObject("SELECT attempts FROM claim_event(?,1500)",Integer.class,id);
            throw new IllegalStateException("claim interrupted");
        })).hasMessage("claim interrupted");
        assertThat(flag(id,"NOT leased AND attempts=0")).isTrue();
        Claim job=dispatch.claim(id);
        assertThatThrownBy(() -> boundaries.run(() -> {
            assertThat(sql.queryForObject("SELECT finish_event(?,?,'RETRY',250)",Boolean.class,
                    id,job.token())).isTrue();
            throw new IllegalStateException("schedule interrupted");
        })).hasMessage("schedule interrupted");
        assertThat(dispatch.finish(job,Decision.RETRY)).isTrue();
        due(id);
        var next=dispatch.claim(id);
        assertThat(next.attempt()).isEqualTo(2);
        assertThat(dispatch.consume(next,() -> effect(randomUUID()))).isTrue();
    }

    @Test void skipsLockedWork() throws Exception {
        UUID id=event(execute(request()));
        CyclicBarrier gate=new CyclicBarrier(2);
        var results=race(2,i -> {
            if (i==0) return context.getBean(Boundaries.class).run(() -> {
                assertThat(sql.queryForObject("SELECT id FROM claim_event(?,1500)",UUID.class,id)).isEqualTo(id);
                barrier(gate);
                barrier(gate);
                return true;
            });
            barrier(gate);
            boolean skipped=dispatch.claim(id)==null;
            barrier(gate);
            return skipped;
        });
        assertThat(results).containsOnly(true);
        assertThat(flag(id,"attempts=1 AND leased")).isTrue();
    }

    private void rejected(String sqlState, Runnable operation) {
        assertThatThrownBy(operation::run).isInstanceOfSatisfying(DataAccessException.class, failure -> {
            assertThat(failure.getRootCause()).isInstanceOf(java.sql.SQLException.class);
            assertThat(((java.sql.SQLException)failure.getRootCause()).getSQLState()).isEqualTo(sqlState);
        });
    }

    @Test void databaseGuards() {
        Request r=request();
        var receipt=execute(r);
        UUID id=event(receipt);
        var job=dispatch.claim(id);
        assertThat(job.toString()).doesNotContain(job.token().toString());
        for (String query : List.of("SELECT lease_token FROM outbox","SELECT * FROM webhook_receipt",
                "INSERT INTO consumer_receipt(id,event_id,consumer) SELECT gen_random_uuid(),id,'other' FROM outbox",
                "UPDATE command_receipt SET version=version+1 WHERE false",
                "UPDATE flyway_schema_history SET success=false WHERE false")) {
            rejected("42501",() -> sql.execute(query));
        }
        assertThat(sql.queryForObject("SELECT to_regclass('mergebase.test_effect') IS NOT NULL",Boolean.class)).isTrue();
        // Even a mistakenly granted TRUNCATE must never commit or touch a persistent DB.
        var tx=context.getBean(Boundaries.class);
        rejected("42501",() -> tx.run(() -> {
            sql.execute("TRUNCATE audit_event, command_receipt");
            throw new AssertionError("unexpected grant");
        }));
        rejected("P0001",() -> sql.queryForObject("SELECT count(*) FROM claim_event(?,0)",Integer.class,id));
        rejected("P0001",() -> sql.queryForObject("SELECT finish_event(?,?,'OTHER',1)",Boolean.class,id,randomUUID()));
        assertThat(sql.queryForObject("SELECT finish_event(?,?,'ACK',1)",Boolean.class,id,randomUUID())).isFalse();
        assertThat(sql.queryForObject("SELECT count(*) FROM consumer_receipt WHERE event_id=?",Integer.class,id)).isZero();
        assertThat(dispatch.consume(job,() -> effect(randomUUID()))).isTrue();
        assertThat(dispatch.claim(id)).isNull();
        assertThat(dispatch.finish(job,Decision.RETRY)).isFalse();
        state(r,1);
    }

    @Test void rawConstraints() {
        var r=request();
        execute(r);
        String copy="""
                INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
                SELECT ?::uuid,?,operation,idem_key,request_digest,? FROM command_receipt WHERE idem_key=?
                """;
        UUID id=randomUUID();
        rejected("23502",() -> sql.update(copy,id,null,id.toString(),r.key()));
        rejected("23514",() -> sql.update(copy,id,"SYSTEM::",id.toString(),r.key()));
        rejected("23505",() -> sql.update(copy,id,actor.principal(),id.toString(),r.key()));
        rejected("23514",() -> sql.update("""
                INSERT INTO outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
                SELECT gen_random_uuid(),aggregate_key,2,event_type,envelope,0 FROM outbox LIMIT 1
                """));
        state(r,1);
    }

    @Test void reauthorizeBeforeReturningReference() throws Exception {
        var r=request();
        var original=execute(r);
        var checks=new AtomicInteger();
        assertThatThrownBy(() -> commands.execute(r,t -> {
            if (checks.incrementAndGet()==2) throw new SecurityException();
            return actor;
        },id -> fail("effect on replay"))).isInstanceOf(SecurityException.class).hasMessage(null);
        assertThat(checks.get()).isEqualTo(2);
        assertThat(race(2,i -> execute(r))).containsOnly(new Result(original.reference(),true));
        state(r,1);
    }

    @Test void scopeAndAttribution() {
        var r=request();
        var parents=sql.queryForList("SELECT id FROM test_parents ORDER BY id",UUID.class);
        UUID subject=parents.getFirst();
        var refs=new HashSet<UUID>();
        for (Actor a : List.of(actor,new Actor(Kind.WORKER,null,null),
                new Actor(Kind.USER,subject,null), new Actor(Kind.USER,parents.getLast(),null),
                new Actor(Kind.USER,subject,new UUID(0,1)),new Actor(Kind.OPERATOR,sql.queryForObject("SELECT id FROM test_operator_parent",UUID.class),null))) {
            var fresh=commands.execute(r,t -> a,this::effect);
            assertThat(refs.add(fresh.reference())).isTrue();
            assertThat(commands.execute(r,t -> a,this::effect)).isEqualTo(new Result(fresh.reference(),true));
            assertThat(sql.queryForObject("""
                    SELECT count(*) FROM audit_event WHERE id=? AND actor_kind=? AND action=? AND resource_key=?
                    AND user_id IS NOT DISTINCT FROM ?::uuid AND operator_id IS NOT DISTINCT FROM ?::uuid
                    AND correlation=? AND outcome='SUCCESS' AND version=1
                    """,Integer.class,fresh.reference(),a.kind().name(),r.target().action(),r.target().key(),
                    a.kind()==Kind.USER?a.identity():null,a.kind()==Kind.OPERATOR?a.identity():null,r.correlation())).isOne();
        }
        for (var target:List.of(new Target("other","audit",r.target().id()),
                new Target("record","other",r.target().id()),new Target("record","audit",randomUUID()))) {
            var changed=new Request(target,r.key(),r.correlation(),r.source(),Fingerprint.of(target,0,Map.of()));
            assertThat(refs.add(execute(changed).reference())).isTrue();
        }
        state(r,9);
    }

    @Test void transactionContract() {
        var r=request();
        assertThat(context.getBean(org.springframework.transaction.PlatformTransactionManager.class))
                .isInstanceOf(org.springframework.orm.jpa.JpaTransactionManager.class);
        commands.execute(r,t -> {
            assertThat(sql.queryForObject("SHOW transaction_isolation",String.class)).isEqualTo("read committed");
            assertThat(sql.queryForObject("SHOW statement_timeout",String.class)).isEqualTo("5s");
            assertThat(sql.queryForObject("SHOW lock_timeout",String.class)).isEqualTo("2s");
            return actor;
        },id -> {
            assertThat(sql.queryForObject("SELECT count(*) FROM command_receipt WHERE id=?",Integer.class,id)).isOne();
            effect(id);
        });
        state(r,1);
    }

    @Test void appendOnly() {
        var result=execute(request());
        for (String statement : List.of("UPDATE audit_event SET outcome='FAILURE' WHERE id=?",
                "DELETE FROM audit_event WHERE id=?", "DELETE FROM command_receipt WHERE id=?",
                "UPDATE outbox SET parked=true WHERE id=?")) {
            assertThatThrownBy(() -> sql.update(statement,result.reference()))
                    .isInstanceOf(DataAccessException.class).hasRootCauseMessage(
                            "ERROR: permission denied for table "+statement.split(" ")[statement.startsWith("UPDATE")?1:2]);
        }
        assertThat(sql.queryForObject("SELECT outcome FROM audit_event WHERE id=?",String.class,result.reference()))
                .isEqualTo("SUCCESS");
    }

    @Test @Order(Integer.MAX_VALUE-1) void minimization(CapturedOutput logs) {
        String marker="synthetic-"+randomUUID();
        var bad=Map.of("AuThorization",Map.of("cookie",marker));
        assertThatIllegalArgumentException().isThrownBy(() -> Fingerprint.of(request().target(),0,bad));
        assertThatThrownBy(() -> Source.from(Map.of("source","INTERNAL","extra",bad)))
                .isInstanceOf(IllegalArgumentException.class).hasMessage("Invalid audit metadata");
        for (Object value : List.of("password-"+marker,"Bearer "+marker,"token-"+marker,marker.repeat(300),
                42,Map.of("Cookie",marker))) {
            assertThatThrownBy(() -> Source.from(Map.of("source",value)))
                    .hasMessage("Invalid audit metadata");
        }
        assertThat(Source.from(Map.of("source","SCHEDULED"))).isEqualTo(Source.SCHEDULED);
        assertThatThrownBy(() -> sql.update("""
                INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
                VALUES (?,'WORKER','check',?,?, 'SUCCESS',jsonb_build_object('Cookie',?::text))
                """,randomUUID(),"audit:"+randomUUID(),randomUUID(),"unsupported")).isInstanceOf(DataAccessException.class);
        commands.record(actor,request().target(),randomUUID(),Source.SCHEDULED,Outcome.DENIED);
        assertThat(sql.queryForObject("SELECT count(*) FROM audit_event a WHERE strpos(a::text,?)>0",
                Integer.class,marker)).isZero();
        assertThat(sql.queryForObject("SELECT count(*) FROM outbox WHERE strpos(envelope::text,?)>0",
                Integer.class,marker)).isZero();
        assertThat(logs.getAll()).doesNotContain(marker);
        var meters=context.getBean(io.micrometer.core.instrument.MeterRegistry.class);
        for (String name:List.of("mergebase.command","mergebase.delivery")) {
            var counters=meters.find(name).counters();
            assertThat(counters).isNotEmpty();
            counters.forEach(c -> assertThat(c.getId().getTag("outcome"))
                    .isIn("commit","failure","replay","conflict","claimed","reclaimed","stale","exhausted","ACK","PARK","RETRY"));
        }
    }

    @Test void abandonedFinalAttemptParks() {
        UUID id=event(execute(request()));
        for (int i=1;i<=3;i++) {
            var job=dispatch.claim(id);
            if (i<3) assertThat(dispatch.finish(job,Decision.RETRY)).isTrue();
            due(id);
        }
        assertThat(dispatch.claim(id)).isNull();
        assertThat(flag(id,"parked AND NOT leased AND attempts=3")).isTrue();
    }

    @Test @Order(Integer.MAX_VALUE) void durableAfterRestart() {
        Request r=request();
        var original=execute(r);
        UUID id=event(original);
        UUID retry=event(execute(request()));
        var scheduling=dispatch.claim(retry);
        assertThat(dispatch.finish(scheduling,Decision.RETRY)).isTrue();
        var scheduled=sql.queryForObject("SELECT next_run FROM outbox WHERE id=?",java.sql.Timestamp.class,retry);
        close();
        start();
        assertThat(execute(r)).isEqualTo(new Result(original.reference(),true));
        state(r,1);
        assertThat(sql.queryForObject("SELECT next_run FROM outbox WHERE id=?",java.sql.Timestamp.class,retry))
                .isEqualTo(scheduled);
        assertThat(dispatch.claim(id).event().aggregateId()).isEqualTo(original.reference());
    }
}
