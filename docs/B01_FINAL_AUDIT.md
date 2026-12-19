# B01 final engineering audit

**Passed with documented limitations** for the local engineering scope. The [implementation report](B01_IMPLEMENTATION_REPORT.md) records the incoming 33-test baseline. The [runbook](../backend/README.md) describes the current procedure. No authorization for production or B02.

## Findings and decisions

| Severity | Failure condition | Correction and evidence |
| --- | --- | --- |
| High, resolved | Table-wide SELECT exposed the bearer token of another worker. A runtime reader could finish a live claim it did not acquire. | V0003 grants named columns, exposes only a generated leased flag and returns tokens to successful claimants. Claim diagnostics redact the token. databaseGuards verifies denial and a rejected foreign token. |
| Medium, resolved | Completion could evaluate expiry before waiting for a row lock. | The owner function obtains the matching lock first and checks the clock again. Expired and superseded workers cannot retry, park or consume. |
| Medium, resolved | A bare Java ACK could bypass a handler. A consumer suppressing a database error could report success after PostgreSQL aborted its transaction. | Direct finish accepts retry or park only. poll requires a decision and consume runs local writes before commit with a final SQL check. Concurrent completion and caughtDatabaseFailureCannotReportSuccess cover both. |
| Medium, resolved | Column lengths alone allowed noncanonical principal strings, resource aliases and malformed event references. A standalone receipt could be committed without its audit. | V0003 adds canonical checks, a deferred receipt FK, bounded and timestamp-checked envelopes, matching audit references and terminal state constraints. Negative SQL fixtures cover missing principal, malformed scope, duplicate key and invalid publication. |
| Medium, resolved | The migration marker alone did not check required objects or effective token permissions. | Startup checks three successful versions, required relations, function access and token privacy. Both app roles run catalog assertions. |
| Low, resolved | Original tests did not prove a waiting contender, revoked replay at the second authorization, timing bounds or actual database restart. | Added blocking PID observation, replay denial, scope matrix, bounded jitter samples and isolated server restart evidence. |

## Audit matrix

| Gate | Verified behavior and limits |
| --- | --- |
| BA01 | Initial feature/b01-audit-idempotency-transactions at 9b1bb41133f73aad257eb8131005b4d9c51f4f2b matched upstream. Ten modified, eleven new, none staged. Git fsck and all 19 ancestors passed. Recovery 79d9b49 preserved. |
| BA02 | Five audit-owned relations retain F17 names and keys. V2 attribution, metadata and lease extensions and V3 guards implement the local trust substrate. No other domain tables. |
| BA03 | V0001 and V0002 preserved. Flyway validated a fresh install (3 then 0) and B00 upgrade (1 then 2 then 0). No clean or repair. |
| BA04 | Three non-null receipt key columns, deterministic text sentinels for missing identity or organization, exact UUID format and versioned digest. Composite unique constraints cover inbox delivery, aggregate revision/type and event/consumer. audit_trace and partial job_due support lookup. |
| BA05 | claim_event and finish_event are owner functions with static SQL, qualified tables, pg_catalog then mergebase then pg_temp, no PUBLIC execution. Tested invalid duration, disposition and wrong token. verify_audit_reference is an invoker trigger. |
| BA06 | Both runtime grants checked with verify.sql. No inherited roles, DDL ownership, temporary schema creation, PUBLIC table access or sequence dependency. Negative history, inbox, receipt, token and acknowledgement access verified. |
| BA07 | TransactionTemplate over JpaTransactionManager, REQUIRED with outer guard. READ COMMITTED, 2 s lock, 5 s statement and 10 s transaction settings. Tested shared visibility and actual lock timeout. No assertion of hard cancellation of arbitrary Java code. Callbacks have no checked throws contract. |
| BA08 | Insert first under unique constraint. Uncommitted work remains invisible. Success returns only after commit. Exceptions before commit roll back all four writes. |
| BA09 | Actor records and callbacks are constructible by trusted Java code. They are not authentication. Only synthetic database fixtures exercised USER and OPERATOR. No client binding or public controller. |
| BA10 | Authorization precedes reservation and runs again on collision. Revocation at either point denied replay. Replays and conflicts reveal no other scope's result through the coordinator. |
| BA11 | Principal includes category, identity and organization. Operation includes action, resource type and UUID per API architecture. A different target is independent. Later global economic uniqueness needs additional constraints. |
| BA12 | SHA-256 v1, exact numeric normalization including negative zero, typed length-prefixed UTF-8, sorted keys, null versus omission, Unicode and ambiguous pairs checked. Adapter owns the projection and digest. No collision or secrecy guarantee. |
| BA13 | Two and four callers, two backend PIDs. Unique winner, conflicting input, independent scope, observed blocking, aborted winner, 55P03 and replay verified. |
| BA14 | Append-only app grants. UPDATE, DELETE and transactional TRUNCATE denied. Actor fields, operation, reference, version and correlation verified. Independent failure records require an outer call after rollback. Owners remain trusted. |
| BA15 | Only enumerated source values. Nested, extra, oversized, bearer, password and token markers rejected. Audit, envelope and captured application output checked. Operation labels must be server constants. |
| BA16 | Required effect, receipt, audit and one audit.recorded.v1 envelope committed together. Injected audit and publication failures left no partial result. Domain-specific future event policy remains deferred. |
| BA17 | Pending and scheduled rows use next_run. Claims have fresh tokens. ACK and park terminal. No ordinary redrive. |
| BA18 | SKIP LOCKED, concurrent claim, expiry before reclaim, fresh fencing and stale failure verified. Handler runs outside the claim transaction. |
| BA19 | Local receipt audit.dispatch.v1 commits with the fenced update and local effect. Losing completion cannot run the effect. A trusted handler or claimant still declares its result. SQL cannot prove external work. |
| BA20 | One event, default five attempts, 30 s lease, equal jitter over 50–100% of capped exponential delay (1 s base, 5 min cap). Tests shorten policy and exercise final crash parking on next poll. Unknown exceptions park. Scheduler off. |
| BA21 | Simulated lost response and worker interruption, real Spring context replacement and orderly isolated PostgreSQL process restart. No abrupt kill, OS failure, dedicated application JVM crash or network partition injection. |
| BA22 | Transaction hooks, fixture triggers, rollback and consumer failures checked against stored rows. Test fixture and tests excluded from executable. |
| BA23 | webhook_receipt remains empty and restricted. bytea alone provides no encryption. Verified signatures, key management and provider-specific deduplication required later. |
| BA24 | ArchUnit checks controller absence, dependency direction, cycles and persistence. Negative dispatch caller, cycle and persistence fixtures prove rejection. Reflection and arbitrary SQL remain trust boundaries. |
| BA25 | Native HTTP probes, denial, CSRF, CORS, management and metrics restrictions preserved. Backlog and bounded counter labels checked. No business route. |
| BA26 | All A–N covered below. Node suite includes all ten F14 scenarios. No browser rerun. |
| BA27 | Java 21.0.10, Maven 3.9.14 via wrapper 3.3.4, Boot 4.2.1 and convergence verified. No new dependencies. OSV returned zero matches for 124 resolved Maven entries. Host, plugins and images excluded. |
| BA28 | Read-only CI workflow, isolated PostgreSQL container, fresh 3/0 migration, fixture and verify stages inspected. Local YAML and shell syntax only. No hosted run, Docker build or Testcontainers execution. |
| BA29 | Only new disposable clusters were started and restarted. See resource table below. No unrelated database, service or machine changes. |
| BA30 | No frontend or canonical contract changes. 73 planned operations, 62 paths, 94 schemas, 32 policies and 3 operational GETs preserved. No authentication, funding, payouts, competition or other business execution. |
| BA31 | Deferred identity and replay prerequisites below. |
| BA32 | Audit, historical evidence, runbook, status, README and changelog reconciled. One local checkpoint only. |

## Scenarios A–N

| Scenario | Native evidence |
| --- | --- |
| A | Atomic join includes effect, receipt, audit and envelope with one correlation. |
| B | Identical replay returns the same reference. Concurrent replay covered. |
| C | Competing fingerprints yield one winner, one conflict. |
| D | Two and four callers commit one logical effect. |
| E | Category, actor, organization, target and operation isolate results. |
| F | Reservation, effect, audit, publication, nested and pre-commit failure leave zero partial writes. |
| G | Response lost after commit recovers the original result. |
| H | Competing workers, distinct events and held-row skipping verified. |
| I | Expired and superseded workers fenced. Consumer callback rollback preserved the lease. |
| J | Retry schedule, interrupted scheduling and later success verified. |
| K | Exhausted and abandoned final claim park. |
| L | PostgreSQL rejected runtime mutation of audit data. |
| M | Sensitive synthetic inputs rejected and absent from inspected evidence. |
| N | Context reopened with replay, pending event and retry timestamp. PostgreSQL process restart compared receipt, audit and consumer IDs plus event scheduling, lease presence, attempts and terminal state. |

## B02 and production gates

No known critical or high local B01 defect remains. B02 requires explicit authorization. Resolve the verified principal and tenant from server context, lock authoritative records, check current permissions again on replay and never trust a browser identity or digest. Require OAuth state and PKCE, session rotation and revocation, CSRF and role checks. Do not recycle subject IDs. Preserve receipt principal serialization and original organization scope across account changes. Plan tombstones for deleted accounts.

Before adding foreign keys inventory real USER and OPERATOR IDs against the correct authoritative records. No persistent database was queried here. Never copy synthetic test identities into production. Stop on orphans or ambiguous identity mappings. Create account first in B02, add a non-cascading user_id FK NOT VALID and validate after reconciliation. Repeat separately for operator_id and operator in B03. SYSTEM and WORKER retain null identity columns. Do not rewrite audit history or assign invented accounts.

Production remains blocked on authenticated trust boundaries, managed secrets and encryption, independent audit protection, restore testing, live consumer authorization and provider reconciliation. The app role is a trusted local infrastructure identity with authority to claim and acknowledge jobs. Split privileges before introducing unrelated worker trust domains. A successful ACK means local acceptance only. Delivery attempts can repeat after a crash. Do not auto-retry unknown financial outcomes. Host patching and persistent provisioning are administrator gates. Hosted CI, container portability and hard crash testing remain open.

## Final local evidence and inventory

The initial audit build hit a test-helper signature error, corrected before running the suites. First native run passed 41 tests. Final clean package 24.865 s and native verify 31.844 s. Nine unit, four architecture, 23 AuditIT and seven NativeIT passed, zero failed, errored or skipped. The application rejected the B00-only schema before upgrade. Both native runs compared state across a real orderly PostgreSQL restart. The 603 Node tests are separate, including A–J. No browser rerun.

Host samples were 809 MB free initially, 567 MB during integration and 818 MB later. Disk samples were 40.832 and 40.638 GB free. No peak inference. Sequential builds, 384 MiB heap limits and two test connections. Both new directories below remain in the owner's TEMP folder. No server PID, occupied port, bootstrap file or credential markers found in inspected logs. No deletion. Use the [owner procedure](B00_FINAL_AUDIT.md) only after independent approval.

| Directory | Port | File bytes |
| --- | ---: | ---: |
| mergebase-2048e9f8-d4f3-41fa-9472-5669981a0e0b | 55958 | 74888534 |
| mergebase-1ccd0a16-c547-4f45-9d84-6536e4b2c61b | 62354 | 74897252 |

The [original inventory](B01_IMPLEMENTATION_REPORT.md) remains intact with audit edits. Three additional files are this report, backend/src/main/resources/db/migration/V0003__audit_guards.sql and backend/src/test/java/com/mergebase/audit/infrastructure/RetryTest.java. Total 24 files. No new dependencies, frontend changes or production fixtures.
