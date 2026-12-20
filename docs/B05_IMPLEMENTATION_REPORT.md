# B05 · GitHub repository synchronization

## A. Executive summary

Historical implementation baseline. The [final audit](B05_FINAL_AUDIT.md) supersedes the counts and remediation status below. Controlled provider verification only. Selected public repositories and issue metadata, authoritative installation checks and durable delivery processing. No real credentials, live App, repository mutations, production enablement, governance, private repository access or frontend changes.

## B. Repository integrity

feature/b05-github-repository-synchronization at 1c61644443e1c98f632d8ba8105b12967766b002 matched develop and cached origin/develop, upstream 0/0, clean working tree and index. Identical tree to 1405dc3. F00–F17 and B00–B04 ancestors verified. backup/f15-recovery preserved at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No commits or remote or branch operations.

## C. Architecture reconciliation and approved decisions

Reconciled domain ownership, roadmap, draft SQL, repository lifecycle, policy and event contracts, GitHub design, B01 reserved receipt, B02 subject and B04 seat controls. See [architecture record](GITHUB_INTEGRATION_ARCHITECTURE.md).

Product-owner approval, 2026-12-20. The canonical F17 documents remain the design baseline. These decisions narrow B05 to a controlled, read-only mirror.

1. **Tenant binding.** Install has no tenant parameter or setup issuer. Use owner-only internal challenge issuance for a known installation and expected GitHub owner. Require the current Company owner, same participant and session, and a separate repository administration check against the B02 GitHub subject. Store hashed single-use state, expiry and tenant references on installation. Reject reassignment. Quarantine transfers and require fresh review. A future authenticated setup API would need its own contract, abuse controls and review.
2. **Public scope.** Implement repositories, installation and githubEvent. Governance depends on B07–B11 records. Leave it unmapped instead of returning synthetic decisions. Restrict the selected installation to metadata and issues read. Private and archived data remain outside public and active use. Private support would require separate storage, authorization, disclosure and retention policy. The four approved tables suffice.
3. **Webhook custody.** Extend B01 webhook_receipt with event, key version, conflict marker and fenced lease identity. Verify exact bytes, discard the body, retain a digest and encrypt only routing identifiers with an external versioned AES-GCM key. Clear ciphertext at terminal disposition. Retain delivery identity and digest for replay checks. Managed key service integration was the alternative. Separate production approval must cover key distribution, rotation, restore procedures and retention. No additional public API or table.

## D. GH01–GH48 implementation matrix

| ID | Module | Implementation and verification |
| --- | --- | --- |
| GH01 | Repository integrity and architecture reconciliation | B–C, local Git ancestry and F17 reconciliation |
| GH02 | GitHub integration threat model | Threats, invariants and residuals in Y |
| GH03 | Repository domain architecture | Repositories port and infrastructure adapters, ArchUnit |
| GH04 | Database schema reconciliation | Four F17 tables, no extra table |
| GH05 | Incremental Flyway migrations | V13 and staged upgrade rehearsal |
| GH06 | Stable GitHub repository identifiers | GitHubApp.id and number, exact long and decimal wire strings |
| GH07 | GitHub account and organization identifiers | B02 subject and installation owner compared separately |
| GH08 | Repository ownership verification | Independent collaborator permission and repeated repository lookup |
| GH09 | GitHub App configuration | Disabled by default, AppFixture isolation |
| GH10 | GitHub App private-key protection | External PKCS8 configuration, redacted errors |
| GH11 | GitHub App JWT generation | RS256 and controlled-clock verification |
| GH12 | Installation identity persistence | V13 installation and unique provider key |
| GH13 | Installation ownership verification | Registration, transfer and cross-tenant tests |
| GH14 | Installation token generation | Permission-limited selected inventory token |
| GH15 | Installation token expiration and renewal | Single-flight cache and expiry checks |
| GH16 | Minimum GitHub permission enforcement | Read-only metadata and issues checks |
| GH17 | GitHub API client architecture | Fixed host and injected test transport |
| GH18 | Provider request timeouts | Connect, response and body deadlines |
| GH19 | Provider response validation | Strict reader, bounds and identity checks |
| GH20 | Provider pagination | Local page reconstruction and hard page cap |
| GH21 | GitHub rate-limit handling | 429 and header-based 403 cool-down |
| GH22 | Bounded retry and backoff | Read-only bounded retries and fenced inbox retry |
| GH23 | Repository registration | B01 registration command and rollback tests |
| GH24 | Repository metadata synchronization | Versioned full inventory snapshots |
| GH25 | Repository visibility enforcement | Visibility, archive and disabled guards |
| GH26 | Repository rename reconciliation | Rename reconciliation with durable identity |
| GH27 | Repository transfer reconciliation | Suspension with revoked grants and no automatic transfer |
| GH28 | Repository archive handling | Archive excluded from active projection |
| GH29 | Repository deletion handling | Ambiguous absence quarantined, history retained |
| GH30 | Installation revocation handling | Installation denial, token invalidation and grant suspension |
| GH31 | Organization-scoped repository authorization | B04 locked owner seat and current account |
| GH32 | Membership revocation integration | Grant loss trigger and final eligibility check |
| GH33 | Restricted organization enforcement | Restriction trigger and in-flight authorization tests |
| GH34 | Webhook signature verification | DeliveryVault verifies HMAC over bounded bytes |
| GH35 | Webhook delivery deduplication | Unique provider/delivery and stored digest |
| GH36 | Webhook payload validation | Typed routing hints and installation binding |
| GH37 | Webhook receipt persistence | Encrypted routing plus leased worker |
| GH38 | Duplicate and out-of-order event handling | Authoritative re-fetch and version comparison |
| GH39 | Synchronization concurrency | Concurrent registration and delayed response tests |
| GH40 | Transactional synchronization | Transaction-local activation and completion |
| GH41 | Organization-scoped idempotency | Scoped command and semantic fingerprint |
| GH42 | Audit attribution | USER, SYSTEM and WORKER evidence |
| GH43 | Transactional outbox integration | F17 events and reference checks |
| GH44 | Canonical repository API implementation | Three mappings, governance deferred |
| GH45 | Database privileges and architecture enforcement | Privileged routine checks and dependency rules |
| GH46 | Security, integration and failure-injection tests | S and T, controlled provider and native database |
| GH47 | Documentation and operational runbooks | Runbook and decision record |
| GH48 | Final implementation validation | T–Z, local gates and residuals |

## E. Repository domain architecture

RepositoryController handles HTTP parsing and transport bounds. Repositories is the application port. Mirror coordinates authorization, short transactions, GitHubApp and DeliveryVault. PostgreSQL owns stable references, revision fences and the installation lifecycle. Only the provider adapter can open repository HTTP connections. No new library. The worker does not dispatch external effects.

## F. Database schema and migrations

V0013 adds installation, repository, repository_grant and issue. Four new canonical tables bring totals to 18/53 with 35 remaining. One new migration brings the total to 13. Existing B01 webhook_receipt gains key, event, conflict and lease metadata. Non-cycling nonce sequence. Foreign keys retain historical references. Unique provider IDs, repository/issue number and grant scope. V1–12 unchanged. Fresh install 13 then 0. Test path 3 + 2 + 3 + 4 + 1 then 0 through finalized B04. Flyway validates checksums. No persistent database changes.

## G. Stable provider identity and ownership verification

Strict positive decimal identifiers up to signed bigint maximum. Provider JSON requires integral numbers. Wire githubId is a decimal string. Never cast through floating point. The B02 external_identity subject resolves a current login for the permission URL. Compare returned subject, installation, App ID, expected owner, selected repository ID and final repository identity. Require admin in the independent [collaborator permission response](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user). Installation tokens alone confer no participant grant. No legal ownership claim.

## H. GitHub App configuration and credential security

[Runbook](../backend/README.md#b05-repository-mirror) covers provisioning, setup, permissions, custody, rotation and recovery. Metadata and issues read only. [GitHub JWT protocol](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-json-web-token-jwt-for-a-github-app) with numeric App ID issuer, RS256, issue time minus 60 seconds and expiry plus 480 seconds. Synthetic key pairs in tests. No provider secrets in command payloads, outbox, audit or API responses.

## I. Installation authorization and token lifecycle

Owner-only SQL issues two concatenated random UUIDs with five-minute validity. Store only SHA-256 state, linked session, account, tenant, expected owner and installation. B02 Origin, CSRF and participant cookie precede B04 owner checks. Consume state with registration. Only identical replay against active authority can recover the prior receipt. Cache up to 64 tokens per process, synchronized mint, 60-second refresh margin, selected installation inventory scope. Discard on verification failure and before worker reconciliation. No token persistence.

## J. Provider communication and response validation

Fixed HTTPS origin, redirects disabled. Construct paths locally, ignore supplied next destinations, reject off-host links. Require successful status, JSON content type, size at most 2 MiB, no duplicate properties or trailing tokens. Validate stable IDs, permission sets, visibility, timestamps and issue scope. Walk up to ten pages of 100 per collection. Compare selected repository total with distinct results. Reject conflicting duplicates or truncation. Exclude pull requests. Cap imported issue count at 5,000 per scan.

## K. Rate limits, timeouts and retries

Three-second connect, eight-second request and eight-second body read limits, 75-second scan budget checked between calls and before acceptance. Synthetic timeout fails unavailable. GET 5xx allows two short jittered exponential retries. No blind mint retry. 429 or rate-indicated 403 starts process-local cool-down using Retry-After seconds and reset epoch, bounded to one day. Other 401/403/404/410 fail closed and quarantine active access. Malformed data, transport errors and ambiguous snapshots require retry or reconciliation. No destructive action on absence.

## L. Repository registration and synchronization

Canonical API inventory under /api/v1, three new mappings and three controlled success paths.

| Method and path | Operation | Authority | Success |
| --- | --- | --- | --- |
| GET /repositories | repositories | Public, current eligible rows only | 200 RepoPage |
| POST /repositories/installations | installation | repoAdmin, current tenant owner and upstream admin | 200 Receipt |
| POST /hooks/github | githubEvent | Signed raw bytes | 202 Receipt after persistence |

22/73 mapped, 19 successful, two B02 restrictions, one B03 partial, 51 unmapped including governance. backend/openapi/operations.json remains exclusively the three health probes. Canonical contracts unchanged. Signed public offset continuations, bounded literal search and deterministic order. Reconciliation performs a bounded full scan outside locks. Store completed snapshot and freshness together. Incomplete scans restart from page one. See Y for incremental optimization limits.

## M. Repository lifecycle and reconciliation

Pending becomes verified after checks. Renames update the label against the same ID. Archive, opt-out, private visibility or lost access suppress use. Missing and transferred records remain historical. Quarantine updates versions and revokes grants. A suspended repository cannot return to verified on a background fetch. A reviewed new binding must pass through pending. No automatic reassignment or permanent removal command.

## N. Organization authorization and tenant isolation

Recheck membership under lock before and after provider work. No caller-provided tenant header or organization name determines scope. Active account, Company grant, owner membership and unrestricted organization are required. SQL triggers suspend pending and active installations and revoke grants on account restriction, organization restriction or Company role loss. B04 prohibits removing the sole owner. Private tables and worker access remain within the trusted application boundary.

## O. Webhook signature verification and receipt processing

[GitHub delivery authentication](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) uses constant-time HMAC-SHA256 comparison with optional rotation overlap before parsing. Cap 256 KiB. Supported events in runbook. Installation and repository references route work. No event can independently grant access. AES-GCM encrypts two numeric identifiers with a 128-bit tag. Nonce uses key version and a non-rollback sequence. AAD binds provider, format, key version, delivery UUID and body digest. Per-database key exclusivity and mandatory rotation on restore are operational requirements. No arbitrary raw payload persistence.

## P. Duplicate and out-of-order event handling

Unique provider/delivery key, immutable original body digest and event, separate conflict flag. Matching duplicates recover the receipt. Conflict returns 409. SKIP LOCKED claim and two-minute lease with UUID fence. Retry delayed by exponential intervals, dead after five handled failures. Terminal ciphertext cleared while replay evidence persists. Hints trigger canonical reads. Compare installation revision before writes, reject stale leases and regressions, reject ambiguous equal-time issue changes. Distinct deliveries may cause repeated refresh evidence. No exactly-once delivery promise.

## Q. Transaction consistency, idempotency, audit and outbox

B01 command binds USER, organization, installation, UUID key and fingerprint of provider and challenge hash. Replays reauthorize. No provider calls under database locks. Participant and tenant checks precede versioned installation update. Worker uses local transaction with two-second lock and five-second statement bounds. Commit reconciliation and leased completion together. USER registration, SYSTEM setup and containment, WORKER reconciliation. Preserve B01 audit.recorded.v1 plus installation.changed.v1, repository.changed.v1 and issue.synced.v1 with reference checks. Injected failures test full rollback.

## R. Database privileges and architecture enforcement

No direct runtime access to installation, repository, grants, issue or webhook storage. Nine restricted fixed-path owner functions, including one public projection. Private calls require the existing server-only identity capability. Direct sequence advance and internal challenge issuance denied. ArchitectureTest permits only Mirror to call the relevant cross-domain identity and tenancy ports and rejects unapproved repository consumers. Shared PostgreSQL with trusted application and migration owner. No RLS or physical isolation claim.

## S. All 60 engineering scenarios

Evidence comes from GitHubAppTest, NativeIT and IdentityIT.CompanyTenancy. Registration = installationAuthorityAndRollback, Delivery = durableDeliveryAndReconciliation, Contention = registrationContentionAndAuthorityLoss, Collision = crossTenantCollisionAndConflictingIntent, Fetch race = authorityChangesDuringFetch, Stale = staleSynchronizationCannotReviveGrant. Rows overlap automated tests. The S53 race uses the applicable Company authorization loss because removing a sole owner is prohibited.

| ID | Scenario | Local evidence |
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

## T. Automated test results

Final clean package and native verification passed 28 unit/component, 12 architecture and 89 native tests. Native groups were AuditIT 23, NativeIT 8, IdentityIT 40 and OperatorIT 18. **129 backend** distinct, up 15 from 114. Maven repeated 40 during verify, counted once. Frontend Node 603. Combined **732**, zero final failures, errors or skips. **60 applicable local scenario dispositions, 60 passed, zero deferred or failed.** These are overlapping controls, including the B04-compatible S53 substitution documented above. No live provider claim.

## U. B00–B04 and frontend regression

Retained foundation health and configuration checks, command, receipt and outbox tests, B02 identity, B03 gateway and B04 tenancy tests. F14 A–J integration groups passed within the 603 Node tests. Frontend tree unchanged, simulated services only. No browser rerun. One intermediate B03 fixture login returned 401 in privilegeBoundariesAndRollback. No root cause established. The complete operator suite passed in the next two isolated runs without any change to operator code or expectations.

## V. Build, dependency and operational verification

Maven wrapper, Java 21, dependency convergence, clean package and native verify passed. No dependency change. Executable JAR contains V0013 and excludes synthetic fixtures. Canonical validators covered 14 modules, 18 gates, 53 draft tables, 81 FKs, 11 rejected invalid examples, 24 diagrams, 73 operations, 32 policies, 28 events and 72 lifecycle transitions. Redocly minimal passed both API documents. Inspected workflow and changed only its migration count. No wrapper download failure reproduced locally. No claim about cold downloads, hosted CI or Docker.

## W. Resource measurements

Free RAM 821948416 bytes initially and 1081995264 at final sample. Free disk 38012002304 and 37574098944 bytes. Host snapshots only. Sequential verification, one disposable server at a time. Test JVM 384 MiB and two active processors, migration JVM 256 MiB, migration and test pools two connections, default application pool three. Two competing callers in B05 race tests. Clean package including fast tests 22.067 s. Maven verify 57.058 s within approximately 93.08 s for native launcher including migration and restart. Frontend 15.636 s. No peak usage claim.

All five retained B05 TEMP directories total 397530534 bytes. No PID file, occupied verification port, bootstrap file or flagged credential marker in server logs at inspection. Restrict local access until authorized cleanup.

| Run | Directory | Bytes | Port |
| --- | --- | ---: | ---: |
| b05checknative | mergebase-71048c5e-20a1-4f52-a5fa-4653840fba0d | 79732799 | 60721 |
| b05finalnative | mergebase-239efd6d-86ef-47b5-a9bb-7cb10353e17d | 79479765 | 61809 |
| b05racenative | mergebase-51d6f20a-7d23-49d3-ada1-0ad5d32c6c22 | 79479916 | 49703 |
| b05schemanative | mergebase-d94c4375-31ec-4add-b397-227882fc335e | 79130263 | 59398 |
| b05wirenative | mergebase-31aeb70c-52d0-48c4-8537-c81a5479f9d6 | 79707791 | 56773 |

## X. Documentation and changed-file inventory

16 modified followed by nine new paths, 25 total. Root status, readme, changelog, architecture decision record and backend runbook included. No staging, commit, dependency, finalized migration, canonical API or frontend change.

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
```

## Y. Security findings, limitations and remaining risks

- Resolved replay finding. The first integration run exposed a suspended installation returning a prior receipt while the original challenge remained unexpired. The query now admits only unexpired pending or active authority and the unchanged regression passed. Repeated failure injection showed no partial registration after evidence or event failures.
- Security boundary depends on trusted application code, database owner, secure internal setup delivery, secret custody, nonce continuity, monitored clocks and revalidation. Delivery IDs and event headers are unsigned hints. Never infer consent, installation ownership, contribution, reputation or payment from an event. Pattern scans and sentinel checks provide limited evidence, not a comprehensive secret or vulnerability assessment.
- Operational limits. Current full scans favor atomic complete snapshots. F17 per-page durable resume, incremental overlap, ETag optimization, detailed queue telemetry and operator repair tooling remain outstanding. Large inventories beyond the configured bounds fail closed. Worker polling and provider budgets need load tests. Public freshness can lag an unobserved upstream change. Periodic pulls and webhook delivery are necessary. Previously imported issues are historical data, never a direct actionable public feed.
- Actual GitHub OAuth, App registration and installation, installation token acquisition, collaborator endpoint compatibility, real webhook delivery, HTTPS browser integration, staff enrollment and phishing-resistant MFA ceremonies remain unverified. Hosted CI, Docker image/runtime, persistent provisioning, administrator-controlled PostgreSQL patching, distributed rate limiting, automated retention, abrupt failure testing and independent production security review remain open. Production authorization withheld.

## Z. Implementation readiness and B06 prerequisites

**IMPLEMENTATION COMPLETE — READY FOR SEPARATE FINAL ENGINEERING AUDIT** within the approved controlled local scope. Independent audit should prioritize provider compatibility, freshness, interrupted scans, signing and encryption key custody, replay, version fencing and the intermittent B03 fixture outcome. No finalization commit.

B06 requires separate authorization. Learning and practice may consume only explicitly approved public or independently authorized current projections. Keep practice evidence separate from verified contributions. Never derive repository grants, organization privileges, financial effects, reputation or verification from practice. Refresh visibility and authority before use. No B06 implementation.
