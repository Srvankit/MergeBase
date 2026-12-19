# B02 · Participant identity and authentication

Implementation evidence · 19 December 2026 · Historical pre-audit snapshot

The [final audit](B02_FINAL_AUDIT.md) supersedes the implementation counts and pending status below. It records 70 backend tests, nine successful API paths and two policy refusals, 33 changed files and nine retained clusters.

## A. Executive summary

Implemented ID01–36 locally with the verification limits below. The clean build, 58 backend tests and 603 unchanged frontend tests passed. OAuth uses a controlled provider in tests and defaults off. No live sign-in, staff privileges, organization membership, financial authority or frontend cutover. No known critical or high local blocker. Separate acceptance is still required.

## B. Repository integrity

Clean start on feature/b02-identity-authentication at 8e23fd5cfc240f6ed5271acb113549d2db071b1d, matching develop and the local tracking refs. B01 db8343877d3be4e512166acc5f024524df5eb596 has the same tree. Verified ancestor checkpoints in milestone order:

```text
F00–05 4032b89 2554113 4e30bea bd40614 19efbcf 19415ab
F06–11 2a590db 27b8837 4a72f67 34696d5 c88caab 1dc8151
F12–17 e6723e5 2b40644 57a5742 157e98d 30b021a ba2e89e
B00–01 ac9c63a db83438
```

backup/f15-recovery retained at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No interrupted operation. Final HEAD unchanged, 17 modified and 14 new files, all unstaged. No push, merge, branch switch or commit.

## C. Architecture reconciliation

Applied the [F17 ownership matrix](DOMAIN_OWNERSHIP_MATRIX.md), [policy catalog](API_ENDPOINT_CATALOG.md), [authentication design](AUTHENTICATION_ARCHITECTURE.md), [B01 audit](B01_FINAL_AUDIT.md) and [canonical operations](../contracts/openapi/mergebase.json). No changes to those contracts or V0001–3. Local decisions:

- GET session still requires a participant. Its 401 bootstraps a guest cookie and synchronizer header without exposing an anonymous account. The callback is JSON and never follows a supplied destination.
- A pending session has no active role. SQL permits NULL until completion, with a composite foreign key once selected. F17's non-null draft field would otherwise require an invented grant. Only ordinary workspace choices are admitted. Role and settings input cannot grant staff, repository, seat or financial capabilities.
- The two GitHub relationship operations enforce refusal in the current reachable model. Every participant already has exactly one GitHub credential. No alternative-provider flow, credential removal, public signup, email matching or self-service recovery bypass.
- Added browser binding, finalization, expiry and rotation data to the five approved tables. A separate capability protects identity routines from a database login alone. Provider verification remains a trusted application responsibility. No new dependencies, public operations or identity states outside F17.

## D. Module completion matrix

Evidence refers to the classes and executed checks in M–N. Controlled verification applies throughout.

| ID | Implementation and evidence | Status |
| --- | --- | --- |
| ID01 | Git, service contracts, roadmap, lifecycle and baseline checks | Verified locally |
| ID02 | Identity port, Inputs, controller and infrastructure, ArchUnit owner and cycle rules | Verified locally |
| ID03 | Account constraints, upgrade and migration guard | Verified locally |
| ID04 | Immutable GitHub subject and both uniqueness directions, upgrade.sql | Verified locally |
| ID05 | Pending activation, active restrictions, session invalidation | Verified for participant scope |
| ID06 | IdentityConfig opt-in, pinned endpoints, startup rejection | Live configuration pending |
| ID07 | CSRF-bound start, path allowlist, replay fingerprint | Verified locally |
| ID08 | Browser, purpose, provider, state and deadline binding | Verified locally |
| ID09 | Secrets, S256 and independent challenge check | Controlled provider only |
| ID10 | One-use callback reservation and negative races | Verified locally |
| ID11 | GitHub form POST, Direct transport, limits, error tests | Live HTTPS pending |
| ID12 | User object and positive integer ID validation | Controlled provider only |
| ID13 | finish_login with transaction, audit and rollback | Verified locally |
| ID14 | Stable account after username or email change | Verified locally |
| ID15 | Collision, duplicate link and last unlink denied | Alternative providers deferred |
| ID16 | Durable sessions and two restart types | Verified locally |
| ID17 | SecureRandom 32-byte independent values, format checks | Verified locally |
| ID18 | Digest lookup and storage, log and meter probes | Verified locally |
| ID19 | Secure host-only response cookies including deletion | TLS browser rehearsal pending |
| ID20 | Exact SQL instant comparison, idle and absolute tests | Verified locally |
| ID21 | Completion and role rotation, simultaneous calls, rollback | Verified locally |
| ID22 | Scoped durable revocation and restriction | Verified locally |
| ID23 | Protected logout and cookie expiry, duplicates | Verified locally |
| ID24 | Principal from live session and account only | Verified locally |
| ID25 | Explicit request matchers and stateless Spring context | Verified locally |
| ID26 | Spring CSRF repository, credentialed exact CORS, HTTP tests | Verified locally |
| ID27 | Input caps, fixed budgets, semaphore, bounded HTTP | Deployment load testing pending |
| ID28 | 11 operation mappings, authorization and wire checks | Local scope verified |
| ID29 | USER audit, failure attribution and outbox assertions | Verified locally |
| ID30 | Commands and Fingerprint, denied replay and conflict | Verified locally |
| ID31 | Generated USER reference, valid and orphan rehearsal | Persistent inventory pending |
| ID32 | Owner-only tables and restricted functions, native negative probes | Verified locally |
| ID33 | HTTP, race, storage, two restart and failure tests | Verified locally |
| ID34 | Threat review and negative cases in O–P | No external certification |
| ID35 | Report, change log, status and secure setup instructions | Complete |
| ID36 | Build, native tests, frontend and contract checks | Local gates only |

## E. Database inventory

10 of 53 F17 tables now exist, including the five B01 tables. The remaining 43 stay in draft. Flyway history and disposable fixtures are outside the count. [V0004](../backend/src/main/resources/db/migration/V0004__identity.sql) adds UUID primary keys, creation timestamps and positive versions throughout.

| Table | Additional columns and constraints |
| --- | --- |
| account | Unique bounded handle, checked status, onboarding and settings JSON objects |
| external_identity | user_id FK, provider restricted to github, decimal subject, unique provider/subject and user/provider |
| user_role | user_id FK, five ordinary role names, revoked_at, unique user/role |
| browser_session | user_id FK, unique token_digest, active_role FK with user, last_seen, expires_at, absolute_end, revoked_at, rotated_at, time order, partial live-owner and expiry indexes |
| oauth_flow | Unique state_digest, browser_digest, nullable session_id FK, redirect_path, verifier_cipher, expires_at, used_at, finalized, lifetime and ciphertext checks, expiry index |

[V0005](../backend/src/main/resources/db/migration/V0005__participant_references.sql) adds a stored USER-only receipt UUID derived from the B01 principal and non-cascading audit and receipt FKs with partial indexes. NOT VALID is followed immediately by VALIDATE. The owner rehearsal checks USER, SYSTEM, OPERATOR and WORKER, unresolved references and duplicate identities inside a rolled-back transaction. No repair by deleting evidence or inventing parents. Test-only accounts precede B01 test commands. No persistent data inspected. Operator FK remains B03.

Fresh local migrations applied 5 then 0. Test applied 3, rejected runtime startup, rehearsed preexisting references, then applied 2 and 0. Owner roles retain DDL. See O for runtime privileges.

## F. Identity architecture

IdentityController handles HTTP and bounded parsing. Identity defines the participant contract. Inputs validates profile and return values. Participants coordinates JDBC, B01 and GitHub. Domain code has no SQL or security context. Account IDs are server-generated. A user must reach Review with validated profile, ordinary role choices, active selection, objectives, skills and role answers before completion. Self edits never write grants. SQL restricts state changes to pending → active, active → restricted or closed and restricted → active. Only completion is a public transition. Future security operations must check their own authority and emit audit and invalidation effects. Closed accounts retain historical references.

## G. OAuth implementation

1. Guest bootstrap yields __Host-flow and its bound CSRF header. Start checks Origin, CSRF, UUID key and the intersection of safeReturn and the narrower canonical path grammar. The guest receipt is scoped to a browser-derived opaque ID. A live authorized retry returns the existing URL.
2. Independent random state and verifier are protected at rest by an indexed state digest and AES-GCM with a random 96-bit nonce. Authenticated data binds the browser digest, GitHub login purpose, client, exact callback, flow ID and approved path. The encrypted bundle supports retries before consumption. A five-minute PostgreSQL deadline applies.
3. Reserve using the state and browser digests under lock. Mark used and clear ciphertext before provider I/O. Wrong-browser attempts cannot burn the real state. Missing or duplicated state fails early. Denial, malformed code, unexpected parameters and provider failure cannot finalize a consumed flow. Start afresh after any uncertain outcome.
4. [GitHub OAuth guidance](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) specifies S256 and the original verifier. Send no additional scope, pin the three HTTPS endpoints, refuse redirects and unexpected token scopes, validate JSON and cap both response size and time. Exchange and profile lookup run outside the database transaction. No application retries. Provider tokens exist only in process during verification. A positive signed-64-bit User ID is authoritative. No username, email, avatar, code or provider access token becomes account proof.

Live provider behavior, actual consent and HTTPS browser navigation remain unverified. Use the [setup runbook](../backend/README.md).

## H. Provisioning and resolution

The final transaction checks reservation, deadline and unused finalization, serializes by numeric subject with a transaction advisory lock and rechecks account state under lock. Both uniqueness constraints remain final safeguards. New identities get pending accounts with generated handles. Existing users keep their UUID and independent sessions. Account, mapping, issuance and correlated audit/outbox writes roll back together. Reservation remains spent. Accepted-flow failures are recorded separately under SYSTEM with a flow UUID and no credential data. Invalid unsolicited traffic is rejected before that stage.

## I. Session security

Opaque 256-bit Base64url tokens have no embedded claims. Only SHA-256 digests are stored. __Host-mb and __Host-flow use Secure, HttpOnly, SameSite=Lax, Path=/ and no Domain. There is no HTTP cookie downgrade. The server checks live account, selected role and revocation after locking. Default idle 30 minutes, absolute 8 hours, activity refreshed no more than every 30 seconds. Equality is expired. No rotation grace period. Login creates a fresh credential. Completion invalidates other pending sessions and replaces this credential. Role changes rotate in place. Lost responses require authentication again if the new cookie was lost. Logout revokes that session, clears the cookie with matching attributes and leaves GitHub authorization intact.

## J. Authentication and authorization

Spring Security loads a request-only principal from server state. No servlet session, bearer fallback, trusted identity header or browser-selected subject. Unknown, staff and future APIs stay denied. Spring CsrfFilter checks a derived synchronizer on browser POSTs, with a mandatory exact Origin. Only identity paths allow credentialed CORS to the configured single loopback origin. OAuth callback additionally requires its separate state and browser binding. B04 must load active seats authoritatively. Company alone proves none.

## K. B01 integration

Commands locks and reauthorizes before writes and replay. The canonical sorted payload digest, precondition, subject, operation, target and UUID key determine equivalence. Session logout is scoped to its own session. A retry returns the current authorized projection without reissuing a credential. Failure to authenticate takes precedence over receipt disclosure. Credentials are never results in command_receipt. The transaction-only append method joins callback or rotation writes without weakening B01's outermost coordinator.

The original audit.recorded.v1 reference check still applies. Owner routines emit account.changed.v1 and session.revoked.v1 with ID, aggregate, version, time and correlation only. V0004 replaces the two restrictive outbox checks transactionally and validates owner and aggregate for these new event types. No worker scheduled. Public HTTP never exposes audit, dispatch or receipts.

## L. Implemented API inventory

11 of 73 canonical operations mapped, 62 deferred. Nine have reachable success paths and two are refusal-only with GitHub as sole credential. The three B00 health probes remain separate. Relative to /api/v1. Canonical success status is 200. All POSTs require Idempotency-Key, X-CSRF-Token and exact Origin. Require If-Match with a quoted version except for start and logout.

| Method and path | ID | Policy and authentication | Input → output | Local evidence |
| --- | --- | --- | --- | --- |
| GET /session | session | participant including pending | cookie → Session | 200 and guest 401 bootstrap |
| POST /oauth/start | authorize | guest binding | Return → Redirect | 200, 400, 403, 409, 413, 503 |
| GET /oauth/callback | callback | state and browser | code, state → Session | 200, 400, 403, 502, 503 |
| POST /me/github | link | self active | Return → Redirect | 409 existing link |
| POST /me/github/unlink | unlink | self active | Confirm → Session | 409 last credential |
| POST /session/end | logout | participant | Confirm → Receipt | 200 and denial on repeat |
| POST /me/onboarding | onboarding | self pending | Progress → Session | 200 |
| POST /me/completion | complete | self pending | Confirm → Session | 200 and old token denied |
| POST /session/role | selectRole | granted active | RoleChange → Session | 200, 400, 403, race and rollback |
| GET /me/settings | settings | self active | cookie → Progress | 200, 401 |
| POST /me/settings | saveSettings | self active | Progress → Progress | 200, 400, 403, 409, 412 |

Success responses carry ETag and X-Correlation-ID. Cookie changes occur on bootstrap, callback, credential rotation and invalidation. Standardized Problem bodies cover application errors and Spring authentication/denial. As in B00, CORS transport rejection may be plain 403 before routing. The controller caps JSON at 32 KiB, rejects duplicates, unknown properties and trailing content, and enforces domain constraints in addition to the wire grammar. Contract lint and selected request/response assertions do not constitute exhaustive schema fuzzing.

## M. Mandatory scenario matrix

All rows exercised locally, with limitations stated where relevant. HTTP tests use real Spring filters and a restricted PostgreSQL connection. OAuth responses come from test sources only.

| Scenario | Executed evidence and outcome |
| --- | --- |
| A | firstReturningRenamedPrivateAndSharedEmail obtained pending session and one provision event |
| B | Same ID on return, no duplicate provision |
| C | Changed login retained account ID |
| D | Successful identity without email, no email column |
| E | Same email and login with different subjects remained distinct |
| F | reservationRaceAndBrowserBinding rejected missing and unknown state |
| G | Owner fixture moved flow deadline to expiry, callback denied |
| H | Reused authorization rejected without second exchange |
| I | Wrong browser denied, original could still complete |
| J | Concurrent same-state calls yielded one 200 and one 403 |
| K | Independent SHA-256 challenge comparison rejected mismatch, tampering failed decryption |
| L | Denial, timeout, malformed/empty grant, bad ID and unavailable profile failed closed. Loopback transport rejected 429, 500, redirects, wrong media and overflow |
| M | concurrentProvisioning returned one account, one provision event and independent sessions |
| N | Forced issuance audit failure, 503, spent flow, successful fresh provisioning |
| O | Storage, application output, meter ID and body marker checks passed, cookie attributes checked |
| P | Planted pre-login credential rejected after callback, independent fresh token |
| Q | SQL comparison checked one microsecond before, at and after expiry. Test-only data moved idle and absolute deadlines to now, HTTP rejected both |
| R | Completion and role rotation rejected previous credentials, injected rotation failure retained original |
| S | Two role changes with same token yielded a single winner. Discarded winner response cannot restore old cookie |
| T | Parallel logout yielded one success. Context and pool restart rejected revoked session and accepted sibling |
| U | Missing CSRF denied, logout cleared secure cookie, expired and repeated calls denied |
| V | Another account using original key and handle denied, no subject selector |
| W | Forged header, bearer and JSON accountId produced no authenticated identity or write |
| X | Restriction revoked sessions and prevented a new login |
| Y | Exact credentialed preflight succeeded. Missing, wrong and foreign-origin CSRF requests failed |
| Z | External, encoded, double slash, traversal, query and staff paths rejected |
| AA | Correlated USER audit matched account and minimal metadata. Identity events matched command correlation |
| AB | Replay allowed with current authority, changed payload conflicted, revoked/restricted and removed grant denied, no credential replay |
| AC | Direct table operations and invalid capability failed. Prior B01 tamper tests retained |
| AD | Spring restart and isolated pg_ctl fast stop/start, durable state matched. No power-loss claim |
| AE | Disabled default returned 503 on valid start. No user fallback |
| AF | Invalid profile, endpoints, scope and timeouts rejected. Secure flags checked via HTTP. No production deployment |

## N. Automated results

Baseline 13 Surefire plus 30 Failsafe = 43. Final **58 distinct backend tests**, 0 failed, 0 errors, 0 skipped. The native verify phase reruns Surefire. Count it once.

| Suite | Count |
| --- | ---: |
| Unit/component · FingerprintTest 3, RetryTest 1, FoundationTest 5, ProviderTest 3 | 12 |
| ArchitectureTest | 4 |
| AuditIT | 23 |
| NativeIT | 8 |
| IdentityIT | 11 |

The 42 integration cases use native PostgreSQL 17.10. Overlapping coverage includes 10 identity HTTP methods in the test class plus NativeIT HTTP checks, three ProviderTest methods and the controlled flows in IdentityIT. Four identity race tests cover reservation, subject provisioning, role rotation and logout. Two force local audit failure. Prior B01 concurrency and failure cases still pass. SQL assertions are separate, uncounted checks.

Earlier runs exposed a missing test-only SELECT grant on the fault flag and a conflict fixture that accidentally renamed a required answer key, causing validation 400 before digest comparison. Corrected both and reran clean. No production grant added for fixtures. Expected negative tests log status-only 5xx messages.

Frontend test baseline and final **603/603**, no skips or failures, final 6.565 s. Architecture verifier, draft database checks (11 negative cases), 24 Mermaid diagrams and Redocly minimal lint for both OpenAPI files passed. No frontend browser suite rerun or UI cutover.

Java 21.0.10, Maven Wrapper 3.9.14, Boot 4.2.1, Security 7.2.1, HikariCP 7.1.0, Hibernate 7.4.18.Final, JDBC 42.7.15, Flyway 12.11.0, Jackson 3.1.9, JUnit 6.1.3, Mockito 5.24.0, ArchUnit 1.5.1. Resolved tree and dependency convergence passed. JDK HttpClient handles transport. No new artifact or version override.

## O. Security and privilege verification

Native verify.sql checked both database identities, inter-database isolation, role flags, schema creation, PUBLIC, ownership, Flyway history, B01 restrictions, zero runtime column or write privileges on the five tables and owner execution context on five callable functions. No new sequences. Invocations of start_flow, read_flow, finish_login, participant and change_identity use fixed pg_catalog, mergebase, pg_temp search paths and qualified tables. Only the matching application role receives execution. Owner-only helpers are unavailable to PUBLIC. The separate capability is checked by digest and supplied as a bound parameter. Do not enable sensitive SQL tracing. Anyone controlling both the application and its secrets is within the trusted computing boundary.

The native app attempted direct SELECT, INSERT, UPDATE and DELETE on every identity table and an invalid proof, plus orphan insertion. All failed. Test helpers are owner-installed only in disposable mergebase_test and excluded from the JAR. The ordinary application cannot reassign subjects, read session digests or mint a session with only its database password. No superuser acts as application.

## P. Threat-model findings

| Risk | Control and remaining exposure |
| --- | --- |
| Login substitution, callback replay, code interception | Browser and flow checks, single reservation, S256, encrypted verifier, exact redirect. Live consent and proxy logging still need review |
| Session theft, fixation or stale claims | Secure HttpOnly host cookies, new random secrets, database revalidation, rotation and no grace. Stolen valid cookies still require revocation |
| Origin forgery, CSRF and open redirect | Separate synchronizer and OAuth state checks, exact origin, strict destination allowlist. Review real TLS and browser behavior before cutover |
| Exhaustion and account probing | Per-minute per-process budgets of 300/source, 60/source per OAuth path and 180/account, 4096 buckets, four provider exchanges, bounded bodies and timeouts. Shared proxy addresses may share budget. No distributed perimeter or sustained-load assurance |
| Identity and audit tampering | Server subject, locking, immutable attribution, capability, validated FK and owner-only operations. Protect environment, backup and logs. No independent penetration test |
| Stale or uncertain state | Reservation is durable before exchange. Restart login on uncertainty. Replay reauthorizes locally. Retention and purge scheduling remain operational work |

## Q. Operational checks

Verified application startup, pool shutdown and recreation, readiness loss with liveness retained, incomplete-schema rejection and orderly isolated database restart. Snapshot compares account status/version, identity mappings, session deadlines and revocation/rotation, flow usage and B01 durable identifiers and scheduling fields. HTTP session behavior was exercised across application restart. Database restart used a SQL comparison. CI configuration now generates an isolated capability and expects five migrations then zero. Hosted CI, Docker, persistent provisioning, PostgreSQL host patching and live GitHub remain pending. No service configuration changes.

## R. Resource observations

Initial reported free memory about 788 MB, later Node sample 1,055,256,576 bytes. Initial disk reading 39.746 GB, later workspace statfs 30,694,440,960 available bytes. Different probes and other host activity prevent attribution of the difference. No peak measured. Final clean package 14.375 s and native Maven verify 29.501 s excluding provisioning. Test pool limit two, local default three. No connection peak claimed.

Seven retained directories under %TEMP%, **497,828,279 measured file bytes** total. Each had no postmaster.pid, no bootstrap file, no listener on its recorded port and no matching credential markers in inspected PostgreSQL logs. Keep private. No cleanup authorized.

| Directory | Port | Bytes |
| --- | ---: | ---: |
| mergebase-7a37acf2-9047-4d59-ab26-0edea156362d | 56210 | 74897257 |
| mergebase-02d1fc48-d351-4af5-9b24-37319302b558 | 54162 | 75674544 |
| mergebase-4e6d2cd5-c5eb-4b28-a466-cfc60bcc1834 | 52710 | 59065172 |
| mergebase-387d28a2-c155-4fdc-8bbf-a84fd5212ced | 58064 | 59551855 |
| mergebase-8a4871c8-9c39-4109-ab2e-d4c9f19e4761 | 60868 | 76180417 |
| mergebase-0200c314-e373-41c9-819b-95377c54c74a | 62632 | 76229572 |
| mergebase-237cf5d1-bb29-478c-8f9f-86560f078564 | 65463 | 76229462 |

## S. Documentation inventory

README.md, backend/README.md, DEVELOPMENT_STATUS.md and CHANGELOG.md updated. This report records architecture, implemented operations, evidence and unresolved gates. F17 contracts remain unchanged.

## T. Changed files

```text
Modified .github/workflows/backend.yml
Modified CHANGELOG.md
Modified DEVELOPMENT_STATUS.md
Modified README.md
Modified backend/README.md
Modified backend/database/verify.sql
Modified backend/pom.xml
Modified backend/src/main/java/com/mergebase/audit/application/Commands.java
Modified backend/src/main/java/com/mergebase/audit/infrastructure/PostgresCommands.java
Modified backend/src/main/java/com/mergebase/foundation/Database.java
Modified backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
Modified backend/src/main/java/com/mergebase/foundation/Problems.java
Modified backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java
Modified backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
Modified backend/src/test/java/com/mergebase/foundation/NativeIT.java
Modified backend/src/test/resources/fixture.sql
Modified scripts/verify-native.ps1
New backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
New backend/src/main/java/com/mergebase/identity/api/IdentityController.java
New backend/src/main/java/com/mergebase/identity/application/Identity.java
New backend/src/main/java/com/mergebase/identity/domain/Inputs.java
New backend/src/main/java/com/mergebase/identity/infrastructure/GitHub.java
New backend/src/main/java/com/mergebase/identity/infrastructure/IdentityConfig.java
New backend/src/main/java/com/mergebase/identity/infrastructure/Participants.java
New backend/src/main/java/com/mergebase/identity/infrastructure/Secrets.java
New backend/src/main/resources/db/migration/V0004__identity.sql
New backend/src/main/resources/db/migration/V0005__participant_references.sql
New backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
New backend/src/test/java/com/mergebase/identity/infrastructure/ProviderTest.java
New backend/src/test/resources/upgrade.sql
New docs/B02_IMPLEMENTATION_REPORT.md
```

No frontend, generated package, dependency cache, credential file or database cluster in the change set. Whitespace and pattern scans cover tracked edits and new files. Such scans cannot prove total absence of secrets.

## U. Findings and risks

| Severity and finding | B02 local acceptance | B03 | Live GitHub | Production |
| --- | --- | --- | --- | --- |
| High if deployed without reviewed TLS, provider credentials, callback hygiene and secret rotation | Separate live gate | No shared operator login | Prerequisite | Blocks |
| High if historical USER references are unresolved | Disposable checks passed | No persistent rollout | Blocks affected DB | Blocks |
| Medium · process-local limits, no edge testing, no purge automation, separate real browser and stop/crash validation | Documented | Reassess staff isolation | Controlled rehearsal only | Blocks |
| Medium · hosted CI, container, persistent setup and host patching outstanding | Local only | Separate infrastructure gate | Use reviewed environment | Blocks |
| Low · two refusal-only operations, role preferences distinct from entitlements, no alternative provider | Intentional policy | Independent staff identity required | No extra scopes | Revisit before expanding credentials |

## V. B03 readiness

Ready for the separate B02 engineering audit. B03 requires approval after acceptance. Preserve independent operator authentication, step-up proofs and operator references. No participant cookie or role can grant administrative access. No B03 implementation has begun.
