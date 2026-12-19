# B02 final engineering audit

19 December 2026 · Local acceptance with documented limitations

## A. Executive disposition

**PASSED WITH DOCUMENTED LIMITATIONS** for the isolated backend milestone. The evidence establishes the local controls below. Live OAuth, browser integration and operational release gates remain open. No B03 work, production authentication, funds or remote publication.

## B. Repository integrity

Started on feature/b02-identity-authentication at 8e23fd5cfc240f6ed5271acb113549d2db071b1d. Local tracking comparison 0 ahead, 0 behind. Exactly 17 modified and 14 new files, zero staged, no interrupted operation. Checked Git ancestry for 4032b89, 2554113, 4e30bea, bd40614, 19efbcf, 19415ab, 2a590db, 27b8837, 4a72f67, 34696d5, c88caab, 1dc8151, e6723e5, 2b40644, 57a5742, 157e98d, 30b021a, ba2e89e, ac9c63a and db83438. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No frontend, F17 contract, dependency or V0001–3 change. See W for the post-commit verification procedure.

## C. Module-by-module results

All rows refer to this audit run. Local evidence is scoped to the named check. Test transport and owner-only fixtures are outside the executable JAR.

| Module | Evidence and disposition |
| --- | --- |
| IA01 | Git state, 20 ancestors and recovery ref verified as in B. |
| IA02 | Five identity tables, 11 mappings and 5 policies reconciled with F17. Two mappings enforce refusal. |
| IA03 | PostgreSQL 17.10 and Flyway installed five fresh, upgraded three plus two, repeated zero, rejected V3-only runtime. |
| IA04 | fixture.sql rejects unknown status, duplicate and NULL handles and invalid lifecycle transition. UUID PK, positive version, object JSON checks. |
| IA05 | upgrade.sql rejects duplicate GitHub subjects and duplicate user/provider. Two independent logins resolve a single subject. |
| IA06 | untrustedRolesAndLastCredential, replayPermissionAndAccountIsolation and SQL staff grant rejection. Settings constrained to current grants. |
| IA07 | Pending activation rotates, active restriction revokes, new login denied. Owner guard checks lifecycle edges. No public staff transition. |
| IA08 | ProviderTest rejects missing proof, insecure callback, malformed port, extra permissions, bad timeouts and production profile. Default off. |
| IA09 | Exact HTTPS constants, endpoint override rejection, redirect/429/500, MIME and 64 KiB checks against loopback server. |
| IA10 | Consent URL host, client configuration, encoded callback, empty scope, no secret, S256 challenge and safe return test. |
| IA11 | 32 random bytes, digest lookup, authenticated encrypted retry bundle, invalid, oversized, expired and consumed state tests. |
| IA12 | Independent browsers, missing/malformed binding and same-browser attempts exercised. Invalid callback no longer deletes a valid binding. Browser Max-Age itself needs HTTPS browser testing. |
| IA13 | Two concurrent HTTP callbacks yield one exchange. independentDatabaseReservations verifies two distinct pg_backend_pid values and one reservation. |
| IA14 | Test provider independently recomputes the challenge. Mismatch, swapped code, unavailable verifier and authenticated encryption tamper rejected. |
| IA15 | Duplicate, missing, oversized, unexpected and denial parameters fail. Raw query length, separator and percent syntax checks precede provider work. |
| IA16 | Form, secret, redirect and verifier checked. No active transaction in provider double. Timeout consumes reservation, no automatic application retry. |
| IA17 | Positive integral User subject only. Error-bearing profile and malformed ID tests. Changed metadata leaves stored preferences intact. |
| IA18 | Synthetic code, distinct access token, state, flow cookie, session, verifier and client markers checked across storage, logs, HTTP and meter IDs. |
| IA19 | Fault matrix forces account, identity, session, audit and both event write failures. Separate activation faults exercise role grants. |
| IA20 | Same-subject contention and one-shot failing first writer yield one committed provision event. |
| IA21 | Stable UUID on return. login, name, email, avatar and extra provider roles do not overwrite local authority. |
| IA22 | Current self required. Duplicate link races refused. Authenticated account cannot consume a guest callback to attach a different subject. |
| IA23 | Concurrent last-credential removals both return 409. Snapshot and subsequent sign-in prove mapping retained. |
| IA24 | SecureRandom, URL-safe 43 characters, different credentials on independent sessions, malformed cookies denied, DB uniqueness. |
| IA25 | Digest-only bearer lookup, no direct role access to session columns. No plaintext in marker checks. |
| IA26 | Actual issuance and clearing headers checked, Secure, HttpOnly, host prefix, Path=/, SameSite=Lax, no Domain. Duplicate cookie denied. |
| IA27 | Planted credential stays invalid after login. Guest binding is never promoted to participant. |
| IA28 | Exact SQL deadline predicate, controlled idle/absolute timestamps and aged session test. Rejected POST no longer extends idle lifetime. |
| IA29 | Concurrent changes produce one successor. Audit failure preserves old credential. Reusing old cookie fails without grace. |
| IA30 | Competing logout/rotation and logout/read, repeated and expired logout, failed event rollback, sibling survival after restart. |
| IA31 | Server-only resolver, request-isolated Spring context, forged headers, query, JSON, bearer and cookie negatives. |
| IA32 | Explicit method/path allowlist, deny fallback, alternate verbs and trailing slash denial, admin and future paths denied. |
| IA33 | Exact credentialed preflight, foreign Origin denial, missing/wrong synchronizer, logout and link protection. No CSRF exclusions. |
| IA34 | Strict relative path allowlist, no arbitrary Location, no-store and no-referrer response checks. |
| IA35 | Source and canonical operation comparison plus HTTP checks in L. No success claim for an unreachable credential transition. |
| IA36 | Correlated USER settings write, SYSTEM failure, provision/login/session/revocation records and append-only negatives. |
| IA37 | UUID scope, fingerprint conflicts, stale preconditions, cross-account denial, grant removal and revoked replay. |
| IA38 | Exact audit references, account and revocation envelopes, rollback, direct event forgery rejection, B01 claim and fencing regressions. |
| IA39 | Rolled-back V3 rehearsal covers valid and unresolved account references and non-USER compatibility. No persistent backfill. |
| IA40 | Two runtime identities, direct table denials, capability rejection SQLSTATE 42501, PUBLIC, schema, ownership and definer checks. |
| IA41 | Body, parameter, source, account and transport limits inspected. No approved B02 purge interval. Capacity and retention remain operational gates. |
| IA42 | Seven ArchUnit tests including three new negative fixtures for constructor ownership, cross-domain references and transport access. |
| IA43 | All A–AF mapped in M, ten additional scenarios in N. New checks address direct assertion gaps. |
| IA44 | Real context and pool recreation, orderly disposable server restart, expanded snapshot. Recovery distinctions in Q. |
| IA45 | Production rejected at configuration and database boundaries. No local HTTP cookie downgrade or packaged test login. |
| IA46 | Maven convergence, JAR inventory and scoped advisory review in R. Hosted CI and container execution deferred. |
| IA47 | B00, B01, B02, frontend including F14 A–J, architecture, database draft and both OpenAPI checks passed. |
| IA48 | Sequential builds, small pools, retained cluster checks and resource samples in S. |
| IA49 | Runbook checked against GitHub protocol. Owner tasks in U. No real credentials used. |
| IA50 | Documentation updated. Independent staff requirements in V. |

## D. Findings and remediation

| Severity | Failure condition and invariant | Correction and regression |
| --- | --- | --- |
| Medium · availability | The filter expired the shared flow cookie before validating state. An unrelated callback could interrupt login. Stale requests also sent unnecessary participant cookie deletion. | Delete the binding on successful callback, preserve it on invalid attempts. Clear invalid participant cookies on logout. simultaneousFlowsAndParameterBoundaries verifies failed versus successful Set-Cookie behavior. |
| Medium · idle expiry | Pre-CSRF and preliminary command lookups could refresh an aged credential on a rejected mutation. | Read-only resolution for preliminary checks. Authorized transaction records mutation activity. Cross-site reads do not refresh. idleRefreshRequiresAuthorizedActivity checks the snapshot before and after invalid CSRF, real activity and an immediate repeat. |
| Medium · authorization consistency | Saved settings accepted unassigned ordinary role labels. The grants table was unaffected, but preferences could misrepresent current access. | Require submitted settings roles to belong to live grants. replayPermissionAndAccountIsolation rejects an extra Funder label. |
| Medium · provider validation | Mixed error and identity payloads could be interpreted as successful identities. Scope type and callback query validation needed explicit guards. | Reject error-bearing profiles and non-string scope. Check raw query syntax and size. providerErrorsAndMutableMetadata verifies no account/session effect and correlated failure. |
| Low · configuration | Loopback port grammar allowed 0 or values above 65535. | Startup now checks numeric range. ProviderTest rejects invalid origin. |
| Medium · verification | Original coverage did not directly prove every failure stage, independent connection use, competing removals, revocation races or receipt/role restart data. Four architecture tests left principal and transport ownership implicit. | Added test-only triggers, snapshots, concurrent checks, stronger assertions and negative architecture fixtures. See M–Q. |

No known unresolved critical or high local B02 finding. The review does not establish resistance to a compromised trusted application, independent penetration testing or production readiness.

## E. Database and migration audit

[V0004](../backend/src/main/resources/db/migration/V0004__identity.sql) creates account (unique handle, status and JSON), external_identity (unique provider/subject and user/provider), user_role (unique user/role and revocation), browser_session (unique digest, composite role reference, activity and ordered deadlines) and oauth_flow (unique state digest, binding, encrypted verifier, optional session, deadline and consumption). UUID keys, timestamps and positive versions apply throughout. Partial live owner and expiry indexes support session and flow queries. Identity storage now covers 10 of 53 planned tables including B01.

[V0005](../backend/src/main/resources/db/migration/V0005__participant_references.sql) derives the optional USER receipt UUID and validates two indexed non-cascading references. Migration rehearsals used a disposable test owner and rolled back. No invented parent for unresolved historical data. SYSTEM, WORKER and OPERATOR retain null participant IDs. Any persistent upgrade must inventory both reference sources first.

Runtime has no direct table or column access to participant data or grants. Five guarded routines run under matching database owner with pg_catalog, mergebase, pg_temp search path, qualified records and a separately provisioned digest check. PUBLIC function defaults revoked. No production sequence added. Tests use a disposable failure sequence and restricted fixture helpers only. Database credentials alone failed the function tests. Possession of the runtime and its capability remains a trust boundary. Apply these reviewed migrations to a fresh isolated instance. Earlier development artifacts are disposable, never repair an applied checksum by editing history.

## F. Identity and account security

A unique numeric GitHub subject owns a single immutable mapping. No profile or email lookup. Account lifecycle is pending → active, active → restricted or closed, restricted → active. Public participants can complete onboarding only. A pending session has no active role until completion, an explicit adjustment to the non-null draft. Completion accepts validated ordinary workspace choices. Settings cannot assign grants. Company implies no seat. No administrative role, grant mutation or identity reassignment endpoint.

## G. OAuth security

GET session bootstraps guest CSRF on 401. A browser-bound POST creates a five-minute login reservation. Independent 256-bit state and verifier, SHA-256 state lookup and AES-GCM retry bundle bind purpose, browser, callback, client, flow ID and approved path. The provider receives S256. The binding cookie has a ten-minute browser lifetime. Flow expiry is authoritative even with a retained cookie. No separate server-side guest account exists. A successful callback clears the browser binding. Other pending tabs may need a new bootstrap.

The callback consumes the matching row and clears ciphertext before exchange. A bad browser cannot burn it. A valid reservation followed by an upstream failure must restart. No open redirect. The adapter uses pinned HTTPS, no redirects, no extra scope and no stored provider token. [GitHub protocol](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) reviewed separately from controlled provider tests.

## H. Linking and removal

Every reachable participant has one GitHub credential. Linking and removal are deliberately refused, including simultaneous calls. There is no link transaction, second provider or credential count followed by deletion. The cross-account case therefore tests the actual guest callback with a different signed-in user. Any future positive attachment needs fresh proof on both sides, target binding and a distinct approved flow.

## I. Sessions

__Host-mb is an opaque session cookie with only a SHA-256 lookup digest persisted. __Host-flow is separate. No browser-readable bearer token. Database lock order is account then session. Server checks expiry, current grants and status on use. Default idle 1800 seconds, absolute 28800 seconds, activity write interval 30 seconds. Login issues a new credential. Completion invalidates other pending credentials and rotates this one. Role changes replace the same session digest. No grace period. Lost cookie responses require fresh authentication. Logout revokes the current session only. It does not revoke GitHub consent.

A committed revocation prevents further use or rotation. A previously authorized read may finish. If rotation commits first, logout carrying the obsolete token fails and the current cookie must be used. No assertion of instantaneous cancellation of in-flight work.

## J. HTTP and authorization

Spring Security is stateless. ParticipantFilter resolves the principal from authoritative storage before CsrfFilter. Safe bootstrap, exact Origin, credentialed CORS only for identity paths and mandatory bound token headers on POST. The callback uses its own one-time state. Unsupported methods and other routes remain denied. Health probes retain B00 behavior. CORS may return a transport-level 403. Application errors use fixed Problem fields and correlation IDs. JSON capped at 32 KiB. Per-minute in-process budgets are 300 per source, 60 per OAuth path/source, 180 per account, 4096 keys and four concurrent provider exchanges. Shared proxies, sustained load and distributed enforcement require later validation.

## K. B01 integration

Authorization and receipt replay recheck the database. Keys include actor and action/resource with a canonical payload and expected version fingerprint. Logout is session-specific. Replays return a currently authorized projection and never mint credentials. Local provisioning, rotation, revocation, audit and event effects are atomic. A failed reserved exchange records a separate SYSTEM failure when storage permits. Invalid unsolicited input is rejected before that boundary.

audit.recorded.v1 remains tied to its audit row. Only owner routines can produce account.changed.v1 and session.revoked.v1 with UUID, type, aggregate, version, correlation and occurrence time. B01 fencing, retry and consumer tests pass. No scheduled dispatch enabled.

## L. Verified operations

**9 of 73 canonical operations have working success paths. Two more are policy-restricted refusal paths. 62 are unmapped.** Relative to /api/v1. All POSTs require exact Origin, CSRF and UUID Idempotency-Key. All except start and end also require If-Match. Successful operations return 200, ETag and X-Correlation-ID. Contract inspection and selected wire assertions are not exhaustive schema testing.

| Method and path | ID and policy | Request → result | Disposition |
| --- | --- | --- | --- |
| GET /session | session · participant | cookie → Session | Complete, guest 401 with bootstrap |
| POST /oauth/start | authorize · guest | Return → Redirect | Complete locally, disabled provider 503 |
| GET /oauth/callback | callback · state | flow cookie, code, state → Session | Complete locally, new cookie, invalid 400/403 or upstream 502 |
| POST /me/github | link · self | Return → Redirect | Restricted, 409 existing credential |
| POST /me/github/unlink | unlink · self | Confirm → Session | Restricted, 409 last credential |
| POST /session/end | logout · participant | Confirm → Receipt | Complete, clears cookie |
| POST /me/onboarding | onboarding · self pending | Progress → Session | Complete |
| POST /me/completion | complete · self pending | Confirm → Session | Complete, rotates |
| POST /session/role | selectRole · granted | RoleChange → Session | Complete, rotates, ungranted 403 |
| GET /me/settings | settings · self active | cookie → Progress | Complete |
| POST /me/settings | saveSettings · self active | Progress → Progress | Complete, replay, 409 conflict and 412 stale |

## M. Original scenarios

All 32 exercised in this run. Evidence is native HTTP unless another boundary is identified.

| ID | Evidence and outcome |
| --- | --- |
| A | First login obtained pending session, single provision and attributed login. |
| B | Same subject resolved to same account across sessions. |
| C | Changed username, display name and avatar preserved settings and UUID. |
| D | Missing email succeeded. No email stored. |
| E | Two subjects with same login and email remained separate. |
| F | Missing, oversized and unknown state rejected. |
| G | Controlled flow expiry denied exchange. |
| H | Reuse after success or provider failure denied. |
| I | Wrong browser failed, original could still authenticate. |
| J | Single HTTP exchange and single reservation across distinct SQL connections. |
| K | Wrong challenge, substituted verifier context and unusable encrypted bundle failed. |
| L | Denial, missing fields, bad JSON, timeout and unavailable profile failed. 429 tested at loopback transport boundary. |
| M | Concurrent new subject created one account and independent sessions. |
| N | Provisioning fault matrix verified rollback before fresh login. |
| O | Storage marker function, log, meter and response scans plus cookie assertions. |
| P | Planted pre-auth cookie never became authenticated. |
| Q | Exact timestamp predicate and controlled idle/absolute expiry, no sleeps. |
| R | Old cookie denied after rotation. Failed rotation preserved prior state. |
| S | Single successful concurrent rotation. Lost response represented by continuing with old cookie. |
| T | Revocation persisted through context restart. Sibling remained valid. |
| U | Deletion attributes, CSRF, duplicate, expired and revoked logout behavior verified. |
| V | Other account could not write original handle or read original receipt. |
| W | Identity header, arbitrary query, JSON identity and bearer denied. |
| X | Restricted account lost session access and GitHub reentry. |
| Y | Approved and foreign Origin, preflight and missing/wrong CSRF exercised. |
| Z | Scheme-relative, encoded, query, staff, traversal and external targets refused. |
| AA | USER and SYSTEM attribution checked against correlation and minimal metadata. |
| AB | Authorized replay, changed request, lost grant, restricted and revoked replay checked. |
| AC | Runtime mutation, credential reads, direct event and invalid proof denied. |
| AD | Spring and pool recreation with HTTP checks, database process restart with SQL comparison. |
| AE | Valid initiation with disabled provider returns 503, no fallback sign-in. |
| AF | Insecure configuration rejected. Cookie attributes checked on HTTP wire only. |

## N. Additional critical scenarios

| ID | Test and result |
| --- | --- |
| 1 | untrustedRolesAndLastCredential, providerErrorsAndMutableMetadata and SQL fixture. No provider, header or form staff authority. |
| 2 | Parallel unlink requests both 409, durable state unchanged, subsequent login resolves original ID. |
| 3 | Authenticated other account plus guest callback refused before exchange. Positive attachment is inapplicable with one mandatory GitHub identity. |
| 4 | logoutCompetesWithRotation enforces one winner. No rotation following completed logout. |
| 5 | onboardingRoleRaceAndFailedRotation confirms a single successor and old-cookie denial. |
| 6 | replayPermissionAndAccountIsolation restricts an active account and denies session, replay and subsequent login. |
| 7 | simultaneousFlowsAndParameterBoundaries swaps material between independent requests. No successful exchange with wrong binding or verifier. |
| 8 | Distinct synthetic bearer and code, client and browser secrets checked against specified sinks. No marker detected outside its intended use. |
| 9 | revokedReplayAndChangedGrant rejects lost authority without returning credentials or reassigning the receipt. |
| 10 | provisioningFaultMatrixAndContenderRecovery and completionAndRevocationRollback force local stage failures and compare durable snapshots. Roles are assigned at completion, never at initial login. |

## O. Automated results

| Final suite | Passed |
| --- | ---: |
| FingerprintTest, RetryTest, FoundationTest, ProviderTest | 12 |
| ArchitectureTest | 7 |
| AuditIT | 23 |
| NativeIT | 8 |
| IdentityIT | 20 |
| **Distinct backend tests** | **70** |
| Frontend Node including ten F14 scenario groups A–J | 603 |
| **Combined** | **673** |

Zero failed, errored or skipped. First audit pass had 68 backend tests. Final run added two more. Count Surefire once even though native verify repeats it. SQL assertions, OpenAPI checks, architecture validators and individual scenario groups add no extra test counts. No historical browser suite counted as a new run.

## P. Architecture and security verification

ArchUnit checks production classes and imports explicit negative examples. Only the participant resolver constructs the principal. Foundation imports are narrowed to security/filter/error wiring. Other owners cannot import the identity application model. The provider HTTP client belongs to the direct GitHub transport. Audit application ports remain separate from persistence. Type-level checks cannot prove all possible SQL behavior, so the two runtime roles were checked separately. Verified 14 modules, 18 gates, 53 table drafts, 73 operations, 32 policies, 28 event types, 81 draft FKs, 11 rejected draft cases and 24 Mermaid diagrams. Redocly minimal lint covered both canonical and operational descriptions.

## Q. Recovery evidence

- Closed and recreated a Spring context and Hikari pool in the same JVM. Confirmed a sibling session survives and a revoked cookie stays rejected.
- Orderly pg_ctl fast stop and start of each disposable instance matched pre/post SQL snapshots covering accounts, links, roles, session dates, revocations, rotations, flow usage, audits, scoped receipt identities and outbox scheduling. The comparison checks selected fields, not every byte.
- Separate migration JVM invocations verify repeat startup. No full serving JVM restart with live sessions, abrupt JVM kill, abrupt database kill or actual network partition tested. Provider timeouts and storage faults were injected. The B01 recovery suite exercises interruption and lease fencing.

## R. Build, CI and container results

Java 21.0.10, Maven Wrapper 3.9.14, Boot 4.2.1, Spring Security 7.2.1, Framework 7.1.1, PostgreSQL JDBC 42.7.15. Dependency convergence and clean packaging passed. No dependency changes. Executable JAR inventory includes V0001–5 and the identity controller, excludes test classes and fixture SQL. The workflow uses a job-local PostgreSQL 17 container, masked random secrets and owner/runtime separation. The Dockerfile targets Temurin 21 and UID 10001. Hosted CI, image build, networking and container runtime remain unverified.

Scoped advisory review against [Spring advisories](https://spring.io/security/), [Spring Framework fixes](https://spring.io/security/cve-2026-123896), [Tomcat 11](https://tomcat.apache.org/security-11) and [pgJDBC](https://jdbc.postgresql.org/). Framework 7.1.1 includes the fixes for CVE-2026-123896 and CVE-2026-123889. The direct-field binder advisory CVE-2026-123897 lists earlier lines. No Datadog registry in the resolved tree. Tomcat 11.0.30 and JDBC 42.7.15 match reviewed security release lines. This targeted review cannot clear every transitive dependency or certify the host.

## S. Resources and retained state

Sequential verification on Windows. Maven and forked test heaps bounded at 384 MiB, native test pool two. Final clean package 16.753 s and native verify 32.293 s excluding provisioning. Available memory samples 697,815,040 and 912,048,128 bytes. Disk samples 37,105,242,112 and 36,945,891,328 available bytes. No peak inferred.

Rechecked all seven [implementation directories](B02_IMPLEMENTATION_REPORT.md) totaling 497,828,279 bytes. Two new directories under %TEMP%:

| Directory | Port | File bytes |
| --- | ---: | ---: |
| mergebase-101a061e-8e40-4650-9ded-4b9d67fbd0f0 | 59007 | 76,474,204 |
| mergebase-546d0479-d5d6-451a-9e2a-bc5c4dc6f928 | 55477 | 76,517,802 |

Total 650,820,285 bytes retained privately. All nine lacked PID and bootstrap files, listeners on recorded ports and matching credential markers in inspected server logs. No cleanup, host patch, persistent service change or unrelated database operation.

## T. Documentation and changed-file inventory

The [implementation report](B02_IMPLEMENTATION_REPORT.md) lists the original 31 paths. This review adds this report and backend/src/test/java/com/mergebase/bounties/application/ForbiddenIdentity.java, a test-only cross-owner fixture. The release inventory is 33 files. README.md, backend/README.md, DEVELOPMENT_STATUS.md, CHANGELOG.md and the implementation report distinguish the audited checkpoint. All paths reviewed, including staged whitespace, secret patterns and generated artifacts. Pattern checks are not a guarantee of absence.

## U. Limitations and owner actions

| Gate | Remaining work |
| --- | --- |
| Local B02 | No known blocking finding. Simulation remains the only frontend provider. |
| B03 | Separate authorization and independent operator design required. Local participant acceptance confers no staff access. |
| Live GitHub | Owner must follow the [runbook](../backend/README.md). Register a dedicated app, arrange trusted HTTPS loopback and query redaction, configure exact origin and callback, inject independent secrets privately, enable only for the approved run, verify scopes, cancellation, replay, browser cookie behavior, logout and rotation. No credentials requested here. |
| Production | Blocks include deployment approval, persistent data inventory, host patching, real browser/TLS integration, operational secrets and rotation, capacity and retention policies, distributed limits, monitoring, crash recovery, hosted CI, containers and independent security assessment. No automatic purge was assigned to B02. Expired and consumed rows remain stored and require capacity review before sustained use. |

## V. B03 readiness

Ready for planning under separate authorization. Keep staff ingress, identities, MFA, cookies, sessions and policy evaluation isolated from participant state. Reauthorize scoped changes and freshness, bind OPERATOR audit attribution to independent operator records and reconcile historical references before adding non-cascading foreign keys. No participant role implies staff authority. B03 has not started.

## W. Final local commit

The acceptance commit uses `feat: establish secure identity and authentication infrastructure (B02)`. The final hash and diff statistics are reported externally after committing to avoid a self-referential file. Compare its tree with the reviewed index, verify parent, ancestry, recovery ref, clean index and working tree, and local tracking divergence. No push or merge.
