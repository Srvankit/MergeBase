# B03 administrative security boundary · Implementation report

## A. Executive summary

Historical implementation checkpoint. The [final audit](B03_FINAL_AUDIT.md) supersedes the counts and initial challenge behavior below. All 40 modules below have a local disposition. No known critical or high local blocker remains. Tests use real HTTP, signed synthetic assertions and PostgreSQL. No real staff enrollment, deployed authentication or production assurance is claimed.

## B. Repository integrity

Clean start on feature/b03-administrative-security-boundary at 7ca54f6f9674833075615a57736c3250419d66f3, matching develop and cached origin/develop, zero divergence from tracking branch. Tree matched a504acd4ebd9355ab4fd08bd88504a5ad69f4b9a. Git confirmed F00–F17 and B00–B02 ancestry, including ba2e89e, ac9c63a and db83438. backup/f15-recovery remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No pending history operation. Final changes remain unstaged for review.

## C. Architecture reconciliation

F17 supplies separate staff, pending, operator and area policies. F09 supplies the named roles. The owner approved the missing trust protocol and provisioning authority for AD06 and AD08. One pinned gateway vouches for identity and phishing-resistant MFA. The migration owner provisions disabled records. No shared participant identity or client-declared role. Pending challenges share operator_session through a constrained, unauthenticated state. This keeps the draft inventory intact. Deployment topology, real credentials and external factor recovery remain open. The [runbook](../backend/README.md#b03-operator-setup-and-release-gates) specifies the wire protocol and operational controls.

## D. Module completion matrix

Entries describe implemented and locally verified scope unless qualified. Scenario references point to section O. External and future work is explicitly separated.

| ID | Module | Implementation and evidence |
| --- | --- | --- |
| AD01 | Architecture and baseline reconciliation | Ancestry and contract checks in B and P |
| AD02 | Administrative domain architecture | admin domain, application, infrastructure and API boundaries checked by ArchitectureTest |
| AD03 | Independent operator identity model | Independent operator UUID and immutable subject, A–D |
| AD04 | Operator database schema | V0006 constraints and native verification, E below |
| AD05 | Administrative credential persistence | Unique enrollment reference only, C and N |
| AD06 | Controlled operator provisioning | Owner-only manage_operator, A–B |
| AD07 | Operator activation and lifecycle | Versioned activation, disable and replacement, H–I |
| AD08 | Administrative authentication mechanism | StaffGateway pinned signature, E–G. Live service unverified |
| AD09 | Administrative credential protection | No private key at runtime, N and AN |
| AD10 | Authentication challenge verification | Two-minute single-use reservation, J–L |
| AD11 | Additional authentication factors | Signed fresh assurance required, M. Factor ceremony external |
| AD12 | Administrative authentication failure handling | Generic denials, no session on failed proof, F–M |
| AD13 | Administrative session persistence | V0006 session lineage, AM |
| AD14 | Secure operator session generation | SecureRandom 32-byte token, O and AA |
| AD15 | Operator session credential protection | Purpose-separated keyed digest, N |
| AD16 | Administrative cookie isolation | StaffFilter and strict cookie, P–R and AD |
| AD17 | Administrative session expiration | V0008 database clock, Y–Z |
| AD18 | Administrative session rotation | Predecessor lock and replacement, AA–AC |
| AD19 | Administrative session revocation | Authority epoch and revocation trigger, W–X |
| AD20 | Administrative logout | Authenticated confirmed exit, AD–AE |
| AD21 | Authoritative operator principal binding | Server-resolved identity, S and AI |
| AD22 | Administrative Spring Security boundary | Separate Spring chain, P–S and AF–AG |
| AD23 | Participant and operator session isolation | Independent principal and logout, P–R and AE |
| AD24 | Administrative role persistence | V0006 constrained role label, T |
| AD25 | Administrative permission enforcement | ReportPolicy area checks, U–V |
| AD26 | Privilege escalation prevention | No grant endpoint or runtime management privilege, S–T |
| AD27 | Sensitive-operation authorization | Default deny, AH. Future financial and review actions deferred |
| AD28 | Reauthentication and step-up controls | Fresh proof for rotation, M and AA. Action-specific step-up deferred |
| AD29 | Administrative API implementation | Four success operations and partial report, N below |
| AD30 | Administrative CSRF and CORS protection | Exact origin and bound tokens, AF–AG |
| AD31 | Authentication abuse prevention | Bounded process-local request budgets, StaffFilter. Distributed enforcement deferred |
| AD32 | OPERATOR audit attribution | B01 internal actor and correlation, AI |
| AD33 | Authorization-aware idempotency | Scoped receipts and current authority, AJ |
| AD34 | Transactional outbox integration | B01 audit.recorded.v1 rollback, AK. No separate F17 operator event |
| AD35 | Deferred operator foreign-key integration | V0007 and operator-upgrade.sql, E below |
| AD36 | Database privilege enforcement | Owner and app separation, AL |
| AD37 | Administrative concurrency and recovery testing | Database races and restart, D, AB–AC and AM |
| AD38 | Security threat-model validation | Negative evidence and residual risks, Q–R |
| AD39 | Engineering documentation | Report and operational guidance, U |
| AD40 | Final implementation validation | Local checks in P–T. Hosted execution deferred |

## E. Database inventory

V0006 adds operator and operator_session. This brings the platform to 12 of 53 planned tables, with 41 still draft. UUID keys, unique subject, unique current enrollment, constrained JSON grants, positive versions, session owner and predecessor references, unique digest and time ordering protect integrity. Partial live and expiry indexes support invalidation and cleanup. V0007 generates operator_id from OPERATOR receipt principals, adds indexed receipt and audit references without cascading deletion and validates both after creation. Historical orphan IDs block migration. The upgrade fixture exercises valid mixed actors and invalid references inside rollback. Reconcile real historical IDs before rollout. Adding a stored column may lock and rewrite a large table.

V0008 exposes six guarded routines to the application. Migration ownership stays separate. The native run applied 8 then 0 on a fresh database, then 3, 2, 3 and 0 on the staged path. Startup refused both V3 and V5. No V1–5 file changed.

## F. Operator identity architecture

An independent immutable staff subject maps to a stable operator UUID. There is no participant account link. Disabled and replaced identities retain historical attribution. An authority version change revokes outstanding challenges and sessions.

## G. Operator provisioning

Owner-only manage_operator creates a disabled row with a unique enrollment UUID. Activation requires a separate versioned decision. Disable, replace and grant are audited SYSTEM operations. Replacement disables access until reactivation. External approval records must identify the human owner. There is no automatic bootstrap. Faults roll back the change and its audit and outbox effects.

## H. Administrative authentication

StaffGateway verifies pinned RS256 signatures, exact issuer, audience, purpose and times. A staff assertion lasts at most 300 seconds. The server binds a two-minute challenge to staff context, enrollment and any preceding session. The final audit moved committed reservation after factor verification. A signed MFA assertion must bind the same challenge, nonce, staff identifier and enrollment, attest phishing resistance and expire within 60 seconds of issuance. Factor age defaults to 120 seconds within a 30–300 second configuration range. The database checks freshness and proof expiry after lock acquisition. Expired challenges and failures after reservation require a fresh flow. Invalid proofs leave the pending challenge available until expiry. Invalid identities receive generic refusals. No passwords, local authenticators or real gateway interaction.

## I. Administrative credential security

Only the public verification key is configured on the application. A separate operator capability protects database entry and keys purpose-separated bindings. Keep its original value outside the database and logs. Replace enrollment and revoke at the issuer on compromise. Historical enrollment reuse prevention depends on the gateway. Synthetic marker checks cover database state, output, response and meter identifiers. Protect challenge redirect URLs from ingress logging and referrer disclosure.

## J. Operator session security

Each successful issuance uses 256 random bits. Persistence contains a keyed digest. The host-only __Host-ops cookie uses Secure, HttpOnly, Strict and root path. Server expiry is five minutes idle and fifteen absolute with activity writes throttled to thirty seconds. Reauthentication rotates under authority and session locks while retaining the original absolute limit. No grace period. Confirmed logout revokes and clears this cookie. A lost successful response can require new login.

## K. Participant and operator isolation

The staff chain rejects ambiguous credentials and resolves only its own namespace. Staff identity alone allows requesting a challenge. Authenticated operations resolve current database state again. IdentityIT exercises missing, invalid and valid credentials in both namespaces, swapped values, wrong CSRF contexts and independent logout. HTTP clients send cookies explicitly. Real browser cookie enforcement remains open.

## L. Administrative authorization

ReportPolicy grants common reads and role-specific areas for Moderator, Verification administrator, Financial administrator and Dispute administrator. Restricted Superadmin has all defined report reads only. Unknown areas fail closed. No role metadata, report query or participant setting grants administrative authority. Sensitive mutations stay blocked pending their own domain and step-up checks.

## M. B01 and B02 integration

Commands reauthorize inside the transaction. Fingerprints bind scope and authority version. The same authorized challenge key may recover a live challenge. An exchanged proof cannot replay a session credential. Logout replay loses authority. Atomic OPERATOR events use internal metadata and correlation. Owner management uses SYSTEM. B01 emits audit.recorded.v1 with no new domain event or external delivery. The independent reservation stays spent on later failure. Participant OAuth and receipts retain their existing boundaries.

## N. Implemented API inventory

| Method and path | Operation | Required identity and policy | Local result |
| --- | --- | --- | --- |
| GET /api/v1/admin/session | operator | Current operator, operator | Verified session read |
| POST /api/v1/admin/challenges | challenge | Signed staff, staff | Verified Return to Redirect |
| POST /api/v1/admin/session | verify | Bound staff and MFA, pending | Verified Proof to Operator, including rotation |
| POST /api/v1/admin/logout | exit | Current operator, operator | Verified Confirm to Receipt |
| GET /api/v1/admin/reports/{area} | report | Current operator, area | Verified partial permission gate, empty items, queries rejected |

Of 73 canonical operations, 13 have working success flows (nine B02 and four B03), two B02 protective refusals and one partial report bring mapped operations to 16. The remaining 57 include inspect, acknowledge and reserve. Three B00 probes are counted separately. No production reporting, review, settlement or financial action.

## O. Mandatory engineering scenario matrix

Each row records a passing local check. Method names refer to OperatorIT unless otherwise specified. Signed fixture proofs exercise verification without a live MFA ceremony.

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

## P. Automated test results

| Run | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| B02 baseline backend | 70 | 0 | 0 |
| Final unit and component | 16 | 0 | 0 |
| Final ArchUnit | 8 | 0 | 0 |
| Final native PostgreSQL | 66 | 0 | 0 |
| Final backend total | 90 | 0 | 0 |
| Frontend Node | 603 | 0 | 0 |

Native cases comprise AuditIT 23, NativeIT 8, IdentityIT 21 and OperatorIT 14. Section O identifies overlapping HTTP, authentication, concurrency and injection checks. The native Maven lifecycle repeats the 24 non-native tests, counted once. All F14 groups A–J are included in the Node count. Browser suites were not rerun.

Intermediate schema run passed 72. The first wired native run failed four of 64 integration tests. Ambiguous uid references in PL/pgSQL required qualified parameters. The shared HTTP fixture also exhausted the source budget. Restarting isolated contexts between test groups kept the production limits intact. The retry passed 89 backend tests. The last run added a proof-deadline regression and strengthened replay and cross-boundary cases.

Java 21.0.10, Maven Wrapper 3.3.4 with Maven 3.9.14, Spring Boot 4.2.1, JDBC 42.7.15, Flyway 12.11.0 and PostgreSQL 17.10. Enforcer convergence, dependency tree, clean package and native verify passed. JAR inspection found V6–8 without test helpers. Draft checks covered 53 tables, 81 foreign keys, 11 negative cases and 24 diagrams. Redocly minimal validated canonical and operational specifications. No contract or frontend edits.

The sole added direct dependency is managed spring-security-oauth2-jose 7.2.1 for [Spring JWT verification](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html), bringing oauth2-core 7.2.1 and Nimbus JOSE JWT 10.9.1. This avoids custom signature parsing. The [Nimbus advisory](https://github.com/advisories/GHSA-xwmg-2g98-w7v9) predates this resolved release. The [Spring advisory](https://spring.io/security/cve-2026-59402/) involves authorization server functionality absent here. This targeted review cannot establish absence of other vulnerabilities.

## Q. Security and privilege verification

PostgreSQL rejected direct runtime reads and writes to both tables, owner provisioning and invalid capabilities on all six session routines. SECURITY DEFINER routines use a fixed pg_catalog, mergebase, pg_temp path with restricted execution. Positive calls use the isolated runtime capability. Test-only management helpers run in the disposable fixture. Credential pattern scans of changes, build logs, test XML and PostgreSQL logs found no flagged secrets. These checks are heuristic.

## R. Threat-model findings

- Forgery and confusion between users and staff are addressed by pinned proofs, separate cookies and fresh database resolution. See F–M and P–T.
- Replay, stale privileges and concurrent successor issuance are constrained by committed reservation, version checks, row locks and time checks. See W–AC and AJ. A stolen live cookie remains usable until expiration or revocation.
- Origin and CSRF enforcement reduce cross-site mutation risk. Deployment still requires a dedicated HTTPS host, protected headers, no untrusted shared origin and log redaction.
- StaffFilter uses per-minute local budgets of 240 per source, 60 for authentication per source and 180 per operator, with 2,048 buckets and a separate denial logging budget. Shared ingress, restart and multiple replicas limit coverage. No distributed or sustained load verification.
- Database access alone cannot substitute for the application capability. A compromised trusted application, signing authority or migration owner can subvert this boundary. Protect each independently.

## S. Operational verification

NativeIT exercised startup and health probes. Application context and pool shutdown, isolated PostgreSQL stop, restart comparison and final shutdown passed. CI now generates a masked operator capability and expects 8 then 0 migrations. Hosted CI and Docker were not executed. Staff login is disabled by default. No real operator or signing authority was provisioned.

## T. Resource observations

Free memory and disk samples in bytes were 820,699,136 and 36,815,601,664 before work and 914,370,560 and 36,034,846,720 after native verification. These are snapshots. No peak measured. Maven and test heaps capped at 384 MiB each, migration JVM at 256 MiB. Two test pool connections and two distinct PostgreSQL backend PIDs verified during contention. Final Maven clean package with tree took 20.379 s, native Maven lifecycle 40.607 s, OperatorIT 5.089 s within that lifecycle and Node 9.287 s.

All five new TEMP directories remain for owner review, totaling 385,999,115 bytes. No listener on the recorded ports, postmaster PID file or bootstrap file remained. The nine [B02 directories](B02_FINAL_AUDIT.md) were rechecked stopped and retained (650,820,285 bytes).

| TEMP directory | Run | Bytes |
| --- | --- | ---: |
| mergebase-0fc48da1-5f8e-475b-baae-7d55792ca17d | baseline | 76526093 |
| mergebase-35557136-0462-40dc-81ce-bc6602ff23f3 | schema | 77041158 |
| mergebase-0c1eb21d-7562-4f55-890e-92cf3b9abb01 | first wired | 77643829 |
| mergebase-9ce3708a-4520-493e-8915-e3fd5e7c544c | retry | 77381687 |
| mergebase-1cc76fb6-c5d5-4e3f-93ee-41ce64295f31 | final | 77406348 |

## U. Documentation inventory

Created this report. Updated the root overview, development status, changelog and backend setup, provisioning and authentication runbook.

## V. Changed-file inventory

15 modified and 15 new files. The managed dependency and CI changes are intentional. No unexpected frontend or generated files.

```text
M .github/workflows/backend.yml
M CHANGELOG.md
M DEVELOPMENT_STATUS.md
M README.md
M backend/README.md
M backend/database/verify.sql
M backend/pom.xml
M backend/src/main/java/com/mergebase/foundation/Database.java
M backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
M backend/src/main/java/com/mergebase/foundation/Problems.java
M backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java
M backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
M backend/src/test/resources/fixture.sql
M scripts/verify-native.ps1
A  backend/src/main/java/com/mergebase/admin/api/OperatorController.java
A  backend/src/main/java/com/mergebase/admin/application/StaffAccess.java
A  backend/src/main/java/com/mergebase/admin/domain/ReportPolicy.java
A  backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java
A  backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java
A  backend/src/main/java/com/mergebase/foundation/StaffFilter.java
A  backend/src/main/resources/db/migration/V0006__operators.sql
A  backend/src/main/resources/db/migration/V0007__operator_references.sql
A  backend/src/main/resources/db/migration/V0008__operator_sessions.sql
A  backend/src/test/java/com/mergebase/admin/domain/ReportPolicyTest.java
A  backend/src/test/java/com/mergebase/admin/infrastructure/GatewayConfigTest.java
A  backend/src/test/java/com/mergebase/verification/GatewayFixture.java
A  backend/src/test/java/com/mergebase/verification/OperatorIT.java
A  backend/src/test/resources/operator-upgrade.sql
A  docs/B03_IMPLEMENTATION_REPORT.md
```

A indicates a new untracked file here. Nothing has been staged.

## W. Findings and risks

| Severity and finding | Local acceptance | B04 entry | Live staff verification | Production |
| --- | --- | --- | --- | --- |
| High external dependency · gateway custody, factor enrollment, recovery, revocation and real HTTPS browser isolation | Local fixtures only | No technical block | Blocks | Blocks |
| High deployment gap · production profile disabled, persistent provisioning, PostgreSQL host patching and independent security assessment outstanding | No block | No technical block | Requires approved isolated environment | Blocks |
| Medium · hosted CI, Docker, abrupt process failure, distributed limits, retention automation and load testing outstanding | No block | No technical block | Separate checks | Open gates |
| Medium · live GitHub OAuth and frontend integration outstanding | No block | Use existing participant boundary | Independent | Blocks full release |
| Scope · real reports, inspection, dispute and settlement controls deferred | Partial route disclosed | Independent | Independent | Blocks those features |

## X. B04 readiness

Review B03 separately before authorizing Company Tenancy. B04 should resolve current participant identity and authoritative organization membership, scope data access and receipt replay by tenant, test cross-tenant isolation and membership revocation, and keep staff oversight explicitly authorized and audited. Operator status grants no membership. No B04 implementation or release action was taken.
