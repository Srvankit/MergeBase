# B04 Company tenancy · Implementation report

## A. Executive summary

The approved B04 scope covers three canonical HTTP operations, authoritative company and membership storage, and audited internal provisioning. Scope decisions below exclude invitations, voluntary departure and transfer. The frontend remains simulated. Production operations are not enabled. This historical baseline is superseded by the [final audit](B04_FINAL_AUDIT.md) with 114 backend passes and eight stopped verification clusters.

## B. Repository integrity

Clean start on feature/b04-company-tenancy at 164d4943de5ea771b2856761a9ed83d7d73153fd, matching develop and cached origin/develop. Tracking divergence 0/0. Identical tree to B03 4333df7854821276af449999e63407ec8f1e57ac. Verified F00–F17 and B00–B03 ancestry including ba2e89e, ac9c63a, db83438 and a504acd. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No incomplete Git operation. No branch change, commit or remote write.

## C. Architecture reconciliation and decision record

F17 [ownership](DOMAIN_OWNERSHIP_MATRIX.md), [roadmap](BACKEND_DEVELOPMENT_ROADMAP.md), [DDL](../architecture/database/draft.sql), [policies](../contracts/policies.json), [lifecycles](../contracts/lifecycles.json), [events](../contracts/events.schema.json) and [OpenAPI](../contracts/openapi/mergebase.json) are authoritative. F12 [access](ORGANIZATION_IDENTITY_AND_ACCESS.md) has provider-managed seats. The three B04 contracts do not include administrative mutation or invitation routes. Recruitment belongs to B14.

The product owner approved two tables and three APIs, a single active owner, immutable lowercase hyphenated slugs and stable labels, an active Company participant as initial owner and audited internal control of verification and non-owner seats. Restricted organizations are hidden, including publicly. Invitations, voluntary departure and ownership transfer are deferred. No separate invitation storage, delivery mechanism, business endpoint, privileged role or new dependency was introduced. Implementation choices include owner SQL procedures, a separate stable label, updated timestamps, explicit restoration of the same membership, signed five-minute cursor and seat snapshot preconditions. Existing draft files remain unchanged.

## D. Module traceability

Rows name the source, implementation and verification. V9–12 refer to the four migrations in E. Scenario letters refer to executed methods in P. Deferred rows have no storage or test claim. Verification covers local controls only.

| ID | Module | Source, implementation and evidence |
| --- | --- | --- |
| CT01 | Architecture and baseline reconciliation | F17 and B03, Git and validators in B and Q |
| CT02 | Company domain architecture | Ownership matrix, Companies and TenantAccess, ArchitectureTest |
| CT03 | Organization identity model | DDL and lifecycle, V9 and V12, A–E |
| CT04 | Organization database schema | DDL, V9–12, fresh and upgrade rehearsal |
| CT05 | Organization creation | Approved provisioning, V12 provision_company, A–E |
| CT06 | Organization profile management | Company schema and owner policy, CompanyController and PostgresCompanies, F–H |
| CT07 | Organization identifier and slug integrity | Owner decision, V9 unique canonical slug, D–E. No rename |
| CT08 | Organization lifecycle management | Lifecycle contract, V9 trigger and V12 manage_company, I |
| CT09 | Organization ownership model | Owner decision, V9 index and deferred constraint, A and AG–AH |
| CT10 | Membership persistence | DDL, V9 unique seat and composite scope, J–K |
| CT11 | Authoritative membership resolution | Company policy, B02 resolution and V11 company_context, AQ–AR |
| CT12 | Organization role model | Seat enum, V9 checks and TenantAccess.Role, K and AA–AB |
| CT13 | Organization permission enforcement | Policies, V11 and PostgresCompanies, G and AK–AS |
| CT14 | Membership invitation persistence | Deferred by decision C. No invitation table |
| CT15 | Secure invitation generation | Deferred. No bearer issuance |
| CT16 | Invitation credential protection | Deferred. No invitation secret |
| CT17 | Invitation delivery boundary | Deferred. No transport or delivery |
| CT18 | Invitation acceptance | Deferred. No acceptance command |
| CT19 | Invitation expiration | Deferred. No invitation timer |
| CT20 | Invitation revocation | Deferred. No revocation command |
| CT21 | Duplicate invitation prevention | Deferred. No invitation uniqueness claim |
| CT22 | Membership activation | Owner decision, V12 enroll and restore, J and AE |
| CT23 | Membership role modification | Internal management, V12 role, AA–AC |
| CT24 | Membership removal | Internal management, V12 remove, AD–AE |
| CT25 | Voluntary membership departure | Deferred by decision C, AF |
| CT26 | Ownership transfer | Deferred by decision C, AI–AJ |
| CT27 | Last-owner protection | Single owner, V9 owner_continuity and seat_boundary, AG–AH |
| CT28 | Tenant context resolution | Ownership matrix, TenantAccess.lockSeat in current transaction, AK–AQ |
| CT29 | Tenant-scoped resource access | Company policy, V11 page and profile, AK–AN |
| CT30 | Cross-tenant data isolation | Threat model, SQL tenant predicates and SeatQuery, AM–AP |
| CT31 | IDOR and BOLA prevention | Owner policy, membership pair and tenant-qualified commands, AC and AL–AM |
| CT32 | Current membership authorization | B02 and Company policy, active session plus live seat, AQ–AR |
| CT33 | Administrative oversight boundary | B03 oversight, separate security chains and no staff grant, AS |
| CT34 | Organization-scoped idempotency | Database protocol, Commands and V10, AT–AV |
| CT35 | Tenant-aware audit attribution | B01 Actor and PostgresCommands, V10 and V12, AW |
| CT36 | Transactional outbox integration | Event schema and V11 reference guard, AW–AX |
| CT37 | Deferred organization foreign-key integration | B01 principal scope, V10 company-upgrade.sql rehearsal, R |
| CT38 | Database constraints and privileges | Database ownership, verify.sql and V9–12, AX |
| CT39 | Canonical company API implementation | OpenAPI, CompanyController, O and F–H |
| CT40 | Concurrency and transaction verification | Transaction protocol, contenders and race helpers, E and S |
| CT41 | Failure recovery and restart durability | Operational requirements, fixture triggers and native restart, AX–AY |
| CT42 | Security threat-model validation | Threat model, tenant and credential isolation, T |
| CT43 | Engineering documentation | CT43 runbook and inventory in W |
| CT44 | Final implementation validation | CT44 local execution in Q–V. External gates remain open |

## E. Database inventory

Two new canonical tables bring implemented storage to 14/53 with 39 remaining. Flyway V0001–8 are unchanged.

- V0009__organizations creates organization and membership. UUID keys, FK to account and organization, unique slug and organization/account pair, partial active-account and unique owner indexes, time and version checks, immutable identifiers and lifecycle triggers. A deferred owner check permits atomic creation.
- V0010__tenant_references adds generated command_receipt.org_id from the third actor field and nullable audit_event.org_id, indexed with non-cascading references. Old audit rows remain untouched. Use linked receipts where available. Inventory real scopes and reconcile missing parents before any persistent rollout.
- V0011__company_access implements bounded company reads and profile writes, guarded live context and the event reference checks. No raw organization or membership grants.
- V0012__company_management installs owner-only provisioning, maintenance and evidence routines. The trusted database owner can bypass normal application policy and must be controlled separately.

## F. Organization identity and lifecycle

A platform UUID identifies the organization. Slugs are 1–100 lowercase ASCII alphanumeric characters with single internal hyphens. Immutable labels are limited to 200 characters. Reject collisions and noncanonical input. The initial profile is unpublished and pending. Trusted verification may move pending to verified or failed and restricted to pending. Trusted security may restrict verified organizations. No self-verification, archive, deletion or claim of legal status. Explicit publication controls public visibility. Pending and failed profiles remain self-reported. Restriction hides them without deleting history.

## G. Ownership

Internal creation resolves a live participant session and current Company grant under lock. The account, initial owner seat, scoped evidence, command receipt and events are atomic. One owner is required at commit. Existing owners cannot be demoted, removed or reassigned. An inactive participant cannot exercise an owner seat. Recovery of an unavailable sole owner requires future approved policy.

## H. Membership

Stable membership UUIDs survive removal and explicit restoration. Internal enroll checks active account and current Company grant. Subsequent changes require matching organization, membership and version. Removal is allowed for containment during restriction. Authentication does not restore a seat. Ordinary members cannot manage others.

## I. Roles and permissions

Owner, recruiter and viewer can read their own eligible seats and redacted role inventory. Owner alone can edit or publish. The session must have Company selected and granted. No seat grants funding, recruitment, administrative or verification authority. Accounts without seats see an empty collection.

## J. Invitations

Deferred by explicit owner decision. No table, route, token, email matching, claim, expiry, revocation, delivery, worker or event. A future design requires authoritative recipient binding, replay and concurrency rules, credential protection and independent delivery approval.

## K. Tenant context

ParticipantFilter resolves only the B02 participant cookie. PostgresCompanies resolves again in the transaction. TenantAccess.lockSeat requires a transaction and returns the account, session, organization, membership, revision, current role and verification after locks. Active status is required for a result. No global selection or thread-local tenant cache. Future callers must add their own operation policy.

## L. Cross-tenant security

One PostgreSQL database, no RLS or physical isolation. Owner-controlled functions scope private reads and writes. The application and its B02 capability are trusted. Runtime credentials alone cannot load private tables. Seat queries use live actor predicates, created-at and UUID ordering, bound literal all-word search and role/verification filters. A signed cursor binds the account snapshot, query, ordering, size, offset and expiry. A changed snapshot invalidates pagination. Public reads return only Company. No website request is made.

## M. Administrative oversight

B03 cookies cannot substitute for participant authentication. No B04 operator oversight action is approved. Internal maintenance records SYSTEM with organization and resource attribution. Keep independent human approval records. Production staff authentication stays disabled.

## N. B01–B03 integration

Creation uses USER/account scope before the tenant exists and a fingerprint of slug and label. The returned organization UUID is the original receipt reference. Profile editing uses Commands with USER, organization, target, canonical payload and precondition. Replays reauthorize and read the current projection. A changed command under a reused key conflicts. Internal maintenance uses expected versions and uniqueness for concurrency control, with reconciliation following uncertain results. B01 audit.recorded.v1 and the F17 organization.changed.v1 and membership.changed.v1 envelopes include aggregate UUID, version and correlation. Membership events resolve tenant via immutable membership. No personal profile or credential in payload. No external dispatch.

## O. API inventory

| Method and path | Canonical operation | Policy and local behavior |
| --- | --- | --- |
| GET /api/v1/companies/{slug} | company | Public published Company or 404, no membership metadata |
| GET /api/v1/me/organizations | seats | Active Company participant, own active seats only. SeatPage with optional nextCursor |
| POST /api/v1/organizations/{org}/profile | editCompany | Owner, Company to Company, exact origin, CSRF, UUID key and If-Match |

All three have reachable 200 responses. No administrative substitute. Strong quoted tags, correlation UUIDs and application Problem errors. Spring handles transport CORS rejection separately. Invalid inputs 400, missing session 401, forbidden 403, changed intent 409, stale precondition 412, excess body 413. B02 retains nine successes and two credential refusals. B03 retains four successes and one partial report. B04 brings successes to 16/73, mapped to 19/73 and remaining unmapped to 54. Three probes remain separate.

## P. Mandatory engineering scenarios

Evidence is from IdentityIT.CompanyTenancy unless indicated. Bootstrap = bootstrapAndSlugContention, Profile = profilesPublicationAndTenantReceipts, Seats = membershipContinuityAndRevocation, State = lifecycleBlocksReplayAndPublication, Pages = scopedPagesAndRequestIsolation, Rollback = rollbackAndPrivileges, Races = twoConnectionSeatRacesAndRestriction and Restart = competingWritesAndRestart. Deferred cases are excluded from pass counts.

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

## Q. Automated test results

The unchanged B03 checkout passed 26 unit/component and architecture cases plus 70 native cases. Final clean build and native verification passed **107 distinct backend tests** with zero failures, errors or skips. Maven repeats the first 29 tests in verify. They are counted once.

| Group | Final passes |
| --- | ---: |
| Unit and component, including two SeatQueryTest checks | 19 |
| Architecture, including forged tenant construction rejection | 10 |
| AuditIT | 23 |
| NativeIT | 8 |
| IdentityIT, including eight CompanyTenancy HTTP and database tests | 29 |
| OperatorIT | 18 |
| Native subtotal | 78 |

Frontend Node passed 603/603 including all ten F14 groups, zero skips. Combined distinct automated tests 710. The 52 scenario rows are overlapping evidence, including 34 applicable local cases and 18 deferred invitation, departure and transfer cases. No browser rerun. Canonical validation covers 14 modules, 18 gates, 73 operations, 32 policies, 28 events and 72 transitions. Draft checks covered 53 tables, 81 foreign keys, 11 rejected invalid cases and 24 diagrams. Redocly minimal passed both OpenAPI documents.

Intermediate runs are retained. First, a missing closing quote in the V11 search expression stopped Flyway. Second, the migration count guard caught V12 outside the migration directory. Corrected its path and verified all four files inside the executable JAR. Third, one B01 malformed-principal assertion received 22P02 instead of 23514 and seven company cases failed at commit because the deferred owner trigger lacked read permission. Guarding the generated UUID cast restored the original B01 constraint. A fixed-path restricted owner trigger corrected the deferred privilege boundary without granting table access. Fourth, one CORS test tried to parse the framework's plain transport refusal as JSON. It now asserts 403 and absence of an allowed origin, alongside a positive credentialed preflight. Final runs passed unchanged production controls.

## R. Database security and privileges

Owner Flyway applied 12 then 0 on a fresh database. The staged path applied 3, 2, 3, 4 and 0 with rejection of incomplete V3, V5 and V8 startup. company-upgrade.sql ran in a rolled-back V8 rehearsal with valid and orphan tenant principals, unscoped receipts and all four actor kinds. Receipt and audit parents remain non-cascading. B01's test-only scoped actors now reference known synthetic organizations. No production history was rewritten.

PostgreSQL 17.10 checks confirmed owner identity, restricted PUBLIC privileges, no runtime direct reads or mutation on either new table and fixed search paths (pg_catalog, mergebase, pg_temp). Six explicitly granted functions cover the public projection and capability-controlled snapshots, pages, locked membership, owner profile and edit. Private checks reuse the B02 identity capability and current session. Runtime provisioning, direct maintenance, protected calls without authority and DML were refused with 42501. Disposable owner fixture helpers are excluded from the executable JAR. Shared B01 evidence remains visible to the trusted runtime. No claim of protection against a compromised application or migration owner.

## S. Transaction and recovery evidence

READ COMMITTED. Resolve account and session before organization and membership, then refresh current authority under locks. B01 commands use 2 s lock, 5 s statement and 10 s transaction limits. Company reads use a six-second transaction timeout. Owner maintenance needs caller-managed transaction limits. No external I/O under locks. No automatic retry of unknown outcomes. Resolve current state and retry the same intended command only where idempotency permits.

Two distinct PostgreSQL backend PIDs and a barrier established one enrollment, one role revision, one removal and zero owner removals in paired calls. Concurrent slug attempts produced one owner. Same-key HTTP writes produced one effect. Competing revisions yielded 200 and 412. Restriction and profile update serialize. A previously authorized operation may finish, but the next access and replay fail. Non-owner removal cannot race an authorized owner edit for the same seat because that seat cannot edit. Failure injection covered rows, membership assignment, audit, receipt and outbox stages. Restart reopened the context and pool and replayed a committed command without another effect. This models a lost response. Orderly PostgreSQL restart matched durable state. No abrupt termination, real network loss or same-state application process restart was tested.

## T. Threat-model findings

- Tenant substitution, forged role headers and stale selection are addressed by authoritative session resolution and tenant-qualified joins. The server rechecks current owner, grant and organization on replay.
- Unknown fields, duplicate JSON properties, unsafe websites and attempts to assign ownership or verification are rejected. Website values are references only.
- Cross-page substitution and drift fail closed. Page size is capped at 100. Oversized role inventories are omitted. Snapshot cost grows with authorized inventory and should be profiled on production-scale fixtures. The local database locale limits case-folding guarantees for international searches.
- Sensitive data remains behind the participant boundary. Public projection requires publication. B03 operators have no override. Role inventory is redacted. Security checks provide local regression evidence, not independent certification.

## U. Operational verification

Java 21.0.10, Maven 3.9.14 through the wrapper, Spring Boot 4.2.1, Security 7.2.1, JDBC 42.7.15, Flyway 12.11.0, Hibernate 7.4.18.Final, HikariCP 7.1.0, Jackson 3.1.9, JUnit 6.1.3, Mockito 5.24.0 and ArchUnit 1.5.1. Dependency convergence, clean compilation, executable packaging, local startup, probes and isolated shutdown passed. CI configuration expects 12 then 0 migrations. Hosted CI and container execution were not performed. No external invitation transport or real verification service ran.

## V. Resources

Before baseline, free memory and disk samples were 844079104 and 35560263680 bytes. After native tests during final checks they were 1035415552 and 33768382464 bytes. No peak figures measured. Sequential verification, Maven and forked test heap caps 384 MiB, migration JVM cap 256 MiB, two test connections. Clean package 24.278 s, native Maven lifecycle 45.369 s, frontend tests 10.772 s.

Six isolated B04 TEMP directories retained, 430003955 bytes total. No recorded port listening, PID file, bootstrap file or scanned server credential marker. Seven prior B03 clusters rechecked stopped. No persistent service intervention.

| Run | TEMP directory | Bytes | Port |
| --- | --- | ---: | ---: |
| b04basenative | mergebase-4a89b773-f8af-4704-9799-235df1f8f549 | 77449172 | 61217 |
| b04checknative | mergebase-de1e3dad-946b-444e-ae35-fa347b78f352 | 78455210 | 63038 |
| b04finalnative | mergebase-35c354ef-77df-4bbd-aa3f-6a908b966163 | 78320684 | 61366 |
| b04retrynative | mergebase-b3bc1b25-bed2-40f8-b076-360ba4d41aaa | 78624881 | 54118 |
| b04schemanative | mergebase-3884505d-371b-4de4-9623-35797457163b | 58569771 | 63621 |
| b04wirenative | mergebase-6d6b8864-7755-427f-8923-72c9615993a3 | 58584237 | 64013 |

## W. Documentation

This report records the approved decisions and local evidence. Updated the root overview, status and changelog plus [backend setup, provisioning, isolation and verification](../backend/README.md#b04-company-tenancy).

## X. Changed files

M denotes a tracked modification and A an untracked addition. No staged files, dependency or frontend edits. Test logs, clusters and build products excluded. File and log scans are heuristic.

```text
M .github/workflows/backend.yml
M CHANGELOG.md
M DEVELOPMENT_STATUS.md
M README.md
M backend/README.md
M backend/database/verify.sql
M backend/src/main/java/com/mergebase/audit/infrastructure/PostgresCommands.java
M backend/src/main/java/com/mergebase/foundation/Database.java
M backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
M backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
M backend/src/main/java/com/mergebase/foundation/Problems.java
M backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java
M backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
M backend/src/test/resources/fixture.sql
M scripts/verify-native.ps1
A backend/src/main/java/com/mergebase/organizations/api/CompanyController.java
A backend/src/main/java/com/mergebase/organizations/application/Companies.java
A backend/src/main/java/com/mergebase/organizations/application/TenantAccess.java
A backend/src/main/java/com/mergebase/organizations/domain/Company.java
A backend/src/main/java/com/mergebase/organizations/infrastructure/PostgresCompanies.java
A backend/src/main/java/com/mergebase/organizations/infrastructure/SeatQuery.java
A backend/src/main/resources/db/migration/V0009__organizations.sql
A backend/src/main/resources/db/migration/V0010__tenant_references.sql
A backend/src/main/resources/db/migration/V0011__company_access.sql
A backend/src/main/resources/db/migration/V0012__company_management.sql
A backend/src/test/java/com/mergebase/organizations/infrastructure/SeatQueryTest.java
A backend/src/test/resources/company-upgrade.sql
A docs/B04_IMPLEMENTATION_REPORT.md
```

## Y. Findings and risks

| Severity and residual gap | B04 local | B05 entry | External invitations | Production |
| --- | --- | --- | --- | --- |
| High deployment gap · real identity, infrastructure, host patching and security assessment | Local tests valid | No code blocker | Requires separate verification | Blocks |
| Scope · invitations, delivery, voluntary departure and transfer | Approved deferral | Independent | Blocks delivery | Features unavailable |
| Medium · unavailable owner recovery, operational approver controls, scale, distributed limits and retention | Documented | Plan for stale grants | Separate controls | Open |
| Medium · hosted CI, Docker, real HTTPS browser and abrupt interruption | Unexecuted external gates | Independent | Separate checks | Open |

No known unresolved critical or high local B04 defect. Live GitHub OAuth, real staff enrollment, phishing-resistant MFA ceremonies, persistent provisioning, PostgreSQL host patching, distributed rate limiting, retention automation and independent production assessment remain unverified or pending. Do not enable production or infer legal identity from local state.

## Z. B05 readiness

Local audit subsequently passed with documented limitations. Obtain authorization before B05 GitHub repository synchronization. Resolve current participant identity and membership, independently establish GitHub installation ownership and grants, map immutable upstream repository IDs, and recheck suspension and transfers. Scope synchronization, idempotency and audit to the organization. Protect credentials, authenticate webhook receipts, deduplicate deliveries and test stale authority and recovery. No B05 implementation.
