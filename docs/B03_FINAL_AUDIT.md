# B03 final engineering audit

## A. Executive disposition

**PASSED WITH DOCUMENTED LIMITATIONS** for the local backend. Independent administrative access remains disabled by default. No live credential, tenant, privileged business action or deployment was enabled.

## B. Repository integrity

Initial branch feature/b03-administrative-security-boundary, HEAD 7ca54f6f9674833075615a57736c3250419d66f3, even with cached upstream. Verified 18 frontend and three backend ancestors, including a504acd, db83438, ac9c63a and ba2e89e. backup/f15-recovery still pointed to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No active Git operation. Initial 15 tracked modifications and 15 untracked additions, zero staged. No frontend, lockfile, contract or V1–5 changes. Final inventory in W and commit verification in Z.

## C. Audit module matrix

Native evidence refers to the final isolated PostgreSQL run. Numbers in parentheses refer to additional scenarios in P. Inspection alone is labeled where relevant.

| ID | Review | Local evidence and limits |
| --- | --- | --- |
| AS01 | Repository and baseline integrity | Git ancestry, recovery and diff checks in B |
| AS02 | Architecture and scope reconciliation | F17 draft tables and policies compared to E–N |
| AS03 | Migration integrity | Flyway fresh, staged, repeat and startup checks in F |
| AS04 | Operator identity integrity | enrollmentAndLifecycle and dual connection uniqueness tests |
| AS05 | Gateway subject binding | Exact issuer, subject and enrollment lookup. Unknown subject refused (7) |
| AS06 | Owner-only operator provisioning | manage_operator owner guard and runtime denial (14) |
| AS07 | Operator activation and permission assignment | activationFaultAndAuthorityRace and grant rollback (19) |
| AS08 | Operator lifecycle enforcement | Disable and replacement invalidate old proof and sessions (8,17) |
| AS09 | Gateway trust configuration | GatewayConfigTest rejects insecure, shared or missing configuration |
| AS10 | Gateway signing-key pinning | Single RSA pin, no kid selection or key fetch. Replacement test (9) |
| AS11 | Signing algorithm enforcement | RS256 only. RS512 and unsigned rejected (3) |
| AS12 | Gateway signature verification | Offline issuer positive plus changed signature, payload and header negatives (1–3) |
| AS13 | Issuer and audience validation | Wrong or absent issuer, empty and multiple audiences rejected (4) |
| AS14 | Assertion temporal validation | Fixed clock boundary test plus signed time negatives (5) |
| AS15 | Assertion purpose and context binding | Wrong purpose, staff context, challenge and account rejected (10) |
| AS16 | Phishing-resistant MFA assurance | Exact signed acr and recent auth_time (6). Real ceremony deferred |
| AS17 | Gateway assertion parsing | Bounded compact JWT and strict JSON checks. Duplicate claims and malformed fields refused |
| AS18 | Gateway signing-key rotation | Single-pin restart replacement verified (9) |
| AS19 | Gateway compromise and revocation semantics | Existing cookie survives pin change. Disable revokes (8). Emergency procedure inspected |
| AS20 | Authentication challenge generation | UUID transaction with keyed nonce, two-minute SQL expiry |
| AS21 | Authentication challenge consumption | Invalid material leaves legitimate challenge usable (11) |
| AS22 | Assertion replay prevention | Durable challenge consumption across context restart (13) |
| AS23 | Concurrent authentication | HTTP race plus barrier on two distinct PostgreSQL backend PIDs (12) |
| AS24 | Administrative authentication failure handling | Generic rejection and injected failure responses (7,8,19) |
| AS25 | Administrative credential confidentiality | Storage, response, output and telemetry markers (20) |
| AS26 | Operator session token generation | SecureRandom 32 bytes inspected. Issued credential format and rotation asserted |
| AS27 | Operator session storage protection | Digest uniqueness and runtime DML denial. Collision fails insert by constraint |
| AS28 | Administrative cookie security | GatewayFixture checks issued flags. Duplicate and malformed cookies denied |
| AS29 | Session fixation prevention | Planted identifier remains invalid. Authenticated cookie independently generated |
| AS30 | Operator session expiration | Fixture exact deadline and idle/absolute HTTP tests. Rejections leave activity unchanged |
| AS31 | Operator session rotation | Concurrent rotation, failed rotation and predecessor replay tested |
| AS32 | Operator session revocation | Disable and logout races (18). In-flight limits in J |
| AS33 | Independent logout | IdentityIT verifies independent logout. Repeated logout rejected |
| AS34 | Authoritative operator principal binding | Resolver ownership and forged metadata negatives |
| AS35 | Participant/operator security isolation | IdentityIT mixed credentials, including both invalid (16) |
| AS36 | Spring Security filter-chain enforcement | Ordered stateless chains. Alternate methods, suffixes, trailing slash and unmapped paths rejected |
| AS37 | Administrative role and permission integrity | ReportPolicyTest and V6 role allowlist. Unknown grant denied |
| AS38 | Current authorization enforcement | permissionScopingAndRace verifies current grant across a change |
| AS39 | Privilege escalation prevention | Runtime activation, provisioning and grant denied. No role promotion (15) |
| AS40 | Sensitive-operation authorization | Review and settlement remain denied. Future separation of duties deferred |
| AS41 | Administrative CSRF and CORS | Exact CORS preflight, wrong origin and mixed CSRF tests |
| AS42 | Administrative API contract reconciliation | Five routes compared to canonical schemas in N |
| AS43 | Partial reporting authorization endpoint | Authorized empty collection only. Unknown area and query denied |
| AS44 | OPERATOR audit attribution | Correlation and OPERATOR metadata asserted. Failed authentication uses SYSTEM |
| AS45 | Administrative idempotency | Current authority on scoped challenge and logout replay |
| AS46 | Transactional outbox integration | AuditIT delivery regression and outbox fault rollback (19) |
| AS47 | Operator foreign-key integration | Rolled-back mixed historical attribution rehearsal and orphan rejection |
| AS48 | Database privilege and function security | verify.sql catalog checks and live runtime SQLSTATE 42501 checks |
| AS49 | Authentication abuse and retention | Body cap, bounded assertion and local budgets. Historical 429 evidence. No load claim |
| AS50 | Architecture enforcement | ArchUnit cycles, forged principal and misplaced JWT verifier fixtures |
| AS51 | Original scenario completeness | Individual original dispositions in O |
| AS52 | Intermediate failure investigation | Four historical failures traced in Q |
| AS53 | Restart and failure recovery | Context, pool and database recovery in T |
| AS54 | Production configuration safety | Production profile and unsafe gateway configuration rejected. No automatic admin |
| AS55 | Dependency, build, CI and container integrity | Wrapper, convergence, JAR and advisory checks in U |
| AS56 | Existing milestone regression | Full native, Node, draft and API results in R |
| AS57 | Resource and database safety | Retained server and resource checks in V |
| AS58 | Real gateway integration readiness | Runbook reviewed. Live release prerequisites outstanding |
| AS59 | B04 readiness | Integration boundaries in Y. No B04 work |
| AS60 | Final documentation and acceptance | Documentation and local acceptance record in W–Z |

## D. Findings and remediation

| Severity | Failure and affected invariant | Correction and verification |
| --- | --- | --- |
| Medium | A rejected second proof could spend a legitimate pending challenge, denying a valid retry | Validate signed context first, bind the nonce to the predecessor digest and retain atomic reservation. Tests 10–13 and 18 |
| Medium | The decoder was responsible for both wire interpretation and verification. Local policy did not independently reject duplicate fields, unexpected key-selection headers or coercible times | Enforce canonical bounded segments, strict UTF-8 JSON, unique fields, explicit header shape and integral dates. Negative signed fixtures and fixed boundary tests in G |
| Low | Key replacement, rollback on activation, verifier ownership and mixed invalid credentials lacked direct evidence | Added context replacement, fault injection, architecture rejection and IdentityIT coverage |

No unresolved critical or high local defect identified. The parser change is defense in depth. No prior signature bypass was demonstrated.

## E. Architecture decision reconciliation

The original decision was embedded in [implementation section C](B03_IMPLEMENTATION_REPORT.md#c-architecture-reconciliation) and the [runbook](../backend/README.md#b03-operator-setup-and-release-gates). No standalone B03 ADR was present. This section records the acceptance interpretation. One trusted gateway per database owns factor enrollment and identity proof. One pinned public key verifies signed short-lived staff and phishing-resistant MFA assertions. Only the database owner provisions a disabled operator and explicitly activates it. No participant lookup, local factor fallback or automatic trust expansion. Preserve the issuer namespace when rotating keys. A new issuer requires separately reviewed subject reconciliation.

## F. Database and migration audit

V0006 adds operator and operator_session, reaching 12/53 planned tables. Unique staff subject, enrollment and digest, positive versions, checked roles, ordered timestamps, owner FK, same-operator predecessor FK and live/expiry indexes extend the draft. Challenges use pending session rows with null mfa_at. V0007 adds validated non-cascading operator references and partial lookup indexes to audit_event and command_receipt, deriving receipt operator ID from principal. The isolated V5 rehearsal preserves USER, SYSTEM, WORKER and OPERATOR and rejects missing parents. V0008 installs guarded routines. Owner Flyway validated a fresh 8 then 0 and staged 3 then 2 then 3 then 0. Runtime refused V3 and V5. Runtime checks presence and schema, owner validation checks checksums. No historical identity was synthesized in a persistent system.

## G. Gateway trust and cryptographic verification

StaffFilter gates requests before OperatorController. StaffGateway checks at most 2,000 characters, compact encoding, object keys, header allowlist and raw claim types. Only NimbusJwtDecoder with the configured RSA public key verifies signatures. Only RS256, optional JWT type, exact HTTPS issuer and sole intended audience are accepted. No kid, embedded key or URL selector is supported. Unknown non-authority claims confer no rights. RSA modulus range is 2048–4096 bits. Zero clock skew. iat and optional nbf cannot exceed now. exp must be later than now. Maximum lifetimes are 300 seconds for staff and 60 for MFA. Test time is fixed for exact limits. SQL checks expiry after lock waits. Replacement requires a restart with a new pin. No overlap or automatic reload. Prior cookies survive replacement. Disable affected operators and close ingress on compromise.

## H. MFA assurance and challenge security

Only signed acr=phishing-resistant-mfa with integral auth_time, matching subject, enrollment, staff_jti, challenge and nonce is eligible. Freshness defaults to 120 seconds, configurable 30–300. The database checks authentication time against challenge creation at second precision. A challenge lasts up to two minutes. The F17 consume-on-failure rule applies once a valid bound proof enters exchange. Invalid assertions are refused before admission under critical scenario 11. An admitted attempt remains spent on subsequent failure. The staff pre-session may initiate multiple challenges. Replay prevention is per transaction, with no global staff JWT blacklist. The signed test issuer cannot verify an actual authenticator ceremony.

## I. Operator provisioning and lifecycle

The owner uses manage_operator with expected version and correlation. Provision, activate, grant, replace and disable create SYSTEM evidence atomically with audit.recorded.v1. Owner identity requires a separate access trail. Changes advance authority version and revoke live rows. Replacement disables until reactivation. No default or public operator.

## J. Operator session security

A fresh opaque 256-bit credential is returned only via host-only __Host-ops, Secure, HttpOnly, Strict, root path, browser-session lifetime. A unique purpose-bound HMAC digest is stored. Five minutes idle and fifteen absolute are enforced server-side. Authorized touches are throttled to 30 seconds. Rotation preserves the absolute limit and invalidates the predecessor. A lost successful response requires fresh authentication. Confirmed logout clears only operator authority. Operator lock precedes session lock. Previously authorized in-flight work may finish before a competing change takes effect.

## K. Participant/operator isolation

The ordered Spring chain isolates /api/v1/admin/**. Stateless resolution, current authority checks, exact staff host and origin, bound CSRF and deny-by-default rules exclude participant fallback. IdentityIT tests missing, mixed, swapped, malformed and revoked credentials. Security context handling relies on Spring request cleanup. Browser cookie enforcement remains external.

## L. Administrative authorization

One named F09 role supplies read capabilities. Moderator, verification, finance and dispute reads remain scoped. Restricted Superadmin grants all defined report reads only. Unknown grants fail closed. Permission changes invalidate sessions. No review, dispute or settlement authorization can execute. Future actions require independent resource checks, separation of duties and fresh proof.

## M. B01 and B02 integration

Only the trusted resolver constructs the administrative principal. B01 rechecks eligibility before replay and binds operation, resource, actor, version and fingerprint. A live challenge may be recovered. No credential is returned on replay. OPERATOR successes and denials use authoritative IDs where established. Unauthenticated refusals use SYSTEM. Audit events produce version-one audit.recorded.v1 envelopes keyed by evidence UUID with correlation and no credential. No new business event or external dispatch. Existing participant actor and delivery semantics remain covered by IdentityIT and AuditIT.

## N. Verified API inventory

All routes below use /api/v1/admin. POST requires the corresponding CSRF token, exact origin and UUID idempotency key. Success is HTTP 200. Application refusals use correlated Problem responses. CORS preflight is handled by Spring.

| Method and suffix | Canonical ID and policy | Request and response | Evidence |
| --- | --- | --- | --- |
| GET /session | operator, operator | No body to Operator | Current cookie required, 401 bootstrap can return CSRF |
| POST /challenges | challenge, staff | Return to Redirect | Staff proof, approved path, 401 unknown and 409 conflict |
| POST /session | verify, pending | Proof to Operator | Bound MFA, fresh cookie and CSRF, 401 invalid or replay |
| POST /logout | exit, operator | Confirm to Receipt | Confirmed revocation and cookie clearing, 400 false and 403 CSRF |
| GET /reports/{area} | report, area | Empty items collection | Partial gate only, 403 scope and 400 query. No protected rows, filters or cursor support |

Four successful B03 operations plus B02's nine give 13/73 successful. Two B02 credential refusals and one partial report give 16/73 mapped, 57 deferred. Three local probes are separate.

## O. Original engineering scenario matrix

Each row records direct local checks rerun during acceptance. Method names refer to OperatorIT unless otherwise specified. Signed fixture proofs exercise verification without a live MFA ceremony.

| ID | Scenario | Executed evidence |
| --- | --- | --- |
| A | Authorized operator provisioning | enrollmentAndLifecycle records one provision and rejects login until activation |
| B | Unauthorized operator provisioning | privilegeBoundariesAndRollback denies runtime provisioning with SQLSTATE 42501 |
| C | Duplicate operator prevention | enrollmentAndLifecycle rejects duplicate subjects and enrollment IDs |
| D | Concurrent operator provisioning | concurrentProvisioningAndGrantChanges and twoIndependentConnectionsContendForEnrollment give one winner |
| E | Successful operator authentication | enrollmentAndLifecycle and noCredentialEchoOrPrivilegeFromClaims verify login, cookie and audit |
| F | Invalid operator credentials | unknownOrInvalidStaffAndFixation rejects forged, expired and wrong-audience proofs |
| G | Unknown operator identity | Same test rejects unknown subject with 401 |
| H | Restricted operator authentication | enrollmentAndLifecycle rejects disabled subject |
| I | Revoked credential authentication | Replacement rejects old enrollment even after activation |
| J | Authentication challenge replay | concurrentAuthenticationAndReplay yields one issuance and rejects reuse |
| K | Expired authentication challenge | oneUseMfaBindsIdentityAndBrowser expires the challenge in PostgreSQL |
| L | Cross-operator challenge substitution | Same test rejects other operator and other browser context |
| M | Additional authentication factor enforcement | Weak, stale, forged and misbound MFA fail. expiredProofCannotFinalizeReservedChallenge checks the SQL deadline |
| N | Credential storage protection | noCredentialEchoOrPrivilegeFromClaims checks synthetic markers across storage and output |
| O | Operator session fixation prevention | unknownOrInvalidStaffAndFixation rejects planted token before and after fresh issuance |
| P | Participant credential against administrative endpoint | IdentityIT participantAndOperatorRemainIndependent denies participant-only staff access |
| Q | Operator credential against participant endpoint | Same test denies operator-only participant access |
| R | Simultaneous participant and operator cookies | Same test resolves concurrent cookies independently |
| S | Forged operator principal | unknownOrInvalidStaffAndFixation rejects forged identity and role headers |
| T | Unauthorized administrative role assignment | permissionScopingAndRace rejects arbitrary grant and query. Signed role metadata cannot expand access |
| U | Operator without required permission | Moderator denied ledger and unknown area |
| V | Authorized administrative operation | permitted users read and authenticated logout verified in permissionScopingAndRace and corsCsrfAndOperatorLogout |
| W | Permission revocation | Grant race invalidates old cookie and new login loses users access |
| X | Restricted operator with existing session | enrollmentAndLifecycle invalidates a live session on disable |
| Y | Operator session expiration | expiryAndRejectedActivity tests idle and absolute cutoff using fixture timestamps |
| Z | Unauthorized request activity | Denied area, missing CSRF and false confirmation leave snapshot unchanged |
| AA | Operator session rotation | concurrentRotationAndLogout rejects predecessor and verifies fresh cookie |
| AB | Concurrent session rotation | Two competing proofs produce one successor |
| AC | Rotation racing with revocation | Rotation and logout produce one winner and reject old authority |
| AD | Operator logout | corsCsrfAndOperatorLogout checks one revocation, cookie clearing and replay denial |
| AE | Independent participant and operator logout | IdentityIT tests independent logout with both credentials |
| AF | Administrative CSRF protection | corsCsrfAndOperatorLogout and expiryAndRejectedActivity check missing, invalid and valid tokens |
| AG | Administrative CORS protection | Exact preflight and rejected participant origin verified |
| AH | Sensitive-operation authorization | Stale MFA rejected for reauthentication protocol. Review and settlement routes denied outright |
| AI | Authoritative OPERATOR audit attribution | noCredentialEchoOrPrivilegeFromClaims verifies actor, UUID, correlation and metadata |
| AJ | Authorization-aware administrative replay | concurrentAuthenticationAndReplay checks changed grant, disabled identity and scoped keys. Logout replay denied |
| AK | Administrative transaction rollback | privilegeBoundariesAndRollback injects row, replace, grant, rotation, audit and outbox faults |
| AL | Database privilege enforcement | Runtime DML and guarded calls refused. AuditIT covers B01 restrictions |
| AM | Restart durability | restartRetainsAuthorityAndRevocation reopens pool and context. Native PostgreSQL snapshot matches |
| AN | Production configuration safety | GatewayConfigTest rejects production, incomplete and unsafe configuration. No default operator |

## P. Additional adversarial scenarios

All passed locally with ephemeral test keys. Cases 1–5 use unknownOrInvalidStaffAndFixation and case 6 uses oneUseMfaBindsIdentityAndBrowser.

| # | Scenario | Direct result |
| --- | --- | --- |
| 1 | Forged gateway signature | Untrusted signer refused bootstrap and session |
| 2 | Modified signed payload | Modified subject and protected header rejected |
| 3 | Unapproved signing algorithm | RS512, missing signature, truncation and unknown kid rejected |
| 4 | Cross-service assertion substitution | Wrong issuer, audience and multiple audiences denied |
| 5 | Excessive assertion lifetime | Excessive lifetime, future iat and nbf refused. Fixed clock limits passed |
| 6 | Insufficient MFA assurance | Ordinary MFA, missing and weak assurance issued no session |
| 7 | Unknown operator subject | Unknown subject refused with unchanged operator snapshot |
| 8 | Disabled operator authentication | enrollmentAndLifecycle denies login before activation |
| 9 | Retired signing key | invalidProofPreservesChallengeAndRestartPreservesConsumption accepts only replacement key for new bootstrap, preserves existing cookie |
| 10 | Authentication transaction substitution | Swapped challenge ID, account and browser rejected |
| 11 | Invalid assertion against legitimate challenge | Invalid proof leaves snapshot unchanged. Valid retry succeeds |
| 12 | Concurrent assertion replay | HTTP race yields one 200 and one 401. Barrier test confirms distinct backend PIDs and one reservation |
| 13 | Replay after restart | Context restart rejects spent proof, one issue remains |
| 14 | Unauthorized runtime provisioning | Runtime manage_operator refused with SQLSTATE 42501 |
| 15 | Unauthorized permission assignment | Grant, activation and DML denied. Signed role ignored |
| 16 | Participant/operator credential substitution | IdentityIT rejects swapped values and cross-context CSRF |
| 17 | Permission revocation with active session | permissionScopingAndRace loses access on role change |
| 18 | Revocation racing with session rotation | activationFaultAndAuthorityRace rejects any successor after disable |
| 19 | Administrative transaction failure | Provision, activation, grant, replacement, rotation, audit and outbox injection tests preserve authority |
| 20 | Administrative credential leakage | noCredentialEchoOrPrivilegeFromClaims checks cookies, assertion and nonce against storage, output, response and meter identifiers |

## Q. Intermediate failures

The historical wired run recorded four mismatches. Both 503s occurred at GatewayFixture.begin. The implementation qualified ambiguous uid references in ops_challenge and ops_issue. The second pair encountered a shared authentication budget. Isolating test context groups preserved production limits. All four corrected methods passed again without sleeps or exclusions.

| Test | Original | Regression |
| --- | --- | --- |
| concurrentRotationAndLogout | 503 expected 200 | Qualified SQL, successor and logout race passed |
| privilegeBoundariesAndRollback | 503 expected 200 | Qualified SQL, injection reached intended stage |
| restartRetainsAuthorityAndRevocation | 429 expected 200 | Budget isolation, restart assertions passed |
| unknownOrInvalidStaffAndFixation | 429 expected 401 | Budget isolation, expanded denials passed |

## R. Automated results

Implementation 90, first audit 94, final **96 distinct backend passes**. Clean package ran 17 unit/component and 9 architecture tests. Native verify repeated those 26 and added AuditIT 23, NativeIT 8, IdentityIT 21 and OperatorIT 18. Zero failures, errors or skips. Scenario evidence overlaps these methods. Node passed 603/603 including F14 A–J. No browser rerun. Architecture covered 14 modules, 18 gates and 73 operations. Draft checks covered 53 tables, 81 FKs, 11 negative cases and 24 diagrams. Redocly minimal validated both APIs.

## S. Architecture and database security

ArchUnit checks ownership and cycles with negative fixtures for principal and decoder access. Catalog checks cover owner, schema privileges, public execution, fixed pg_catalog, mergebase, pg_temp search paths and application grants. Runtime cannot directly manage operators or mutate sessions. Six guarded routines require a separate capability. The application holding that capability is trusted. The database cannot verify gateway signatures independently. Test helpers are excluded from the JAR. Credential pattern checks are heuristic.

## T. Recovery

Verified context and pool replacement, consumed-proof rejection and orderly PostgreSQL restart. Snapshot compared operator enrollment and state, sessions, receipts, audit IDs, delivery and consumer state. Injected failures simulate interrupted writes. No same-state application JVM restart, abrupt termination, real network partition or live gateway outage was tested.

## U. Build, CI and containers

JDK 21.0.10, wrapper Maven 3.9.14, Boot 4.2.1, Hibernate 7.4.18.Final, HikariCP 7.1.0, JDBC 42.7.15, Flyway 12.11.0 and PostgreSQL 17.10. Convergence, package, executable migration and native verify passed. Sole direct addition is managed Spring Security JOSE 7.2.1 with OAuth2 core 7.2.1 and Nimbus 10.9.1. [Spring advisory](https://spring.io/security/cve-2026-59480/) lists 7.2.1 as fixed for an authorization server issue. The [Nimbus advisory](https://github.com/advisories/GHSA-xwmg-2g98-w7v9) affects earlier versions. Targeted review only. CI masks random capabilities and uses disposable PostgreSQL 17. Hosted CI and container configuration inspected only.

## V. Resources

Free memory and disk samples in bytes were 620544000 and 36025982976 before build and 988459008 and 35877588992 after native tests. No peak measurement. Sequential runs, 384 MiB Maven and test caps, 256 MiB migration heap and two test connections. Package 23.155 s, native Maven 42.913 s, Node 6.654 s. All B03 TEMP directories retained with no PID, listener on recorded port, bootstrap file or scanned server credential marker.

| Run | Directory | Bytes | Port |
| --- | --- | ---: | ---: |
| b03audit1native | mergebase-e94d315a-c5db-49fc-8a28-a695e101c4c0 | 77440900 | 54651 |
| b03audit2native | mergebase-c1f01402-d210-4a6d-b8ab-4e011ce5e9bb | 77514854 | 65032 |
| b03basenative | mergebase-0fc48da1-5f8e-475b-baae-7d55792ca17d | 76526093 | 53975 |
| b03finalnative | mergebase-1cc76fb6-c5d5-4e3f-93ee-41ce64295f31 | 77406348 | 51309 |
| b03retrynative | mergebase-9ce3708a-4520-493e-8915-e3fd5e7c544c | 77381687 | 63028 |
| b03schemanative | mergebase-35557136-0462-40dc-81ce-bc6602ff23f3 | 77041158 | 53615 |
| b03wirenative | mergebase-0c1eb21d-7562-4f55-890e-92cf3b9abb01 | 77643829 | 63135 |

## W. Documentation and files

15 modifications followed by 16 additions. Root status, overview, changelog, backend runbook, implementation history and final audit record the decisions and limitations.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/pom.xml
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/resources/fixture.sql
scripts/verify-native.ps1
backend/src/main/java/com/mergebase/admin/api/OperatorController.java
backend/src/main/java/com/mergebase/admin/application/StaffAccess.java
backend/src/main/java/com/mergebase/admin/domain/ReportPolicy.java
backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java
backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java
backend/src/main/java/com/mergebase/foundation/StaffFilter.java
backend/src/main/resources/db/migration/V0006__operators.sql
backend/src/main/resources/db/migration/V0007__operator_references.sql
backend/src/main/resources/db/migration/V0008__operator_sessions.sql
backend/src/test/java/com/mergebase/admin/domain/ReportPolicyTest.java
backend/src/test/java/com/mergebase/admin/infrastructure/GatewayConfigTest.java
backend/src/test/java/com/mergebase/verification/GatewayFixture.java
backend/src/test/java/com/mergebase/verification/OperatorIT.java
backend/src/test/resources/operator-upgrade.sql
docs/B03_IMPLEMENTATION_REPORT.md
docs/B03_FINAL_AUDIT.md
```

## X. Remaining limitations

No local acceptance or B04 technical blocker identified. Live verification requires gateway selection, issuer and pin custody, enrollment and recovery, actual phishing-resistant ceremonies, emergency revocation and HTTPS browser isolation. Production also requires live GitHub, persistent provisioning, host patching, CI, Docker, crash testing, independent assessment, retention and distributed abuse controls. Local minute budgets (240 source, 60 authentication, 180 operator, 2048 buckets) reset on restart. Expired records accumulate. No load guarantee.

## Y. B04 readiness

Requires separate authorization. Resolve current participant membership, bind permissions and command keys to tenant, recheck revocation, test cross-tenant refusals and preserve actor and organization audit attribution. Operator status grants no tenant membership. No B04 work started.

## Z. Final local commit

The containing commit identifies the audited snapshot under **feat: establish independent administrative security boundary (B03)**. The accompanying handoff records the post-commit hash, tree comparison, diff totals, ancestry, status and divergence without a second commit.
