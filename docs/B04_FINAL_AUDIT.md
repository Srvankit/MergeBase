# B04 · Company tenancy final engineering audit

## A. Executive summary

**PASSED WITH DOCUMENTED LIMITATIONS** for local engineering. Two security corrections and stronger regression coverage. No new business operation, library, table beyond the two approved, production enablement or frontend integration. The [implementation report](B04_IMPLEMENTATION_REPORT.md) records the earlier 107-test baseline.

## B. Repository integrity

feature/b04-company-tenancy started this review at 164d4943de5ea771b2856761a9ed83d7d73153fd with 16 modified and 13 new paths, empty index, upstream 0/0 and no pending operation. Its tree matched B03. Verified F00–F17 and B00–B03 ancestry including ba2e89e, ac9c63a, db83438, a504acd and 4333df7. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No history change to those milestones.

## C. Approved architecture reconciliation

Reconciled F17 draft DDL, policy and lifecycle contracts, events, API inventory, ownership matrix, B00–03 audit controls and organization access rules. Owner approval limits B04 to organization and membership, three canonical APIs, one active owner and trusted internal management. No public provisioning, seat management or verification, invitation credentials or delivery, departure, transfer, operator override or independent legal verification. No funding, recruitment, synchronization or notification authority follows from membership.

## D. TA01–TA60 audit matrix

Each row passes within the stated local boundary. R and S identify executable evidence. External gates in Y remain open.

| ID | Review | Evidence |
| --- | --- | --- |
| TA01 | Repository integrity | Baseline, ancestry, tracking and recovery checked in B |
| TA02 | Approved architecture compliance | F17 operation, ownership and policy comparison in C |
| TA03 | Database inventory reconciliation | V9–12 and catalog probes in F |
| TA04 | Migration integrity | Clean, partial startup, upgrade and repeat gates in F |
| TA05 | Historical data migration | company-upgrade.sql actor and orphan checks |
| TA06 | Organization identity | Bootstrap UUID and immutable identity triggers |
| TA07 | Slug normalization and uniqueness | Boundary inputs and competing inserts in Bootstrap and Authority |
| TA08 | Organization profile contract | Profile and Confidentiality verify typed fields and publication |
| TA09 | Organization lifecycle | State exercises permitted transitions and restriction |
| TA10 | Organization creation atomicity | Bootstrap and injected failures in Rollback |
| TA11 | Initial owner eligibility | Authority and Bootstrap reject ineligible and expired sessions |
| TA12 | Single active owner integrity | Fixture and unique owner index reject a second seat |
| TA13 | Ownership continuity | Deferred check and owner guard in H |
| TA14 | Membership persistence | Unique scope and FK checks in V9 |
| TA15 | Membership role model | Seats verifies three roles and rejects elevation |
| TA16 | Membership activation and restoration | Seats checks explicit reactivation with stable ID |
| TA17 | Membership revocation | Removal observed with same cookie in Seats |
| TA18 | Membership role modification | Races and Seats verify versioned role changes |
| TA19 | Internal provisioning trust boundary | Authority, Guards and verify.sql reject public and runtime control |
| TA20 | Internal administration audit integrity | V12 and Seats verify scoped SYSTEM evidence |
| TA21 | Authoritative tenant context | B02 subject and V11 lock path in L |
| TA22 | Current membership authorization | Authority and Seats repeat authorization after change |
| TA23 | Cross-tenant read isolation | Pages and Rotation isolate results after removal |
| TA24 | Cross-tenant mutation isolation | Profile and Authority reject other tenant targets |
| TA25 | Object-level authorization | Scoped membership lookup and target tests in Seats |
| TA26 | Public company projection | Confidentiality checks field allowlist and hidden profiles |
| TA27 | Organization seat collection | Pages checks bounds, sort, filters and parallel sessions |
| TA28 | Signed pagination integrity | SeatQueryTest, Pages and Rotation reject changed bindings |
| TA29 | Pagination signing key protection | Remediated key separation and replacement in N |
| TA30 | Conditional profile update semantics | Restart, Profile and Serialization check validators |
| TA31 | Mass assignment and input validation | Profile and Confidentiality reject protected and malformed input |
| TA32 | HTTP authentication and authorization | Authority and Pages check 401 and 403 boundaries |
| TA33 | CSRF and CORS preservation | Profile suite and participant filter preserve origin and CSRF |
| TA34 | Administrative isolation | GatewayFixture operator cookie cannot confer membership |
| TA35 | Organization-scoped idempotency | Independent receipts in Profile and Authority |
| TA36 | Idempotency replay authorization | Restriction and global grant loss block reuse |
| TA37 | Command fingerprint integrity | Confidentiality varies each field and validator |
| TA38 | Tenant-aware audit attribution | Profile and Seats verify actor, scope and correlation |
| TA39 | Audit confidentiality | Confidentiality inspects evidence, receipt and captured logs |
| TA40 | Transactional outbox integration | Rollback and V11 reference checks |
| TA41 | Organization foreign-key integrity | V10 rehearsal and non-cascading constraints |
| TA42 | Database runtime privileges | verify.sql, Guards and Rollback |
| TA43 | Restricted database functions | Pinned paths and negative function execution in Guards |
| TA44 | Database tenancy trust model | Application and owner trust explicitly bounded in P |
| TA45 | Concurrency and lock ordering | Two-connection contenders and observed lock wait in Q |
| TA46 | Revocation racing with protected mutations | Serialization sees changed snapshot and rejects stale write |
| TA47 | Organization restriction racing with access | Races and Serialization verify post-commit denial |
| TA48 | Ownership concurrency | Races rejects both competing owner removals |
| TA49 | Transaction rollback | Injected seat, audit and event failures in Rollback |
| TA50 | Restart and lost-response recovery | Restart and native snapshot comparison |
| TA51 | Architecture boundary enforcement | ArchitectureTest rejects unapproved access and forged context |
| TA52 | B00 and B01 regression | NativeIT and AuditIT, upgrade rehearsal |
| TA53 | B02 regression | IdentityIT participant regression and Authority |
| TA54 | B03 regression | OperatorIT and independent cookie checks |
| TA55 | Frontend and business-rule preservation | Unchanged frontend and F14 groups in U |
| TA56 | Dependency and build integrity | Convergence, package contents and targeted review in V |
| TA57 | Operational and resource verification | Startup, shutdown and host samples in W |
| TA58 | Threat-model and findings review | Failure review and residual risks in E and Y |
| TA59 | Documentation and inventory reconciliation | Inventory, scenario reconciliation and release notes in X |
| TA60 | Final acceptance and commit integrity | Local gates in Z with external Git receipt |

## E. Findings and remediation

| Severity and disposition | Reproduction, cause and impact | Correction and verification |
| --- | --- | --- |
| Medium, closed | SeatQuery HMAC calls received the participant database proof. One secret served two purposes and rotation was coupled. | Separate random key and configuration checks, redacted object rendering, SeatQueryTest and Rotation. Custody remains operational. |
| Medium, closed | V12 initially checked expiry before possible contention. A creator could expire during provisioning despite held row locks. | Refresh eligibility at the new and replay return paths. Authority forces expiry after owner insert and verifies complete rollback. Session validity is evaluated at the check instant. |
| Low, closed | First audit test polled transaction activity and missed the blocker. A cached activity snapshot can omit new sessions. | Poll ungranted pg_locks and pg_blocking_pids with bounded sleep. Retain both observed contention and HTTP 412 assertions. Timing still depends on host load. |

Implementation logs independently confirmed the following earlier failures. No production permission or denial expectation was relaxed.

| Earlier failure | Root cause and correction | Regression and residual exposure |
| --- | --- | --- |
| High, closed, V11 parse | Missing closing quote in search expression stopped Flyway. Corrected literal. | Fresh install and Pages. Keep actual PostgreSQL validation. |
| High, closed, migration count | V12 outside packaged path. Moved to Flyway directory. | Count guard unchanged, executable JAR and both migration paths checked. |
| High, closed, seven provisioning errors | Deferred owner trigger ran without table visibility. Restricted fixed-path definer checks ownership at commit. | Fixture, Bootstrap and runtime denials. Definer custody remains privileged. |
| Medium, closed, receipt SQLSTATE | Generated UUID cast preceded B01 validation. CASE guards cast. | Original malformed principal expectation 23514 restored from 22P02, AuditIT retained. |
| Low, closed, CORS parsing | Test parsed Spring's plain transport rejection as JSON. Changed only transport assertions to 403 with absent allow-origin and positive credentialed preflight. | Profile retains application Problem checks separately. Browser verification remains open. |

## F. Database inventory and migrations

14/53 canonical tables, 39 outstanding. B01 command_receipt, audit_event, webhook_receipt, outbox and consumer_receipt. B02 account, external_identity, user_role, browser_session and oauth_flow. B03 operator and operator_session. B04 organization and membership. Flyway history and disposable fixture objects excluded.

V1–8 unchanged. V9 adds tenancy, V10 adds indexed non-cascading tenant references, V11 controls access and event references, V12 controls management. Fresh 12 then 0. Upgrade 3 + 2 + 3 + 4 then 0, with partial startup denied at V3, V5 and V8. Rolled-back company-upgrade.sql covers USER, SYSTEM, OPERATOR and WORKER, unscoped history, invalid parents and prohibited deletion. Generated receipt scope derives from actor field three. Historical audit scope stays nullable. Reconcile orphan scopes before a persistent migration and use linked receipts where available.

## G. Organization identity and lifecycle

UUID identity, unique immutable 1–100 ASCII lowercase alphanumeric slug with single interior hyphens, immutable label up to 200 characters. Mutable public name is separate. New organizations start pending and unpublished. Pending may become verified or failed, verified may become restricted and restricted may return to pending. Publication is independent. Restricted hides both surfaces. Other published claims are self-reported. No delete or archive command.

## H. Ownership continuity and eligibility

Provisioning locks current B02 account, Company grant and session and requires active eligibility. One active owner is enforced by partial unique index and deferred existence check. Fixture rejects missing and duplicate owners and direct owner deletion or demotion. Security restriction or grant loss denies use even if the owner seat persists. A sole owner can become unavailable. Permanent account closure or transfer needs a separately approved continuity policy.

## I. Membership persistence and lifecycle

Unique organization/account pair with stable UUID, parent references, version and timestamp guards. Enroll requires current eligibility. Trusted role changes, removal and explicit restoration use scoped IDs and expected versions. Removal can contain access during restriction. Reauthentication never restores a removed seat.

## J. Organization roles and permissions

Active Company participants can see their eligible seats and role inventory. Owner alone can edit or publish. Viewer and recruiter cannot administer seats or edit. Global role, administrative cookies and ownership in another organization grant no override.

## K. Internal provisioning trust boundary

V12 provision_company and manage_company are owner-only SQL entry points. Public and runtime callers lack execution. Bootstrap records the validated USER and maintenance records SYSTEM with target, correlation and audit evidence. Require independently controlled approver records for human attribution. Test adapters exist only in disposable fixtures. See [runbook](../backend/README.md#b04-company-tenancy).

## L. Cross-tenant isolation and object authorization

ParticipantFilter and transaction-local identity resolution establish the subject. TenantAccess.lockSeat requires a transaction. V11 joins organization and current membership, locks them and checks the subject again. No ambient tenant cache. Pages interleaves two users across three organizations. Forged identifiers and cross-scoped management fail without success effects. Public slug lookup cannot retrieve private seat data.

## M. Public and protected API behavior

| Method and path | Canonical operation | Policy and local behavior |
| --- | --- | --- |
| GET /api/v1/companies/{slug} | company | Public published Company or 404, no membership metadata |
| GET /api/v1/me/organizations | seats | Active Company participant, own active seats only. SeatPage with optional nextCursor |
| POST /api/v1/organizations/{org}/profile | editCompany | Owner, Company to Company, exact origin, CSRF, UUID key and If-Match |

All three have reachable 200 responses. No administrative substitute. Strong quoted tags, correlation UUIDs and application Problem errors. Spring handles transport CORS rejection separately. Invalid inputs 400, missing session 401, forbidden 403, changed intent 409, stale precondition 412, excess body 413. B02 retains nine successes and two credential refusals. B03 retains four successes and one partial report. B04 brings successes to 16/73, mapped to 19/73 and remaining unmapped to 54. Three probes remain separate.

## N. Pagination and conditional update security

Bound literal search, role and verification filters and creation time plus UUID ordering. Five-minute HMAC cursor binds subject snapshot, query, sort, limit, offset and expiry. Malformed or stale continuations fail closed. Key replacement immediately invalidates earlier cursors. No private data or authorization comes from a cursor. A collection revision change during a read can require refresh. Strong tags bind representation and signed revision. Obtain a current seat page before editing. Even unrelated seat changes may conservatively invalidate a write.

## O. B01 idempotency, audit and outbox integration

Bootstrap uses pre-tenant USER scope and slug/label intent. Edits bind actor, organization, target, normalized fields and precondition. Reauthorize before reading a replay and return the current projection. Changed intent conflicts. Maintenance uses expected versions and requires reconciliation on unknown outcome. Audit, receipt where applicable and audit.recorded.v1, organization.changed.v1 or membership.changed.v1 persist atomically. Membership identifies its immutable tenant. No external dispatch. Confidentiality probes inspect logs and stored payloads for sentinel data and credentials.

## P. Database privileges and restricted functions

Runtime has no direct tenancy table privileges. Six granted routines cover public projection, snapshot, pages, context, profile and edit. Private functions require trusted capability and current subject. Definer search paths pin pg_catalog, mergebase, pg_temp. Guard tests exercise caller path changes and SQLSTATE 42501. Shared PostgreSQL with application-enforced tenancy. No RLS or physical isolation claim. The application, its capability, shared B01 evidence access and database owner remain trusted. Compromised privileged code could misattribute evidence.

## Q. Transaction isolation, concurrency and rollback

READ COMMITTED, participant before organization before membership on protected writes. B01 lock, statement and transaction bounds 2/5/10 seconds. Read transaction bound six seconds. Bound owner maintenance separately. Serialization observes a blocked owner write while another connection removes a peer. After commit the stale validator fails, removed peer is denied and refreshed owner succeeds. Owner removal itself is forbidden. Restriction permits earlier serialized work and prevents later access. Failure injection covers organization, membership, receipt, audit and outbox. Reconcile unknown outcomes before retry. No forced crash coverage.


## R. Original engineering scenarios

Evidence is from IdentityIT.CompanyTenancy unless indicated. Bootstrap = bootstrapAndSlugContention, Profile = profilesPublicationAndTenantReceipts, Seats = membershipContinuityAndRevocation, State = lifecycleBlocksReplayAndPublication, Pages = scopedPagesAndRequestIsolation, Rollback = rollbackAndPrivileges, Races = twoConnectionSeatRacesAndRestriction and Restart = competingWritesAndRestart. Each applicable row passed. The correct A–AZ count is 52 (34 applicable). The 18 deferred rows are L–Z, AF, AI and AJ.

| ID | Scenario | Evidence or disposition |
| --- | --- | --- |
| A | Successful organization creation | Bootstrap checks live Company, pending, owner and both audit rows |
| B | Unauthorized organization creation | Bootstrap rejects unknown session and non-Company account |
| C | Atomic initial ownership | Rollback injects membership and owner-audit faults |
| D | Duplicate organization identity | Bootstrap rejects noncanonical and duplicate slug |
| E | Concurrent slug collision | Bootstrap barrier gives one creation and no orphan |
| F | Authorized organization profile update | Profile persists publication and withdrawal |
| G | Unauthorized profile update | Seats denies recruiter and viewer edits |
| H | Profile mass assignment | Profile rejects protected keys, duplicate fields and unsafe URLs |
| I | Organization lifecycle enforcement | State exercises all four transitions, invalid transitions, restricted visibility and replay |
| J | Multi-organization membership | Seats verifies two current organizations |
| K | Different roles across organizations | Seats separates owner and recruiter across tenants |
| L | Authorized invitation creation | Deferred by decision C. No invitation storage, action or delivery exists |
| M | Unauthorized invitation creation | Deferred by decision C. No invitation storage, action or delivery exists |
| N | Invitation role escalation | Deferred by decision C. No invitation storage, action or delivery exists |
| O | Duplicate invitation prevention | Deferred by decision C. No invitation storage, action or delivery exists |
| P | Concurrent invitation creation | Deferred by decision C. No invitation storage, action or delivery exists |
| Q | Successful invitation acceptance | Deferred by decision C. No invitation storage, action or delivery exists |
| R | Wrong-recipient invitation acceptance | Deferred by decision C. No invitation storage, action or delivery exists |
| S | Invitation organization substitution | Deferred by decision C. No invitation storage, action or delivery exists |
| T | Invitation role substitution | Deferred by decision C. No invitation storage, action or delivery exists |
| U | Expired invitation | Deferred by decision C. No invitation storage, action or delivery exists |
| V | Revoked invitation | Deferred by decision C. No invitation storage, action or delivery exists |
| W | Invitation replay | Deferred by decision C. No invitation storage, action or delivery exists |
| X | Concurrent invitation acceptance | Deferred by decision C. No invitation storage, action or delivery exists |
| Y | Invitation acceptance racing with revocation | Deferred by decision C. No invitation storage, action or delivery exists |
| Z | Invitation credential confidentiality | Deferred by decision C. No invitation storage, action or delivery exists |
| AA | Authorized membership role change | Seats checks role version, audit and event count |
| AB | Unauthorized self-promotion | Seats rejects promotion to owner. Rollback denies runtime management |
| AC | Cross-tenant role modification | Seats rejects other tenant membership reference |
| AD | Membership removal | Seats removes access and retains identity |
| AE | Independent membership revocation | Seats preserves independent owner access and restores original seat UUID |
| AF | Voluntary departure | Deferred by decision C. No self-service departure |
| AG | Last-owner removal protection | Seats rejects owner demotion and removal |
| AH | Concurrent owner removal | Races confirms both competing removals fail and owner remains |
| AI | Ownership transfer | Deferred by decision C. No ownership transfer |
| AJ | Invalid ownership transfer | Transfer deferred. Seats verifies unsupported transfer and owner assignment rejected |
| AK | Cross-tenant read isolation | Pages excludes unrelated organization and rejects foreign cursor |
| AL | Cross-tenant mutation isolation | Pages denies wrong tenant write and verifies unchanged data |
| AM | Nested resource identifier substitution | Seats swaps membership UUIDs in tenant-qualified management |
| AN | Tenant-scoped collection isolation | Pages tests pagination, malformed filters and drift. SeatQueryTest covers expiry |
| AO | Forged tenant context | Pages rejects forged role, account and organization authority |
| AP | Tenant context request isolation | Pages interleaves concurrent reads without shared state |
| AQ | Revoked membership with active participant session | Seats denies removed access while participant session stays active |
| AR | Role demotion with active session | Seats observes recruiter to viewer immediately. Recruitment itself remains deferred |
| AS | Administrative boundary isolation | Pages rejects operator-only and resolves participant with both cookies. No approved operator override |
| AT | Organization-scoped idempotency | Profile and Restart check repeated and concurrent command effects |
| AU | Independent tenant idempotency scopes | Profile reuses one key across two tenants with independent receipts |
| AV | Replay after authorization loss | State rejects replay after restriction. Non-owner seat revocation cannot replay owner-only edits |
| AW | Tenant-aware audit attribution | Profile checks USER and tenant scope, correlation, safe metadata. Seats checks SYSTEM scope |
| AX | Atomic rollback and database privileges | Rollback tests persistence failures and runtime denials |
| AY | Restart durability | Restart reopens context and pool and checks revoked seat and replay. Native snapshots cover server restart |
| AZ | Existing security and production configuration preservation | NativeIT, AuditIT, IdentityIT and OperatorIT regressions plus production configuration checks |

## S. Additional adversarial scenario matrix

30 local passes. Authority = currentAuthorityAndInternalOnlyProvisioning, Rotation = cursorRotationAndRevocation, Confidentiality = profileContractFingerprintAndConfidentiality, Serialization = revocationSerializesWithProfileAndRestriction, Guards = restrictedRoutineAndHistoryGuards. Other aliases follow R.

| ID | Scenario | Executed evidence |
| --- | --- | --- |
| ADV01 | Forged organization authority | Pages rejects forged actor, role and tenant headers. Seats rejects substituted membership IDs |
| ADV02 | Owner authority substitution | Profile owner of another organization denied in Authority |
| ADV03 | Recruiter privilege escalation | Recruiter edit 403 in Seats |
| ADV04 | Viewer privilege escalation | Same member after downgrade receives 403 |
| ADV05 | Global role substitution | Pages unrelated Company principal receives 403 |
| ADV06 | Operator authority substitution | Pages operator-only read denied, Authority operator write denied |
| ADV07 | Unauthorized provisioning invocation | Authority absent management paths, Rollback direct calls denied |
| ADV08 | Ineligible initial owner | Bootstrap random and non-Company sessions, Authority grant loss and expiry |
| ADV09 | Initial owner assignment failure | Rollback injects membership insert failure and compares state |
| ADV10 | Duplicate owner creation | Seats rejects elevation, runtime DML denied, fixture exercises unique index |
| ADV11 | Last-owner invalidation | Seats removal and demotion fail, fixture rejects deletion, Authority closes account access |
| ADV12 | Concurrent ownership interference | Races rejects both competing owner removals and checks surviving role |
| ADV13 | Restricted organization public disclosure | State and Serialization public 404 |
| ADV14 | Restricted organization protected disclosure | Races loses seat and edit access after restriction |
| ADV15 | Revoked membership active session | Seats checks same live account and 403 |
| ADV16 | Independent organization membership | Seats and Rotation preserve second organization |
| ADV17 | Concurrent revocation and profile update | Serialization observes blocked update, then 412, removed peer denied and fresh owner succeeds |
| ADV18 | Signed cursor tampering | Pages and Rotation mutate, truncate and oversize cursors |
| ADV19 | Cross-participant cursor replay | Pages reuses valid cursor with second account, 400 |
| ADV20 | Cursor replay after revocation | Rotation revokes peer and rejects stale continuation |
| ADV21 | Pagination signing key replacement | SeatQueryTest changes key and Rotation restarts with ephemeral replacement, old 400, fresh 200 |
| ADV22 | Concurrent conditional profile updates | Restart races writes against one revision |
| ADV23 | Stale precondition | Profile stale tag 412 and Serialization checks changed seat revision |
| ADV24 | Protected field mass assignment | Profile denies identity, members, owner, verification and slug fields |
| ADV25 | Cross-tenant idempotency replay | Profile independent receipts and Authority rejects unrelated target with same key |
| ADV26 | Replay after permission loss | Authority revokes Company grant and State restricts organization. Owner seat demotion itself is prohibited and tested separately |
| ADV27 | Audit or outbox failure | Rollback injects required evidence and event faults with no partial effects |
| ADV28 | Database function privilege abuse | Guards changes caller search path, checks 42501 and public projection. Rollback tests invalid proof |
| ADV29 | Historical reference integrity | Upgrade rejects orphan and deletion, Guards denies history changes |
| ADV30 | Restart and production configuration safety | Restart, native restart and disabled production paths in FoundationTest and OperatorIT |

## T. Automated test results

Final clean run passed 20 unit/component and 11 architecture tests, plus 83 native PostgreSQL cases (AuditIT 23, NativeIT 8, IdentityIT 34 including 13 company cases, OperatorIT 18). **114 backend**, up seven from 107. Zero errors, failures or skips. Maven verify repeated the 31 fast checks, counted once. With 603 frontend tests the distinct total is **717**. Matrices and migration probes are overlapping evidence.

## U. B00–B03 and frontend regression

Foundation startup, readiness and configuration refusals, B01 command integrity and failure recovery, B02 synthetic participant authentication and B03 signed gateway, MFA, independent sessions and policy regressions passed. Frontend Node 603/603, no skips, including F14 A–J simulated integration groups. Zero frontend changes. No browser rerun or real provider traffic.

## V. Build, dependency and operational verification

Windows JDK 21.0.10, Maven wrapper 3.9.14, Boot 4.2.1, Security 7.2.1, Nimbus JOSE 10.9.1, Jackson databind 3.1.9, Hibernate 7.4.18.Final, HikariCP 7.1.0, PostgreSQL 17.10, JDBC 42.7.15, Flyway 12.11.0, JUnit 6.1.3, Mockito 5.24.0, ArchUnit 1.5.1. Unchanged dependencies. Convergence and clean package passed. Executable JAR contains V9–12 and excludes synthetic fixture SQL, upgrade rehearsal and test classes.

Targeted advisory review found the resolved versions include the fixes for [Spring authorization server credential caching](https://spring.io/security/cve-2026-59480/), [Nimbus recursion](https://github.com/advisories/GHSA-xwmg-2g98-w7v9) and [pgJDBC requireAuth and stream padding](https://jdbc.postgresql.org/security/). No comprehensive transitive vulnerability scan or host certification.

architecture/verify.mjs passed 14 modules, 18 gates, 73 operations, 32 policies, 28 events and 72 transitions. check-drafts.mjs validated 53 tables, 81 foreign keys, 11 rejected invalid cases and 24 diagrams. Redocly minimal passed canonical and implemented operation documents. Inspected workflow and Dockerfile including migration counts and non-root runtime. No hosted or image execution.

## W. Resource observations and retained PostgreSQL directories

Free memory sampled before and after at 797708288 and 1422508032 bytes, disk available 33718059008 and 33311928320 bytes. Host snapshots include other processes. Maven clean package 20.436 s, Maven verify 47.900 s excluding launcher setup, frontend Node 9.069 s. Eight retained TEMP directories total 587359855 bytes, including six prior runs. Each checked without listener on recorded port, postmaster PID or bootstrap file. Server log marker scans clear. Keep disposable data private pending authorized cleanup.

| Run | TEMP directory | Bytes | Port |
| --- | --- | ---: | ---: |
| b04audit1native | mergebase-b923473e-00ee-431b-92fc-6218505d5b57 | 78821939 | 59860 |
| b04audit2native | mergebase-fb841853-2a97-4cbf-843b-d6bbae1274c2 | 78533961 | 53663 |
| b04basenative | mergebase-4a89b773-f8af-4704-9799-235df1f8f549 | 77449172 | 61217 |
| b04checknative | mergebase-de1e3dad-946b-444e-ae35-fa347b78f352 | 78455210 | 63038 |
| b04finalnative | mergebase-35c354ef-77df-4bbd-aa3f-6a908b966163 | 78320684 | 61366 |
| b04retrynative | mergebase-b3bc1b25-bed2-40f8-b076-360ba4d41aaa | 78624881 | 54118 |
| b04schemanative | mergebase-3884505d-371b-4de4-9623-35797457163b | 58569771 | 63621 |
| b04wirenative | mergebase-6d6b8864-7755-427f-8923-72c9615993a3 | 58584237 | 64013 |

## X. Documentation and changed-file inventory

16 modified then 14 new paths. The only extra path beyond the starting inventory is this report. Status, changelog and both READMEs identify the audit and rotation policy. Credential pattern inspection covers candidate files and local verification output. Generated files excluded. Pattern matching cannot prove absence of every secret.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/audit/infrastructure/PostgresCommands.java
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/resources/fixture.sql
scripts/verify-native.ps1
backend/src/main/java/com/mergebase/organizations/api/CompanyController.java
backend/src/main/java/com/mergebase/organizations/application/Companies.java
backend/src/main/java/com/mergebase/organizations/application/TenantAccess.java
backend/src/main/java/com/mergebase/organizations/domain/Company.java
backend/src/main/java/com/mergebase/organizations/infrastructure/PostgresCompanies.java
backend/src/main/java/com/mergebase/organizations/infrastructure/SeatQuery.java
backend/src/main/resources/db/migration/V0009__organizations.sql
backend/src/main/resources/db/migration/V0010__tenant_references.sql
backend/src/main/resources/db/migration/V0011__company_access.sql
backend/src/main/resources/db/migration/V0012__company_management.sql
backend/src/test/java/com/mergebase/organizations/infrastructure/SeatQueryTest.java
backend/src/test/resources/company-upgrade.sql
docs/B04_IMPLEMENTATION_REPORT.md
docs/B04_FINAL_AUDIT.md
```

## Y. Remaining limitations and risk classification

- High production blockers outside local acceptance include live GitHub OAuth verification, real staff gateway enrollment and phishing-resistant MFA ceremonies, HTTPS browser integration, privileged database custody, persistent provisioning, administrator-controlled PostgreSQL host patching and independent production security assessment.
- Medium operational risks include hosted CI, Docker image and runtime verification, distributed rate limiting, retention automation, abrupt process-failure testing, sole-owner recovery, manual human attribution, signing-key distribution and large seat collection performance. Shared database trust applies as in P.
- Informational scope limits in C remain approved deferrals. No known unresolved critical or high B04 defect in the approved local model.

## Z. Final acceptance, commit verification and B05 readiness

Local acceptance passes with the limitations above. The release receipt accompanying this report records the new Git hash, parent, audited tree comparison, diff statistics, upstream and clean index checks. No deployment authorization.

B05 requires separate authorization. Resolve authoritative B02 participant and stable GitHub provider identity. Bind stable organization and repository IDs to independently verified repository and installation ownership. Check current membership, approved role and tenant-scoped access on every operation and replay. Revocation or restriction must prevent further protected work. Provider synchronization must never confer tenancy. Protect provider credentials, authenticate and deduplicate webhook receipts, scope idempotency and audit to the tenant and synchronize local effects transactionally. Handle outages, retries, transfers and ambiguous outcomes without external calls under database locks. No B05 implementation.
