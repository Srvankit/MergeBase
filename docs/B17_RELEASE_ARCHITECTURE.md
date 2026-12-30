# Release architecture · Phase 2 design boundary

[BP37–38](INFRASTRUCTURE_ARCHITECTURE.md) controls. [Decisions](B17_RELEASE_DECISIONS.md) are approved subject to their conditions. Local CP2 through CP8 implementation and the function-only V0026 correction are authorized. CP9 and [CP10 acceptance](B17_PRODUCT_OWNER_ACCEPTANCE.md) are complete locally. Neither changes the release gates. Preserve Next.js, strict TypeScript, Java 21 Spring Boot modular monolith, PostgreSQL 17, Flyway, database-backed workers and transactional outbox. Additional infrastructure including object storage requires demonstrated need and separate approval.

## Deployment

```mermaid
flowchart LR
 P[Participant] --> E[TLS edge]
 E --> N[Next participant boundary]
 S[Operator] --> G[Independent staff gateway]
 G --> T[Next staff boundary]
 N --> J[Private Java 21 Spring monolith]
 T --> J
 H[GitHub hook] --> W[Dedicated bounded ingress]
 W --> J
 J --> A[Allowlisted provider APIs]
 J --> D[(Private PostgreSQL 17)]
 J --> B[Database workers and outbox]
 B --> D
 M[One Flyway job] --> D
 D --> R[Independent encrypted recovery target]
 J --> O[Private probes and telemetry]
```

## Trust boundaries

```mermaid
flowchart TD
 subgraph Untrusted
 U[Public browser]
 V[Staff browser]
 X[Provider network]
 end
 subgraph Edge
 F[Host and origin checks]
 K[MFA and signing service]
 L[Raw hook path only]
 end
 subgraph Private
 C[Participant session]
 I[Operator session and purpose verification]
 Y[Signature and delivery validation]
 Z[Locked authority and database grants]
 end
 U --> F --> C --> Z
 V --> K --> I --> Z
 X --> L --> Y --> Z
```

Two origins, separate workloads from one strict TypeScript build, private authenticated hops, no direct Spring ingress. Only edge terminates public TLS. Replace forwarded headers at known proxies, strip proof headers before trusted issuance. Use host-only Secure HttpOnly Path=/ cookies, participant Lax and staff Strict. Same-origin browser API, CSRF and exact origin/site validation, no wildcard CORS. Never route provider hooks through participant cookies. Isolate management and deployment networks. Only PostgreSQL and protected recovery material require durable storage. Retain transactional workers without Redis, Kubernetes, separate broker or public blob service.

## Options

Illustrative monthly USD budgets for small traffic, unverified planning assumptions excluding tax, labor, paid identity seats, legal review and excess traffic. No quotes, procurement or availability commitments.

|Model|Compute, network and trust|Data, operations and delivery|Budget and limits|
|---|---|---|---|
|A recommended now|Existing machine, loopback Node and JVM, local cert, controlled signer, no public domain. Separate private staging later needs DNS, TLS and independent issuer|Disposable PG, persistent dev kept separate, local encrypted drill, manual signed bundle and private probe logs|$0 incremental locally. Temporary staging $10–40 if approved. Cold starts and RAM contention, no HA, no public ingress|
|B initial public candidate|Always-on VM running isolated Node services and JVM behind TLS proxy, separate managed gateway, own participant/staff DNS and private DB network|Managed PG with PITR, independent encrypted backup, small monitoring endpoint, approved rolling or maintenance-window replacement|$15–35 compute + $20–50 DB + $10–40 gateway, DNS, logs and backups = $45–125. Single compute failure domain, restart cold path, scale vertically then replicate|
|C sustained scale|Load balancer, redundant warm Node/JVM replicas, staff-only trust tier, managed TLS and private subnets|HA PG with off-site recovery, central telemetry and staged canary, worker lease and pool budgets per replica|$100–300 compute/network + $100–350 DB + $50–200 operations = $250–850. More keys and coordination, failover and rollout warmup still require drills|

Reject sleeping compute and ephemeral databases for persistent operations. Choose B only after sizing and funding. C needs measured pressure or availability requirements.

## Environment contract

|Scope|DB and network|Adapters and credentials|Workers and visibility|
|---|---|---|---|
|Local|Persistent mergebase_dev, loopback ports per assessment|Local cert, controlled OAuth/App and test gateway only when explicitly enabled, simulation|Manual or bounded schedules, private logs and probes|
|Test|Disposable mergebase_test per run, isolated ports|Synthetic provider, TLS and assertion fixtures, negative cases, no live credentials|Controlled clock/worker runs, assertion logs and health|
|Staging proposed|Distinct private TLS DB, restricted HTTPS origins, internal API|Environment-specific OAuth callback, App, hook keys and trusted sandbox gateway, simulation|Bounded production-like schedules, redacted metrics and test alerts|
|Production proposed|Private verified TLS DB and private upstream, separate public and restricted domains|Exact registered redirects and hook host, independent production issuer, no test switches, simulation only if explicitly approved|Named worker owner, private health and on-call alerts|

Current server/local.mjs binds both loopback hosts and boundary.mjs fixes upstream. Database.java accepts only local/test with separate owner or app secret and loopback JDBC. application-production.properties does not enable production. No deployable staging profile demonstrated. Introduce validated typed configuration only after D01–03. Abort before listening on missing, multiple or mismatched profiles, overlapping origins, development DB or issuer, invalid TLS, insecure proxy, credential overlap, unapproved callbacks, ambiguous cookies, debug overrides, enabled adapter without keys, unsafe pool or scheduler, or any live financial switch. Disabled integrations explicitly unavailable. No fixture fallback. See [secret inventory](B17_EXTERNAL_PREREQUISITES.md).

## Data and recovery

Static inventory under backend/src/main/resources/db/migration covers V0001–03 foundation/audit, 04–08 participant/operator, 09–12 tenancy, 13–16 mirror through consent, 17–18 accounting/quarantine, 19–25 marketplace through notices. Preserve all 25. backend/database/provision.sql and verify.sql support controlled roles and checks. Never run local bootstrap against a deployment. Test fresh apply then zero, plus upgrade from approved snapshots with checksum, grant, constraint, row and balance comparisons. Isolate one owner job, app without DDL, separate backup identity and time-limited audited break glass. Default Hikari 3, test 2, allowed 1–8. Budget all replicas plus workers below DB cap with migration and recovery reserve. Benchmark indexed cursor and tenant predicates on synthetic data, inspect plans and lock waits before any forward-only tuning. Keep provider reads outside transactions, revalidate mutable authority inside locked commands, commit audit, idempotency and outbox together.

D04 requires encrypted independent storage. Plan daily encrypted base backups and continuous WAL archival to separate custody for persistent deployments, 14 days staging and 30 days production under the approved backup windows. Weekly archive checks proposed, monthly isolated restore and pre-release drill required. Target RPO ≤15 minutes and RTO ≤4 hours measured respectively by last recoverable committed point to interruption and interruption to verified reopening. Check key availability, replay point, counts, tenant permissions, session revocations, immutable ledger balance, receipt uniqueness, pending obligations and queue positions before switching. Preserve withdrawal and deletion decisions across restore. No automatic external replay. [PostgreSQL recovery guidance](https://www.postgresql.org/docs/17/continuous-archiving.html).

On failed deployment drain workers, freeze affected writes, retain evidence, revert signed app only if schema compatible. Failed migration stops promotion. Prefer reviewed forward repair, otherwise isolated restoration and independent reconciliation. Restart frontend and rediscover state, restart API and verify session and idempotency, fail readiness during DB loss. Provider/network interruption leaves explicit degradation or uncertainty. Resume leased jobs after expiry, deduplicate webhook and outbox redelivery, reconcile missed events. B15 scan restart can revisit receipts and lacks durable per-consumer quarantine. Escalate stuck items rather than assuming automatic repair. Expired certificates close ingress until renewed. Rotate compromised credentials, invalidate affected sessions and recheck denials. Platform owns recovery, security owns access, two independent financial reviewers resolve contradictions under approved policy only.

## Threat and monitoring plan

Use [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) with [existing controls](BACKEND_SECURITY_REQUIREMENTS.md). Source review conveys no certification. Block promotion on missing isolation or uncontrolled sensitive disclosure.

|Residual exposure and existing basis|Proposed control and evidence|
|---|---|
|Session theft, stale roles, tenant or admin crossover despite separate cookies|MFA freshness, rotation, exact actor/resource checks and forced expiry. Denial matrix with unchanged records and rejected delayed replies|
|CSRF, reflected input, XSS and header ambiguity despite origin checks and limited CSP|Reject duplicate/unsafe headers, validate schema, encode display, stage nonce-based script CSP with report review. Exercise forms, script policy and cross-origin denials|
|SSRF, forged proxies and abuse despite fixed local targets|Explicit upstream and egress allowlists, no arbitrary redirects, bounded requests, rate limits by principal and trusted network. Confirm refusal and recovery under synthetic traffic|
|Hook spoofing, replay, financial duplication and audit alteration|Signature before routing, immutable digest and conflict checks, command key/context binding and DB grants. Race duplicate deliveries and compare postings and audit counts|
|Credential, dependency, backup and fixture exposure|Separate keys and roles, signed builds, SBOM and secret scans, graph and offline failure checks, restore-access denial and audit review|
|Privileged operational misuse or disclosure after consent loss|Time-box access, independent review, redact telemetry, reauthorize every projection, verify withdrawal through restore and cache invalidation|

Current Actuator health hides details, readiness includes DB, disk probe disabled, logs carry correlation. Require internal live/process and ready/DB plus compatible-schema probes, separate dependency degradation. Emit structured time, version, operation class, safe outcome, latency and random correlation only. No URLs, payloads, tokens, contact, repository details, actor labels or amounts. Separate audit retention from logs. Start with private counters and lightweight collector. Test redaction and alert delivery.

Proposed alerts: two failed probes 30 seconds apart or 5xx above 2% for five minutes with sufficient traffic → platform checks DB, deployments and rollback. Pool above 80% or CPU/RAM above 85% for ten minutes, disk below 20%, query p95 above 200 ms or API target missed → inspect queues and plans. Worker heartbeat absent two periods, oldest outbox/hook over two minutes or quota near exhaustion → throttle and reconcile. Five signature failures/minute or abnormal auth denials → security review. Any privileged anomaly, imbalance, duplicate suspicion, quarantine or unknown financial outcome → immediate independent triage, freeze affected scope and prohibit automatic write retries. Certificate warnings at 30/14/7 days. Record decisions and recovery proof before closing incidents.

## Implementation boundaries for the six deployment gaps

|Gap|Future change and explicit limit|Gate|
|---|---|---|
|Local/test datasource only|CP2 isolate a typed staging/production connection path in foundation/Database.java and profile configuration. Validate peer name, CA, private destination, role and timeout. Keep local defaults confined to local/test.|V02/05 wrong host, profile and credential denials|
|Loopback HTTPS|CP2 keep frontend/server/local.mjs local. Share reviewed route logic in boundary.mjs with a dedicated entry for validated ingress origins, trusted proxy identity and private API destination. No user-controlled routing.|V01/06 host, cookie and spoofed forwarding checks|
|Production database disabled|Separate support from activation. CP2 define default-off boot interlock. CP4 test isolated authorization, one Flyway job and least-privilege grants. No production connection, credentials or migration change here.|V05/24 require authorized environment before enabling|
|Staff issuer unavailable|CP3 verify pinned gateway integration and fail unavailable without it. No new identity authority, browser signing or production fixture.|V06/25 actual controlled gateway evidence before deployment|
|Incomplete manifests|CP2 specify portable non-root frontend, backend, migration and worker process definitions with private networks, health, limits, drain, secret references and recovery target. No host creation.|V04 clean start and reversal|
|No promotion control|CP7 bind signed digests to reviewed tree and environment approvals. Preserve both CI fixes. No settings changes or automatic public rollout.|V15/23/29 approval and rollback logs|

## PostgreSQL network review · read-only

The Windows service points at the inspected PG17 directory. Wildcard listen configuration and TCP 5432 on 0.0.0.0 and :: were observed. Four inspected TCP HBA records use loopback and SCRAM, including replication. Normal loopback rules cover all databases and roles. All three effective firewall profiles are enabled with inbound Block defaults. Active port-filter enumeration returned access denied. No remote reachability test, effective rule reload check or database login was attempted. Wildcard listening alone establishes neither public access nor isolation.

Before approving exposure, obtain authorized administrator evidence for effective service arguments, active configuration and HBA paths, include files, first-match order, reload status, interface scope, program/port exceptions, IPv6, NAT and any network forwarding. Compare against [PG17 HBA semantics](https://www.postgresql.org/docs/17/auth-pg-hba-conf.html). Prefer loopback-only local binds after checking other users and obtaining separate permission. Prove allowed app and migration role access and refused unrelated roles on disposable infrastructure. For deployment require no public DB endpoint, explicit private workload and maintenance source allowlists, TLS peer verification and separate backup access. Obtain sanitized positive and denied test results from approved internal and external test locations before V24. Missing evidence blocks deployment. Do not change the shared service, firewall or HBA under this plan.

## Financial transaction lock order

V0026 is an approved forward replacement of finance_step and resolution_lock. No table, authority, signature, isolation, owner or grant changes. This rule covers the shared actor and business locks. It does not assert a total order over unrelated database work.

### Evidence and graph

At 2026-12-30 01:14:50.735 IST the disposable cluster 59ec2b33-ef66-499f-a897-4edbf80cda5b recorded PostgreSQL deadlock_detected (SQLSTATE 40P01 by condition, numeric code absent from the text log). Victim PID 12192, XID 2606, ran SELECT finance_step($1,$2,$3,$4). It requested ShareLock on XID 2607 while taking FOR SHARE on account tuple (2,1) via finance_guard. PID 21048, XID 2607, ran SELECT governance($1,$2,$3,$4,$5,$6::jsonb,$7,$8) and requested ShareLock on 2606. The reciprocal transaction waits are explicit in server.log. The account row is observed. The peer tuple and arguments were not logged. Source and the controlled barrier explain the proposal edge.

PostgresGovernance.review opens a transaction and resolves the principal. V0004 participant locks account then session FOR UPDATE even with idle zero. V0015 governance_role rechecks session, account and role FOR UPDATE. V0016 locks the proposal FOR UPDATE before shared issue and repository authority. Maintainer decisions retain command admission, conditional edition and current grants. PostgresFinance.fund uses Commands for the actor and receipt, finance_begin for proposal then exclusive issue and current review, and commits the intent separately. Its next transaction previously held proposal, issue and funding FOR UPDATE while requesting sponsor account FOR SHARE. This closes the cycle when review owns the account and awaits the proposal. Spring maps data access or transaction failure to neutral HTTP 503 via Problems. The affected dispatch failed before external simulation I/O. No automatic retry.

### Enforcement

1. Resolve the participant before business locks. An internal dispatch or activation has no browser actor, so lock sponsor and consenting reviewer accounts FOR SHARE in UUID order from the immutable funding, specification and consent links before locking the proposal. These locks carry no eligibility decision. Keep finance_guard after locking the issue and funding, including the current role, installation, organization, grant period, freshness, quarantine and consent checks. Timeout only records the existing uncertain outcome.
2. Within the funding path, acquire proposal then issue then funding. Keep the exclusive issue fence before consent projection for competing sponsors. Signed finance_delivery locks proposal, issue and funding before receipt reconciliation. Contradictory evidence remains quarantined. Commit receipt separately before activation. Keep balanced posting, outbox and audit in the business transaction. Only a committed positive dispatch fence permits provider I/O.
3. For adjudication, settlement, payout dispatch, receipt and close, resolution_lock first takes ordered shared account locks on known resolution_parties before ordered hunter advisory locks, issue, bounty, competition, claims and funding. Existing participant-set drift checks and independent authority checks under lock remain mandatory. The pre-read cannot authorize a winner or a payout. Dispute and staff checks remain local to their commands.
4. Repository sync fences installation and grant mutations with version checks. Grant changes invalidate continuity and cannot substitute for review. Command receipts remain principal and operation scoped. Outbox consumers use bounded leases and receipts. Neither background projection nor delivery grants new financial execution authority. No global mutex, timeout increase or blind retry. New writers joining these paths must not take an exclusive business lock and then first request an initiating actor account held by the opposing command.

IdentityIT.governanceWaitsBeforeDispatchAuthority holds the real participant transaction, observes a worker waiting via pg_blocking_pids and pg_locks, then calls the real review in the same transaction. The worker must complete after review commits. Two independent fixtures cover injected rollback before provider I/O, dispatch audit cardinality, a stable command receipt, absence of premature activation and repeated simulated evidence with one bounty, three journals and zero net postings. This tests the observed inversion. Changes to participants, independent repository races and production workload remain distinct risks.

## Final local V11 evidence

The product owner confirmed the existing D09 distinction. V11 requires bounded local diagnostics and timeout triage. V27 still requires representative route and device-class p75 INP at or below 200 ms. A first key duration is a diagnostic sample. Experimental styles stayed inside isolated browser contexts. No runtime, policy, budget or release authority changed.
