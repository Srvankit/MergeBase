# B01 implementation and verification

Historical implementation evidence before final audit. The [B01 final audit](B01_FINAL_AUDIT.md) supersedes the migration counts, runtime grants, acknowledgement API, restart evidence, inventory and test totals below. See the [runbook](../backend/README.md), [B00 baseline](B00_FINAL_AUDIT.md), [database protocol](DATABASE_ARCHITECTURE.md), [event protocol](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md), [ownership](DOMAIN_OWNERSHIP_MATRIX.md) and [ADR register](../architecture/decisions/F17.md).

## Decisions and guarantees

The clean feature/b01-audit-idempotency-transactions checkout at 9b1bb41133f73aad257eb8131005b4d9c51f4f2b matched local and tracked development and had the exact B00 tree. Verified ac9c63a, F00–F17 including ba2e89e and the 79d9b49 recovery ref. Reran 5 unit, 3 architecture, 7 native and 603 Node tests before edits. No dependency changes. The B00 version inventory still applies, including Java 21.0.10, Maven 3.9.14, wrapper 3.3.4, Boot 4.2.1, JDBC 42.7.15, Flyway 12.11.0 and PostgreSQL 17.10.

### Commands

The F17 transaction interceptor is implemented as a programmatic outer coordinator. There are no HTTP business handlers to intercept. Commands.execute takes a trusted lock-and-authorize port and a synchronous local SQL write. Each owning adapter must derive authority from verified context, lock relevant rows in the approved order, validate current permissions for both new calls and replays, and recheck domain versions before writing. Never pass browser labels, actor IDs or digests through. The current ports have no external adapter. Only synthetic internal actors exercise them. A future controller must obtain a fresh authorized projection from the returned opaque result UUID.

```mermaid
sequenceDiagram
  participant C as Caller
  participant T as Command transaction
  participant P as PostgreSQL
  C->>T: Trusted command and precondition
  T->>P: Lock and authorize, then reserve unique scope
  alt New receipt
    T->>P: Local effect, audit and reference envelope
    T->>P: Commit all or roll back all
  else Existing committed receipt
    T->>P: Reauthorize and read digest
    T-->>C: Same reference or conflict
  end
```

Spring TransactionTemplate uses REQUIRED at READ COMMITTED with an outermost guard, a 10 s transaction timeout, 2 s lock timeout and 5 s statement timeout. No nested coordinator or independent new transaction. Do not block on network calls or assume a timeout interrupts arbitrary Java code. A runtime failure or rollback-only flag aborts the unit. Audit success belongs inside the commit. Commands.record can append an independent denial or failure only after the failed transaction ends. Operational logs and counters carry no audit authority.

The receipt state is derived. Absent becomes an uncommitted unique insert and then a permanent committed reference, or absent again on rollback. The opaque result is allocated before the effect. No durable abandoned reservation, update, negative receipt or stored response. A contender waits on the unique index or times out. After a conflict the next statement sees the committed winner. Recheck authority before returning the reference. Retry a known rolled-back local transaction with the same key and semantics after authorization. Never infer external failure from timeouts. Unknown funding outcomes require reconciliation and independent economic uniqueness.

A canonical UUID header maps to idem_key. Principal combines actor kind, nullable identity and organization. Operation combines action, resource category and UUID. Fixed separators and restricted alphabets prevent ambiguous concatenation. USER and OPERATOR require their respective IDs. SYSTEM and WORKER are internal categories without a fabricated user. Their scope is shared within category and organization. Future guest/session binding requires B02 review.

Fingerprint.of uses a versioned SHA-256 digest over length-prefixed UTF-8 strings, big-endian precondition, sorted Java string keys and type-tagged values. Ordering is UTF-16 code-unit order. Explicit null has a tag, absent fields have no entry. Strings preserve code points without normalization. Invalid UTF-16 is rejected. Integers and exact decimal values normalize trailing zeros. Floating point and nested input are rejected. Limits are 64 fields, 2048 UTF-16 units per string, decimal precision and absolute scale at most 128. Project only relevant validated fields. The digest detects changed semantics under that projection and offers neither authentication nor secrecy. Correlation and transport headers are excluded.

### Schema and privilege matrix

[V0002](../backend/src/main/resources/db/migration/V0002__audit.sql) implements five of 53 planned tables under audit ownership. All use UUID primary key id, created_at timestamptz and a positive version defaulting to one. Database instants are compared by PostgreSQL and read as Instant. Envelopes use offset-aware timestamps. No sequences. Owners are the corresponding database migration identities. V0001 is unchanged.

| Relation | Columns beyond common fields and constraints | Runtime |
| --- | --- | --- |
| command_receipt | principal, operation, idem_key unique together, request_digest, result_ref equals id | Select, insert explicit columns only |
| audit_event | user_id or operator_id consistent with actor_kind, action, resource_key, correlation indexed by audit_trace, outcome, metadata | Select and append restricted columns |
| webhook_receipt | provider and delivery_id unique, body_digest, payload_cipher, attempts, next_run, lease_until, status | No grant. Inbox storage reserved, no webhook intake |
| outbox | aggregate_key, aggregate_version and event_type unique together, envelope, next_run, delivered_at, attempts, max_attempts, lease_token, parked, partial job_due index | Select and enqueue only. Claim and finish through functions |
| consumer_receipt | event_id references outbox, unique with consumer | Select only. Insert inside fenced ACK |

The draft account and operator foreign keys await B02 and B03. Validate any existing references before adding them. Only the audit.recorded.v1 reference envelope is enabled. Its aggregate is the audit record at version one. Event ID is independent of the stable audit and result reference. No other event, business aggregate, authentication or funding workflow was implemented. The schema accepts approved source enums only. The typed input rejects extra, nested, case-varied and unknown metadata. Use trusted operation constants and UUID references only. No raw bodies, headers, private responses or encryption claims. Ordinary runtime lacks UPDATE, DELETE and TRUNCATE on audit and receipts. Owners, operators with database administration rights and trusted code with insert rights remain inside the trust boundary. This does not provide tamper evidence, regulatory compliance or independent archival. No automatic purge. Retention, legal holds, backup and any eventual key expiry need a separate decision.

### Delivery and recovery

PostgresDispatch.poll claims one due row in a short transaction through claim_event with FOR UPDATE SKIP LOCKED. Each claim increments attempts and version, replaces the random fencing token and moves next_run to lease expiry. No scheduler starts automatically. A handler runs after commit outside SQL locks. finish_event requires the active token and an unexpired lease. ACK sets delivered_at and inserts the single audit.dispatch.v1 consumer receipt together. consume runs only local writes in that same fenced transaction. A local failure rolls both back. A losing or stale worker gets false. The functions use a fixed search path, qualified relations and explicit runtime EXECUTE grants with PUBLIC revoked.

Explicit RETRY uses equal jitter from half to all of min(cap, base times two to the power attempts minus one). Exhaustion, explicit PARK and unknown handler exceptions quarantine. An expired last attempt parks on the next poll. An empty claim can therefore mean a row was parked. Keep polling on a bounded cadence when a worker is authorized. See the runbook for limits. No automatic redrive. Investigate the original authority, receipt and external outcome first. Monitor pending (including delayed), leased and parked rows via backlog(). Fixed-label counters track commands and delivery transitions. A crashed last lease may park without a counter, so inspect durable backlog. No public metrics endpoint.

Workers can repeat a delivery after interruption. Stable event IDs support downstream deduplication. The design offers at-least-once attempts with bounded retries, never guaranteed success or exactly-once external effects. There is one required logical consumer today. Future fan-out must track each required consumer, reconcile version gaps, reload authority and require all acknowledgements. Financial providers require independent reconciliation and provider-specific idempotency. No automatic payment retry.

## Traceability

All references below are under the audit module unless qualified. V2 means V0002. Methods refer to AuditIT unless a suite is named. The preceding sections and runbook document each boundary.

| Module | Implementation | Verification and status |
| --- | --- | --- |
| BI01 | F17 draft and ownership to V2 | Baseline and architecture validators passed |
| BI02 | Boundaries, PostgresCommands | rollbackStages, boundedLockTimeout passed |
| BI03 | V2 and verify-native.ps1 | Fresh 2 then 0, upgrade 1 then 1 then 0 passed |
| BI04 | Commands and V2 audit_event | atomicReplayAndLostResponse checks joined rows |
| BI05 | Column grants and owner separation | appendOnly and verify.sql passed |
| BI06 | Actor and Authority | FingerprintTest and denial on replay passed. No authentication |
| BI07 | Source and V2 metadata check | minimization rejected nested synthetic fields and invalid SQL metadata |
| BI08 | Request.parseKey, Target | strictKeysAndActors and independent scope checks passed |
| BI09 | Immutable V2 command_receipt | concurrency and restart replay passed |
| BI10 | Fingerprint | canonicalFields passed |
| BI11 | PostgresCommands.apply | conflict, replay and rollback passed |
| BI12 | Unique index and scoped insert | two backend PIDs and lock timeout verified |
| BI13 | Transaction-derived lifecycle | rollbackUnderContention passed |
| BI14 | PostgresCommands.append and V2 outbox | audit and outbox trigger failures rolled back |
| BI15 | claim_event and finish_event | exclusiveWorkersAndCompletion and stale fence passed |
| BI16 | Dispatch and PostgresDispatch | dispatchOutsideTransaction and skipsLockedWork passed |
| BI17 | Bounded properties and durable attempts | retriesAndExhaustion and final lease parking passed |
| BI18 | Durable leases and receipts | interruptedClaimAndSchedule and context restart passed. No OS crash test |
| BI19 | Fresh authorization and stable references | replay, conflict and denial passed |
| BI20 | V2 grants and definer functions | verify.sql on both runtime identities and negative DML passed |
| BI21 | Test-only fixture.sql and synchronization hooks | rollbackStages verified actual rows |
| BI22 | Two-connection pool and barrier races | Six concurrency methods passed |
| BI23 | Test transaction interruptions | Eight failure-path methods below passed |
| BI24 | ArchitectureTest, NativeIT | No controllers, isolated application ports, negative imports, restricted HTTP routes passed |
| BI25 | Micrometer counters and Dispatch.backlog | Pending and parked counts verified. No public metrics |
| BI26 | Unchanged frontend and contracts | Node 603/603 including A–J, OpenAPI lint passed |
| BI27 | Both READMEs, changelog, status and this report | Links checked |
| BI28 | Maven, native launcher, architecture and Git checks | Local gates passed. Hosted execution pending |

## Scenarios and failure evidence

| Scenario | Executed result |
| --- | --- |
| A | atomicReplayAndLostResponse joined one test effect, command, success audit and event with matching correlation |
| B | Repeated execution returned the same opaque reference, no additional rows. Unauthorized replay denied |
| C | conflictingRaceAndIsolation produced one winner, one conflict and replay of the winner |
| D | concurrentReplay tested 2 and 4 callers with 2 connections. One fresh result and one durable write set per race |
| E | Two organization scopes with the same key produced distinct references and two write sets |
| F | rollbackStages rejected pre-reservation denial, post-reservation exception, duplicate test effect, nested coordinator, failed audit, failed outbox and pre-commit exception. Zero partial rows. Retry succeeded |
| G | Simulated lost response after commit recovered the same reference |
| H | Two claimers obtained one lease, two ACKs produced one consumer receipt. Two different rows could be claimed. A held claim skipped without waiting |
| I | After expiry a new token fenced the original worker. Failed local consumption rolled back the ACK and effect. A later local retry succeeded |
| J | Handler returned RETRY outside a transaction. Persisted delays checked with database time and bounded polling. Interrupted schedule rolled back, later retry acknowledged |
| K | Three failures parked. An abandoned last claim also parked when polled. Unknown exception parked immediately |
| L | Real app role UPDATE and DELETE on audit denied. Original success remained. Privilege checks also covered TRUNCATE and schema rights |
| M | Synthetic nested metadata rejected before persistence. No marker in audit rows or captured output |
| N | Reopened Spring context and pool over the same PostgreSQL database, replayed committed receipt and claimed pending event. No process kill or server restart |

Concurrency subset comprises concurrentReplay, conflictingRaceAndIsolation, boundedLockTimeout, rollbackUnderContention, exclusiveWorkersAndCompletion and skipsLockedWork. Failure subset comprises dispatchOutsideTransaction, atomicReplayAndLostResponse, rollbackStages, rollbackUnderContention, interruptedDeliveryAndFencing, retriesAndExhaustion, interruptedClaimAndSchedule and abandonedFinalAttemptParks. Subsets overlap. The blocked duplicate returned SQLSTATE 55P03, then replayed after commit. A rolled-back winner allowed a contender to commit. Interrupted claim left attempts at zero. Interrupted schedule retained the original lease. The B00 pool-loss test still yields readiness 503 and liveness 200. Mid-commit network partitions and actual external delivery were not simulated.

## Local verification and footprint

Clean package 14.883 s, native Maven verify 30.742 s excluding provisioning and migration jobs. Surefire 7 unit and 3 architecture. Failsafe 16 AuditIT (15.58 s) and 7 NativeIT (2.819 s). Final 33 backend plus 603 Node (7.326 s), 636 total, zero failed or skipped. Earlier checks caught misplaced SQL in the privilege verifier and one integration error when the lock fixture requested direct FOR UPDATE. Fixed the verifier and acquired the lock using claim_event without widening grants. Initial link check ran before this report existed and required a rerun. No historical browser result counted. Auth, management, header, correlation and error regressions passed with only the three B00 health GETs public. The 73 business operations, 62 paths, 94 canonical schemas, 32 policies, 14 domains, 81 draft foreign keys, 18 lifecycles, 72 transitions, 28 events, 24 diagrams and 21 architecture decisions remain planned. Draft PGlite and Mermaid validation remains independent of native tests.

Free memory samples about 767 MB initially, 401 MB during verification and 452 MB afterwards. Available disk 39.923 to 39.506 GB. Host readings only. Maven and test JVMs retain 384 MiB heap limits. Five additional isolated clusters retained under TEMP with the literal mergebase- prefix. No PID or bootstrap files, listening ports or credential markers found in inspected cluster logs. Total 290,391,752 file bytes. Keep private and follow the [owner cleanup procedure](B00_FINAL_AUDIT.md) only with separate approval.

| Directory suffix | Port | Bytes |
| --- | ---: | ---: |
| 971e44b2-00cf-4e7c-8126-72642bd6b84b | 50695 | 57659728 |
| 66db81fc-c5ba-4c51-aae9-4e33383f9a84 | 49672 | 57794092 |
| 38ff0447-a455-4eae-8bf3-60a02501103e | 64967 | 58301087 |
| dde986af-2bd1-422a-87ca-9bd5f22e6926 | 57188 | 58301914 |
| dec8a7e9-a802-4869-8552-d8c7c6803138 | 54500 | 58334931 |

## Inventory and remaining gates

Modified .github/workflows/backend.yml, CHANGELOG.md, DEVELOPMENT_STATUS.md, README.md, backend/README.md, backend/database/verify.sql, scripts/verify-native.ps1, backend/src/main/java/com/mergebase/foundation/Database.java and backend/src/test/java/com/mergebase/foundation/{ArchitectureTest,NativeIT}.java.

Added this report, backend/src/main/resources/db/migration/V0002__audit.sql, backend/src/main/java/com/mergebase/audit/application/{Commands,Dispatch,Fingerprint}.java and audit/infrastructure/{Boundaries,PostgresCommands,PostgresDispatch}.java under that Java root. Test additions under backend/src/test are resources/fixture.sql and java/com/mergebase/audit/{application/FingerprintTest,infrastructure/AuditIT}.java. No frontend files. The executable includes both migrations and excludes the test fixture.

No identified critical or high B01 blocker. Separate engineering audit and approval required. Medium environmental risks include low host memory, pending PostgreSQL administrator patching, unverified persistent provisioning, hosted Actions, Docker and Testcontainers. CI YAML parsed locally. CI provisions a fresh database and verifies replay. The native path additionally validates the previous migration checkpoint. High production gates remain authentication, role separation for live operators, independent audit preservation, encryption and key management, retention, disaster recovery, consumer authorization and provider-specific reconciliation. Do not enable delivery or external operations based on these tests.

B02 can build on this substrate after explicit authorization. Bind verified participant identity and tenant scope to Authority, implement state, PKCE, session rotation, revocation, origin and CSRF controls, add account references and verify stale-grant denial. Operator identities remain separate. No B02 implementation.
