# B05 · Final engineering audit

## A. Executive summary and final disposition

**PASSED WITH DOCUMENTED LIMITATIONS** for controlled local engineering. The audit tightened installation replay, repository isolation, provider validation, concurrency limits and encrypted receipt handling. No known unresolved high or critical local finding. The earlier B03 login denial remains unexplained and bounded as described in V. No live provider, hosted, container or production assurance.

## B. Repository integrity

Started on feature/b05-github-repository-synchronization at 1c61644443e1c98f632d8ba8105b12967766b002 with upstream 0/0, empty index, 16 modified and nine new paths. All F00–F17 and B00–B04 ancestors verified including ba2e89e, ac9c63a, db83438, a504acd, 4333df7 and 1405dc3. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No frontend, dependency, finalized migration or canonical contract edits.

## C. Approved architecture reconciliation

Reviewed the [three decisions](GITHUB_INTEGRATION_ARCHITECTURE.md), B00–B04 audit controls, repository ownership, F17 draft, event vocabulary, API and policies. (1) Internal state issuance, current Company owner, independent GitHub admin and quarantine. (2) Selected public repositories only, read-only metadata and issues. (3) Minimal encrypted routing and durable replay evidence. All three retained.

| Route under /api/v1 | Policy and wire contract | Evidence |
| --- | --- | --- |
| GET /repositories | public, RepoPage, 200 | Eligibility projection and signed paging |
| POST /repositories/installations | repoAdmin, Install to Receipt, 200 | Participant session, exact Origin, CSRF, UUID key, state and provider checks |
| POST /hooks/github | github, raw JSON to Receipt, 202 | HMAC, delivery UUID, durable insert |

22/73 mapped, 19 with success paths, two B02 policy refusals, one partial B03 report and 51 unmapped. Governance GET /me/repositories remains deferred. The separate operational OpenAPI continues to cover three health probes. Correlation, ETag and no-store on success. Framework transport errors remain distinct from application Problem responses.

## D. GA01–GA72 audit module matrix

All rows assessed. Evidence is local within the limits in V and Y. Numbered AS references point to section U.

| ID | Module | Disposition and evidence |
| --- | --- | --- |
| GA01 | Repository integrity | Git baseline and ancestry in B |
| GA02 | Architecture approval compliance | Three decisions checked against SQL and routes in C |
| GA03 | Scope integrity | No new dependency, frontend or governance path |
| GA04 | Canonical database inventory | V13 inventory in E |
| GA05 | Migration integrity | Fresh, B04 staged and repeat with validation |
| GA06 | Database constraints | Stable provider keys, unique grants and parent FKs in E |
| GA07 | Database privileges | Restricted role denials and verify.sql in F |
| GA08 | Modular architecture enforcement | ArchitectureTest negative caller checks |
| GA09 | GitHub App configuration | NativeIT disabled and invalid key cases |
| GA10 | Private-key handling | Synthetic credentials, redaction and captured output |
| GA11 | GitHub App JWT correctness | Independent signature and fixed-clock claims in G |
| GA12 | Installation state entropy | Two random UUIDs and SHA-256 lookup |
| GA13 | Installation state lifetime | SetupBinding expiry during fetch, contention on consumption |
| GA14 | Installation state binding | AS01–06 and immutable tenant association |
| GA15 | Independent GitHub administrative proof | GitHub permission and user subject checks in H |
| GA16 | Installation ownership | App and account comparisons in provider tests |
| GA17 | Tenant binding | Concurrent claims in AS08 |
| GA18 | Installation token security | Selected installation and read-only permission validation |
| GA19 | Installation token lifecycle | Single flight, mid-scan rejection and renewal |
| GA20 | Installation registration replay | Former predicate and live receipt denial in J |
| GA21 | Provider transport security | Fixed HTTPS origin and no redirects |
| GA22 | Redirect and SSRF protection | Foreign continuation, encoded path and redirect probes |
| GA23 | Provider response bounds | 2 MiB and strict parsing tests |
| GA24 | Provider identity validation | ProviderScope contradictions and issue path rejection |
| GA25 | Provider identifier precision | Large wire ID and overflow tests |
| GA26 | Provider timeouts | Synthetic timeout, no-transaction assertion |
| GA27 | Rate-limit classification | Primary and secondary cool-down in L |
| GA28 | Retry safety | Bounded reads and no blind mint retries |
| GA29 | Pagination integrity | Duplicate and hostile links in L |
| GA30 | Partial snapshot handling | AS16 failed second page rejected |
| GA31 | Snapshot freshness | AS18 installation compare-and-set |
| GA32 | Synchronization resource bounds | Two scan permits, page, issue and time caps |
| GA33 | Stable repository identity | Rename keeps unique GitHub ID |
| GA34 | Issue identity and repository association | Issue ID and per-repository number constraints |
| GA35 | Public repository disclosure | Projection requires current owner, tenant and fresh grant |
| GA36 | Visibility transition | Final lookup and private transition tests |
| GA37 | Repository transfer quarantine | Transfer invalidates grant in AS22 |
| GA38 | Transfer recovery | Fresh challenge and admin evidence for recovery |
| GA39 | Archive and deletion handling | Archive and ambiguous absence preserve history |
| GA40 | Installation revocation | Installation and individual repository loss in N |
| GA41 | Current tenant authorization | Current seat checked twice in O |
| GA42 | Authorization race conditions | Expiry and restriction races in O |
| GA43 | Exact raw-body webhook verification | Exact bytes, changed whitespace rejected |
| GA44 | Signature parsing | Strict header syntax, duplicates denied |
| GA45 | Webhook ingress isolation | Single hook CSRF exception and ordinary POST regression |
| GA46 | Webhook request bounds | Bounded reads before parsing |
| GA47 | Webhook event validation | Event/action allowlist and authoritative refetch |
| GA48 | Webhook identity consistency | S49 original binding test and wrong-owner probe |
| GA49 | Durable delivery uniqueness | Concurrent delivery unique key |
| GA50 | Conflicting delivery quarantine | Original digest retained on conflict |
| GA51 | Replay with altered delivery identifiers | AS31 changed ID reconciles current state |
| GA52 | AES-GCM encryption correctness | AES-256, exact envelope and tag checks |
| GA53 | Nonce safety | DB sequence and concurrent allocation |
| GA54 | Encryption context integrity | Event, delivery, digest, version and provider context |
| GA55 | Encryption key lifecycle | Rotation and missing-key tests |
| GA56 | Payload retention and replay evidence | Terminal evidence read after context restart |
| GA57 | Durable acknowledgment | Fault injection before 202 |
| GA58 | Out-of-order event processing | Reordered refresh version fence |
| GA59 | Registration concurrency | Competing HTTP requests and SQL claims |
| GA60 | Synchronization concurrency | Blocked older fetch against newer loss |
| GA61 | Transaction boundaries | No provider work in transaction |
| GA62 | Idempotency scope and fingerprints | Fingerprint conflict, tenant receipt and replay checks |
| GA63 | Audit and outbox integrity | Typed actor and event references in T |
| GA64 | Failure recovery | Rollback and restart snapshots |
| GA65 | B03 intermittent operator authentication investigation | Repeated fixture investigation in V |
| GA66 | Complete B00–B04 regression | Full backend regression W |
| GA67 | Frontend and F14 regression | Frontend counts W |
| GA68 | API and contract reconciliation | Three mappings compared with canonical schemas C |
| GA69 | Build and dependency qualification | Convergence, clean package and JAR inspection W |
| GA70 | Hosted CI and operational qualification | Workflow review and hosted limits W |
| GA71 | Resource and database safety | Retained database inventory X |
| GA72 | Documentation and final acceptance | Release gate and handoff Z |

## E. Database schema and migration integrity

18/53 canonical tables. V0013 adds installation, repository, repository_grant and issue and extends webhook_receipt. Audited edits are confined to unfinalized V13. V1–12 match Git. Flyway validation after migrations, fresh 13 + 0 and upgrade 3 + 2 + 3 + 4 + 1 + 0 with staged B04 baseline. Positive bigint IDs and revisions, unique installation/repository/issue provider keys, repository/number and user/repository/capability uniqueness. Non-cascading parents. No physical delete on absence. Lifecycle driven by restricted procedures, with allowed labels constrained by SQL.

## F. Database privileges and modular architecture

verify.sql checks owner, non-public grants, nine pinned pg_catalog, mergebase, pg_temp definer paths, restricted nonce sequence and historical grants. Native role probes reject SELECT, INSERT, UPDATE and DELETE on all five tables and reject challenge issuance and invalid capabilities. ArchitectureTest protects controller, infrastructure, HTTP and cross-module boundaries including an unauthorized repository caller. Trusted application and database owner, shared schema, no RLS or physical isolation claim.

## G. GitHub App authentication and key protection

Disabled by default. Synthetic keys, PKCS8 RSA loading, minimum 2048-bit modulus and generic configuration errors. Independent JCA verification of RS256, numeric App issuer and controlled clock with iat minus 60 s, exp plus 480 s per [JWT documentation](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-json-web-token-jwt-for-a-github-app). Scans and sentinel assertions cover API, audit, receipts, outbox and captured logs. No production secret custody test.

## H. Installation state and independent administrator proof

Two random UUIDs yield approximately 244 random bits. Only SHA-256 lookup material is stored. Five-minute pending validity. Session, participant, organization, expected numeric owner and installation bound by the owner-issued row. No client tenant parameter. State consumption, session and expiry checks run under locks, including a final check after writes. Resolve B02 GitHub numeric subject to a current login. Check the independent [collaborator permission endpoint](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user) for admin and matching user ID. GitHub documents installation token support with metadata read. Also require selected installation, matching App, owner and repository and final reread. Live compatibility remains open.

## I. Tenant binding and installation token lifecycle

No reassignment on conflict. A suspended binding can be challenged only by the same authorized tenant and owner for the original provider owner. Read-only permissions validated on both installation and minted credentials. In-process token cache capped at 64, synchronized renewal with 60-second margin. Failed scans evict. Mid-request credential rejection aborts the snapshot. No automatic retry of uncertain mint. Cache and provider rate limits are process-local.

## J. Registration replay security

Recreated the superseded eligibility predicate in a disposable test-only SQL function. After transfer it still matched an unexpired suspended record and stored command. The actual endpoint returned 403 against the identical key and state. The former unsafe production code was never re-enabled. Current plan requires unexpired pending state or active authority for receipt recovery. A consumed challenge cannot authorize another key. Reauthorize even for matching replay. A changed active inventory invalidates affected grants before denial. Session loss, role loss, restriction, transfer and missing installation all deny recovery. B04 disallows removing or transferring the sole owner.

## K. Provider communication and transport security

Fixed api.github.com HTTPS origin with JDK trust and redirects disabled. Construct numeric and allowlisted name paths locally. Bound connect to 3 s, response and body reads to 8 s each. Strict JSON content type, 2 MiB cap, duplicate field and trailing-token rejection. Two concurrent scans per application, 75 s scan budget checked between requests and before return. A single in-progress call may run past the budget. Synthetic timeout and redirect tests exercise adapter behavior without network calls.

## L. Rate limiting, retries and pagination

429 and rate-indicated 403 set cool-down using delta seconds and reset epoch, 60 s minimum and one-day cap. Three total attempts for GET 5xx with exponential jitter. No blind POST replay. Link checks enforce trusted host, current path and increasing next page. Actual destinations reconstructed locally. Ten pages of 100 per collection, 5,000 issues overall. Distinct inventory must match count. Failed scans do not publish a partial result. Strict compatibility and scale limits apply.

## M. Repository and issue synchronization

Compare numeric GitHub IDs exactly, reject floating point, overflow and noncanonical decimal input. Public IDs serialize as strings. Mutable labels preserve identity. Exclude PRs, validate repository_url, issue ID, number, status, title and timestamp. SQL fences issue association and older updates. Conflicting equal-time content aborts reconciliation. Complete bounded snapshots only. No incremental overlap, ETag optimization or durable per-page resume.

## N. Repository lifecycle and transfer quarantine

Pending to verified under current authority. Transfer, visibility or administrator loss excludes affected entries and suspends grants without changing the historical owner. Other independently verified repositories survive per-item authority loss. Installation-level rejection can conservatively suspend the entire scope. Ambiguous absence never deletes. New authoritative approval through pending is required for restoration. Public listing requires verified and eligible scope, no opt-out and proof younger than 15 minutes. Unobserved upstream changes can lag.

## O. Tenant authorization and concurrency

B02 participant plus locked B04 owner before and after provider work. SQL rechecks the grant and tenant. Account, Company role and organization restriction triggers invalidate pending and active installations. B04 forbids owner removal. Race tests use genuine role loss and organization restriction. Independent transactions contend on a unique installation ID. The delayed worker loses its version fence after a newer transfer. Network fixture asserts no active application transaction.

## P. Webhook signature and ingress security

Exact hook path CSRF exception. No participant authority accepted through the hook. Limit to 256 KiB plus one sentinel byte. Verify [HMAC-SHA256](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) on unchanged bytes before JSON. Compare validated digest bytes with MessageDigest.isEqual across configured secrets. Reject duplicate headers and unsupported actions. Require installation and owner and applicable repository binding. Events are hints. A transfer notification with a changed owner can be rejected at ingress. Periodic independent reconciliation remains necessary.

## Q. Delivery deduplication and conflicting replay

Unique provider and UUID. Identical deliveries return the same receipt. Mismatched event or digest flags conflict and returns 409 without replacing the accepted envelope. Original accepted work may still reconcile. A new UUID with the same signed bytes can create another hint. Canonical refresh may emit newer audit/version evidence but cannot duplicate domain identities or restore suspended authority. No cryptographic freshness guarantee for unsigned headers.

## R. AES-GCM encryption and key lifecycle

Independent canonical 32-byte HMAC and encryption keys, explicit version ring, highest version encrypts. Twelve-byte nonce combines key version and noncycling PostgreSQL sequence. Context binds provider namespace, delivery UUID, digest, key version and event. Only two numeric route IDs encrypted with 128-bit tag. Reject envelopes other than 44 bytes. Concurrent allocations, application restart, sequence persistence, old-key decryption, wrong context and missing versions covered. Use unique per-database keys and rotate before restored or cloned databases write. Never rewind the sequence.

## S. Payload retention and durable acknowledgment

Raw bytes transient. No raw provider body in receipts. Durable insert precedes acknowledgment. Two-minute fenced lease, bounded retry schedule and terminal ciphertext clearing. Digest, original delivery and event persist. No retention automation. Pending receipt survives application restart. Exhaustion and privileged repair remain operational responsibilities.

## T. Transactions, idempotency, audit and outbox

B01 command scope binds authenticated USER, organization, installation, UUID key and fingerprint of installation and hashed challenge. Changed intent conflicts. Owner provisioning evidence uses SYSTEM. Worker transaction couples local snapshot, audit, outbox and fenced completion. Definer event reference checks preserve aggregate revisions. Faults injected into command, audit, event and delivery persistence. Orderly PostgreSQL restart compares identity, operator, company, repository, grant, issue, installation, nonce sequence, webhook receipt, command, audit, outbox and consumer state. No abrupt termination claim.

## U. Original and additional scenario matrices

All 60 original and 40 additional local checks passed. Zero deferred, zero failed. Each row gives the threat, the expected control and observed result. Local fixtures only. Findings and residual limits in Y apply to the corresponding rows. No remediation was required for rows without a related finding. These scenarios share tests and are excluded from automated totals.

IdentityIT.CompanyTenancy references: Registration = installationAuthorityAndRollback, Delivery = durableDeliveryAndReconciliation, Contention = registrationContentionAndAuthorityLoss, Collision = crossTenantCollisionAndConflictingIntent, Fetch = authorityChangesDuringFetch, Stale = staleSynchronizationCannotReviveGrant, Setup = setupBindingAndExpiry, Claims = competingTenantClaims. In GitHubAppTest, Admin = independentlyChecksAdministrationAndIdentity, Transport = providerScopeAndTransport, Partial = partialInventoryAndRateLimits, Pagination = hostilePaginationAndDuplicateItems, Vault = exactBytesAndConfidentialRouting, Token = expiredTokenDuringInventory. OperatorTiming is OperatorIT.operatorTimingAndIsolation. B04 ownership loss is tested through Company authorization withdrawal. Supported owner seat deletion does not exist.

### Original scenarios

| ID | Requirement | Passing evidence |
| --- | --- | --- |
| S01 | Successful registration using verified stable repository identity. | Registration verifies exact provider ID in public list |
| S02 | Reject forged repository ownership claims. | Provider denies non-admin despite valid installation token |
| S03 | Reject repository and installation identity mismatch. | Identity tests reject installation and owner substitutions |
| S04 | Reject authorization based solely on a repository URL. | Registration rejects URL in installationId |
| S05 | Preserve exact large provider identifier values. | Exact long beyond JavaScript safe range round-trips as string |
| S06 | Prevent duplicate repository registration. | Contention admits one winner and rejects second command |
| S07 | Preserve stable identity after repository rename. | Delivery reconciles renamed public projection |
| S08 | Reject ambiguous or malformed provider identifiers. | Identifier tests reject overflow, fractions, negatives, zero and padding |
| S09 | Preserve historical repository references after metadata changes. | Delivery preserves same repository and issue references after rename |
| S10 | Prevent unauthorized cross-tenant repository association. | Collision rejects other tenant reissuing challenge |
| S11 | Generate a valid synthetic GitHub App JWT. | Independent JCA signature verification |
| S12 | Reject invalid signing-key configuration. | Invalid PKCS8 rejected without underlying error disclosure |
| S13 | Verify bounded JWT lifetime and clock-skew behavior. | Fixed clock checks issuer, 60 s skew and 480 s expiry |
| S14 | Acquire an installation token using controlled provider responses. | Fixture checks installation bearer on subsequent requests |
| S15 | Reject an installation belonging to an unrelated provider account. | Wrong owner rejected by provider adapter |
| S16 | Reject installation access without target repository authority. | Missing repository or insufficient authority fails closed |
| S17 | Verify installation token expiration and renewal. | Clock advance rejects expired replacement and permits fresh acquisition |
| S18 | Verify concurrent token acquisition behavior. | Two concurrent token calls mint once |
| S19 | Prevent credential disclosure in logs, responses and audit metadata. | Captured output, receipt response and evidence sentinel checks |
| S20 | Verify disabled and incomplete integration configuration behavior. | Native disabled endpoint plus invalid key and reused key tests |
| S21 | Successful bounded provider request. | Controlled request and transaction absence assertion |
| S22 | Provider connection or response timeout. | Synthetic HttpTimeoutException sanitized |
| S23 | Malformed provider response. | Duplicate keys, invalid JSON and incomplete response refused |
| S24 | Contradictory repository or owner identity response. | Mismatched repository owner rejected |
| S25 | Primary rate-limit handling. | 429 cool-down |
| S26 | Secondary rate-limit handling. | 403 with Retry-After classified as rate limit |
| S27 | Bounded transient failure retries. | Three GET calls on repeated 500 |
| S28 | Permanent authorization failure without indefinite retry. | 401 terminates after one attempt |
| S29 | Safe provider pagination with duplicate identifiers. | Duplicate stable IDs across pages collapse |
| S30 | Reject untrusted pagination destinations and unbounded pagination. | Foreign continuation and endless pages refused |
| S31 | Repository metadata synchronization. | Registration and Delivery check mirrored projections |
| S32 | Repository visibility change and protected disclosure enforcement. | Private fixture removes listing |
| S33 | Repository transfer without automatic tenant authority transfer. | Transfer denies replay and hides prior projection |
| S34 | Repository archive handling. | Archive filtered from snapshot |
| S35 | Ambiguous repository deletion or authorization-loss response. | 404 suppresses access without deleting records |
| S36 | Installation revocation and affected access invalidation. | Stale test suspends on missing installation |
| S37 | Current authorized organization membership. | Registration with locked current Company owner |
| S38 | Reject unrelated organization access. | Different account cannot consume setup state |
| S39 | Reject access after membership revocation or role loss. | Contention removes Company role and blocks subsequent access |
| S40 | Reject ordinary repository access through a restricted organization. | Collision restricts organization and rejects replay |
| S41 | Valid webhook signature over exact raw request bytes. | Valid signed HTTP delivery accepted |
| S42 | Invalid or missing webhook signature. | Null or invalid signature rejected |
| S43 | Modified payload with an otherwise valid signature value. | Appended byte invalidates signature |
| S44 | Malformed or oversized webhook payload. | Malformed JSON and size boundary rejected |
| S45 | Unsupported webhook event handling. | Unsupported event refused |
| S46 | Concurrent duplicate webhook delivery. | Concurrent duplicates receive identical receipt |
| S47 | Reused delivery identifier with inconsistent payload. | Changed signed payload conflicts and preserves original digest |
| S48 | Out-of-order lifecycle events. | Stale response cannot overwrite newer suspension |
| S49 | Webhook repository and installation identity mismatch. | Unrelated installation and repository pair refused |
| S50 | Webhook persistence failure and safe acknowledgment behavior. | Injected receipt failure returns 503 without durable acceptance |
| S51 | Concurrent registration of the same repository. | Concurrent HTTP commands, single registration winner |
| S52 | Concurrent synchronization with stale provider results. | Stale worker fenced by installation revision |
| S53 | Membership revocation racing with repository persistence. | Fetch race removes Company role before write. Single owner seat removal is prohibited by B04 |
| S54 | Organization restriction racing with synchronization. | Fetch race restricts organization before persistence |
| S55 | Identical idempotent command replay. | Same key returns original receipt |
| S56 | Conflicting command fingerprint. | Fresh challenge with previous key returns conflict |
| S57 | Replay after authorization loss. | Suspension and tenant restriction deny old receipt |
| S58 | Required audit or outbox persistence failure and atomic rollback. | Injected audit, receipt and outbox faults rollback |
| S59 | Lost-response recovery and durable command state. | Application restart recovers receipt for original command |
| S60 | Application and isolated PostgreSQL restart durability. | Durability snapshot includes all four tables and webhook receipt |

### Additional adversarial scenarios

| ID | Failure condition | Passing method and observation |
| --- | --- | --- |
| AS01 | Valid installation state presented by a different participant. | Registration, other participant denied 403 without consuming challenge |
| AS02 | Valid state presented through a different session. | Setup, fresh login same subject has different session and receives 403 |
| AS03 | Valid state presented for a different MergeBase organization. | Claims, requesting challenge for other tenant refused. Body cannot substitute an organization |
| AS04 | Valid state presented for a different expected GitHub owner. | Admin, owner mismatches refused 403 against expected numeric ID |
| AS05 | Concurrent consumption of the same installation state. | Contention, two requests returned one 200 and one 409 |
| AS06 | State expiration during provider communication or database lock waits. | Setup, forced expiry in provider callback and later reuse both returned 403 |
| AS07 | Installation access without independent administrator proof. | Admin, installation token plus read permission failed admin requirement |
| AS08 | Concurrent installation claims by unrelated organizations. | Claims, simultaneous owner SQL calls yielded exactly one durable binding |
| AS09 | Registration receipt replay after installation suspension or revocation. | Registration, former guard matched suspended record. Production replay denied 403 |
| AS10 | Registration replay after participant session or organization ownership loss. | Setup and Contention, expired session and removed Company grant denied. Sole owner removal prohibited |
| AS11 | Malicious provider redirect attempting credential forwarding. | Transport, hostile redirect returned failure after one call |
| AS12 | Untrusted pagination destination. | Pagination, foreign link and repeated next beyond cap rejected |
| AS13 | Oversized or malformed provider response. | Transport and identifier tests, over 2 MiB, duplicates, malformed and fractional values fail |
| AS14 | Contradictory provider owner and installation identity. | Admin and Transport, incorrect owner and installation rejected |
| AS15 | Large identifier overflow or lossy serialization. | Identifier and Registration, exact 9007199254740993 wire value and overflow rejection |
| AS16 | Incomplete snapshot followed by temporary provider failure. | Partial, second page 503 exhausted three bounded attempts without publishing any result |
| AS17 | Rate-limit response incorrectly interpreted as authorization loss. | Partial, rate-limited page and immediate retry both return 429, no removal |
| AS18 | Delayed snapshot arriving after a newer authoritative snapshot. | Stale, intercepted older worker failed compare-and-set after newer outcome |
| AS19 | Repository issue associated with the wrong repository. | Transport, wrong repository_url refused 502 |
| AS20 | Expired installation token during synchronization. | Token, expired credential during issue request aborted scan. Next scan minted a replacement |
| AS21 | Public repository becomes private while synchronization is in progress. | Transport, final lookup private overrides preliminary public data |
| AS22 | Repository transfer racing with an existing synchronization. | Stale, transfer commits while earlier valid response waits. Older transaction rejected |
| AS23 | Stale event attempts to restore a quarantined repository. | Stale and Registration, no visibility or replay even after fixture returns to normal |
| AS24 | Unauthorized organization attempts to claim a transferred repository. | Registration and Collision, another organization cannot obtain a challenge after transfer or quarantine |
| AS25 | Organization restriction racing with repository persistence. | Fetch, restriction committed before registration write prevents persistence |
| AS26 | Membership revocation during external provider communication. | Fetch, loss of eligible Company role while waiting blocks access. B04 protects the owner seat |
| AS27 | Public list attempts to disclose quarantined or inaccessible metadata. | Delivery, Registration and Collision, public list excludes inaccessible rows |
| AS28 | Ambiguous provider 404 without destructive historical deletion. | Collision, 404 quarantines, retained tenant prevents reassignment and allows original owner reauthorization |
| AS29 | Modified raw payload with the original signature. | Vault and Delivery, whitespace change invalidates signature |
| AS30 | Duplicate or malformed signature headers. | Vault and Delivery, missing, altered and duplicate signatures denied |
| AS31 | Identical signed payload replayed with a different delivery identifier. | Delivery, same signed body under a second UUID rechecks provider. Public projection unchanged |
| AS32 | Conflicting payload using an existing delivery identifier. | Delivery, signed altered content returns 409. Prior digest and ciphertext length preserved |
| AS33 | Concurrent duplicate webhook deliveries. | Delivery, racing requests return identical receipt UUIDs |
| AS34 | Ciphertext substitution across webhook receipt contexts. | Vault, delivery UUID, event or body digest changes fail authentication |
| AS35 | Missing or incorrect encryption key version. | Vault, absent and incorrect key versions fail closed |
| AS36 | Key rotation with pending encrypted routing information. | Vault reopens pending v1 route with v2 current. Delivery restarts before processing |
| AS37 | Terminal ciphertext clearing while preserving replay evidence. | Delivery, terminal length zero with matching replay evidence after restart |
| AS38 | Persistence failure before webhook acknowledgment. | Delivery, injected INSERT failure gives 503 and no receipt. Retry succeeds |
| AS39 | Targeted repeated B03 operator authentication verification, including timing and fixture isolation. | OperatorTiming, isolated signed logins, rejection of spent challenges and rollback sequences in V |
| AS40 | Application and PostgreSQL restart preserving repository, installation, grant, issue, receipt, audit and outbox state. | Restart, application replay and complete PostgreSQL durable snapshot comparison in T |

## V. Separate B03 intermittent authentication investigation

**Unresolved intermittent denial, bounded for local acceptance.** The retained b05checknative log records a single expected-200 actual-401 during GatewayFixture.login in OperatorIT.privilegeBoundariesAndRollback. It occurred after owner transaction fault injection and before rotation checks. No specific rejection branch was recorded. No attribution to clock drift, host load or a fixture defect is justified.

- Inspected synthetic RS256 issuer, enrollment and binding, active and replacement public pins, challenge reservation, exchange, predecessor, session rotation and transaction cleanup. MFA auth_time and iat use the same Instant, with NumericDate seconds and 50-second synthetic expiry. Staff iat is backdated one second. PostgreSQL compares verified time to challenge creation truncated to seconds and the live database clock. JVM and database precision boundaries remain a plausible source of safe denial. No clock or lifetime was relaxed.
- Two sequential fresh-cluster runs. Each test created two fresh application contexts on dynamic ports with isolated budgets. In each context it ran the exact historical rollback sequence twice, then ten independent logins, one crossing a second boundary deliberately. Asserted single issuance, live session and rejection of spent proofs. Fresh accounts and challenge IDs, test faults removed in finally, no parallel test runner. Original suite still runs separately.
- **0 unexpected rejections in 40 timed logins and eight additional reproductions of the complete rollback sequence**. Samples took 4.903 s and 4.132 s. Both full OperatorIT runs passed. No arbitrary retry. These observations constrain local impact to an intermittent valid synthetic login denial. No evidence of unauthorized success, lost grant checks or acceptance of replay. Negative authentication, wrong key, rotation and rollback checks remain mandatory. Reopen immediately on recurrence, capture sanitized rejection stage and JVM/database clock offsets. Production staff authentication remains disabled.

## W. Final automated regression and build results

32 unit/component + 12 architecture + 93 native = **137 backend**. Native groups AuditIT 23, NativeIT 8, IdentityIT 43, OperatorIT 19. Maven verify repeats 44 fast cases, counted once. Frontend 603 including F14 A–J. **740 combined**, no failures, errors or skips. Test loops and scenario rows do not add test counts. No browser or live provider run.

Clean Maven wrapper package, convergence, executable JAR inspection and native verify passed. V0013 present, fixture and test classes absent. No dependency additions. F17 validation covers 14 modules, 18 gates, 73 operations, 32 policies, 28 events, 72 transitions, 53 draft tables, 81 foreign keys, 11 rejected invalid cases and 24 diagrams. Redocly minimal passed canonical and operational APIs. Inspected GitHub Actions including read-only job and migration count. No local recurrence of historical wrapper download failure. No speculative workflow repair. No flagged marker in candidate files, sampled server and build logs or test XML. Pattern scans have limited coverage.

## X. Resource measurements and changed-file inventory

Host free RAM 758505472 bytes initially and 1036460032 at post-test sample. Free disk 37571145728 and 31228596224 bytes. Machine-wide changes cannot be attributed to these jobs alone. No peak claim. Sequential heavy verification. Test forks 384 MiB, migration JVM 256 MiB, two active processors, test and migration pools two, application default three, DB connection ceiling 20. Concurrency probes use two callers. Final package 22.828 s, Maven verify approximately 72 s inside 107.570 s native launcher including migrations and restart. First audit launcher 97.809 s. Frontend 6.864 s.

Seven retained TEMP clusters including two new audit runs, 557185341 bytes total. All stopped, no postmaster PID, occupied verification port or bootstrap credential file at inspection. No cleanup performed.

| Run | Directory | Bytes | Port |
| --- | --- | ---: | ---: |
| b05audit1native | mergebase-d9a3614f-5f40-4614-b575-c9af63b3ea69 | 79798347 | 63616 |
| b05audit2native | mergebase-64629b05-aed3-4458-93e9-d9f11fa868f5 | 79856460 | 57821 |
| b05checknative | mergebase-71048c5e-20a1-4f52-a5fa-4653840fba0d | 79732799 | 60721 |
| b05finalnative | mergebase-239efd6d-86ef-47b5-a9bb-7cb10353e17d | 79479765 | 61809 |
| b05racenative | mergebase-51d6f20a-7d23-49d3-ada1-0ad5d32c6c22 | 79479916 | 49703 |
| b05schemanative | mergebase-d94c4375-31ec-4add-b397-227882fc335e | 79130263 | 59398 |
| b05wirenative | mergebase-31aeb70c-52d0-48c4-8537-c81a5479f9d6 | 79707791 | 56773 |

17 modified and ten new paths, 27 total. The two additions to the starting change set are the operator investigation and this report. No frontend modifications.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/foundation/NativeIT.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/java/com/mergebase/verification/OperatorIT.java
backend/src/test/resources/fixture.sql
docs/GITHUB_INTEGRATION_ARCHITECTURE.md
scripts/verify-native.ps1
backend/src/main/java/com/mergebase/repositories/api/RepositoryController.java
backend/src/main/java/com/mergebase/repositories/application/Repositories.java
backend/src/main/java/com/mergebase/repositories/infrastructure/DeliveryVault.java
backend/src/main/java/com/mergebase/repositories/infrastructure/GitHubApp.java
backend/src/main/java/com/mergebase/repositories/infrastructure/Mirror.java
backend/src/main/resources/db/migration/V0013__repository_mirror.sql
backend/src/test/java/com/mergebase/repositories/infrastructure/AppFixture.java
backend/src/test/java/com/mergebase/repositories/infrastructure/GitHubAppTest.java
docs/B05_IMPLEMENTATION_REPORT.md
docs/B05_FINAL_AUDIT.md
```

## Y. Security findings, remediation and remaining limitations

| Severity and disposition | Cause and impact | Reproduction, remedy and alternative | Residual |
| --- | --- | --- | --- |
| High, previously fixed and reverified | Unexpired state formerly admitted a suspended receipt | J and AS09 reproduce the unsafe predicate and verify live rejection. Keep authorized replay instead of disabling all recovery. | Local controlled proof only |
| High, resolved | Replay accepted surviving entries without checking the whole previously active set. A single lost admin could also suppress unrelated entries. | Compare bound IDs, reconcile omissions and deny changed scope. Exclude individual authority losses instead of moving tenant ownership. AS07, AS09, AS21–24 and transferDoesNotSuppressIndependentRepository. | Ambiguous installation failures can still hide all results |
| Medium, resolved | Setup checked expiry before potentially blocking writes | Recheck expiry and session after effects within transaction. AS06. Avoid extending lifetime. | Time checked at final guard |
| Medium, resolved | Webhook envelope omitted event from AAD and ignored trailing bytes | Bind event and require exact length. AS34–36. No legacy fallback for unfinalized local data. | Key rotation and restore require operational discipline |
| Medium, resolved | Unsigned event type and unrestricted action could schedule irrelevant work. Payload owner ignored. | Restrict action, validate owner and routing. AS29–33, original S49. Independent fetch remains mandatory. | Different delivery UUID can trigger another refresh |
| Medium, resolved | Broad continuation prefix, unbounded simultaneous scans and mid-scan 401 treated as revocation | Validate next page, cap scans and abort invalid credential without changing grant. AS11–20. No automatic token retry in failing scan. | Provider compatibility and distributed throttling open |
| Low, unresolved | Historical synthetic operator denial | V records controlled reproductions. Kept strict security and no test retry. | Investigate further before production |

Production limitations include actual GitHub App registration, installation authorization, live tokens, administrator evidence, webhook delivery, OAuth and real HTTPS browser verification. Staff gateway enrollment, actual phishing-resistant ceremonies, hosted CI, Docker, persistent provisioning, PostgreSQL host patching, distributed limits, automated retention, production key custody, expanded telemetry, abrupt process failure and independent production security assessment remain open. No live compatibility or production readiness claim.

## Z. Final acceptance, Git verification and B06 prerequisites

Local engineering passes with the limitations above. Git receipt in the accompanying handoff records the single commit, audited tree comparison, statistics, ancestry, index, working tree and tracking checks. No push, merge or branch change.

B06 requires new authorization. Reuse stable repository and issue identity with current authorization and tenant restrictions, preserve historical references and respect learning and practice rules. Never turn practice into verified contribution evidence, reputation or financial effects. No B06 work.
