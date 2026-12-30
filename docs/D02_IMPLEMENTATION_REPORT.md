# D02 local engineering qualification

Baseline dcc9139a303d5e2d87f578aa4fc0d3cae0e96a55. No staging, commit or provisioning. See [architecture and threat model](D02_MANAGED_STAGING.md), [D1-D14](ARCHITECTURE_DECISIONS.md) and [database procedure](D02_DATABASE_AND_RECOVERY.md).

| Checkpoint | Evidence and pending work |
| --- | --- |
| CP0–1 | Accepted including D13. Existing preview processes retained. |
| CP2 | Managed mode constrained to staging, independent site IDs and keys, direct Neon TLS, simulation and disabled staff. Full startup qualification pending. |
| CP3–4 | Next Node handler uses existing boundary through stream adapters. Registry parity, callback cookies, cache headers, invalid origins and duplicate queries tested. Provider raw header and path handling, aliases, artifact binding and response behaviour remain gates. |
| CP5–6 | Ed25519 proof validation precedes independent database reservation. Participant route list checked against registry. Staff blocked. V0027 changes no domain tables. Node-to-filter interoperability passed. Live HTTP through provider ingress, cross-instance failover and restore fencing remain open. |
| CP7 | PostgreSQL 17.10 disposable local and test identities each applied 27 then zero. Restricted-role assertions passed. The historical upgrade path, staging rename, restart and local recovery passed. Managed TLS and Neon-specific privileges remain unverified. |
| CP8 | Separate Java 21 multi-stage Dockerfile and context allowlist. No container run or Render evidence. |
| CP9 | Existing competition, notification and reputation schedules run every minute while awake. Minimum idle pool zero. Polling may keep Neon active. No continuous SLA, no synthetic keepalive. Suspension and catch-up rehearsal pending. |
| CP10 | Retain exact participant callback and independent signed GitHub webhook. No registration. Check failed deliveries after wake, compare stored delivery evidence, request authorized redelivery and verify deduplication before continuing. |
| CP11 | Staff ingress disabled. No decision issuer or financial provider enabled. Existing unavailable-state UI still needs browser confirmation. |
| CP12 | Private project candidate. Two builds passed under D14. Hosted credentials and access remain blocked. |
| CP13-15 | Historical regression passed. [Operator sequence](D02_MANUAL_RUNBOOK.md) and [Netlify guide](D02_NETLIFY_HANDOVER.md) prepared. Local audit has open gates. No release, provisioning, staging or production clearance. |

## Verification register

Historical 904/904 passed locally. Initial architecture test caught a dependency cycle. Removed direct identity/admin dependencies on foundation. Rerun passed 67/67 including 13 architecture tests. Workspace Spring Boot repackage failed renaming the generated jar. Rebuilt in isolated temporary storage with the new signature test. Do not rely on the workspace target jar. Existing B16 TLS fixture conflicted with live 8080. Both B16 boundary checks passed in a temporary copy with matching alternate port only. These are overlapping evidence, not additional historical tests. Strict TypeScript, full frontend ESLint, source formatting, architecture inventory and Git whitespace checks passed. The F17 generated source index gained the route entry.

## CP13 local regression

The isolated Maven run passed 68 unit/architecture tests and 201 native tests. Of these, 67 and 198 are historical. The 603 frontend tests, 32 focused tests plus two B16 boundary checks, one Chrome HTTPS test and one BrowserQualification pass reconcile to 904 unique historical tests. Repeated engine runs do not add to that inventory. Zero failures, errors or skips in those final baseline suites. The first architecture and port failures are retained above.

The temporary browser rehearsal mapped loopback 3000/3443/8080 to 13000/13443/18080 in copies of listener settings, fixture addresses and build defaults. No repository port changes, TLS exceptions or assertion edits. Strict TypeScript and production build passed with 22 pages. The graph checker initially could not resolve server-side MJS imports. Extended traversal to server modules and rechecked 38 static and 267 server chunks with zero reachable fixtures. F14 integration groups are included in the 603 run. Browser journeys cover both realms, simulated finance, notifications, authorization changes and repository suspension. Chrome and Edge passed the full capture matrix, 81 PNGs each outside Git, widths 320, 375, 390, 768, 1024, 1280, 1440 and 1920. Sampled mobile inbox and marketplace visually. Light/dark contrast measured 5.48 and 6.28. Keyboard focus and reverse navigation passed. One local sample recorded 24 ms interaction and 0.00275 shift. No field performance, exhaustive visual diff or independent accessibility sign-off inferred.

## D13 register

One signature test and three native cases passed. The latter include a saturated pool timeout, unavailable pool rejection, rollback, active-row cleanup safety and duplicate concurrency. Database restart retained a consumed nonce. The encrypted recovery rehearsal matched 57 tables including test fixtures and ingress_nonce. Fresh isolated staging rename verified 55 tables including history and runtime restrictions. A restore of an older snapshot without a consumed nonce still requires the documented manual ingress fence, key revocation and rotation. No automatic recovery claim.

## D14 register

Five managed frontend tests and three isolation tests passed separately. Cases 1-6 passed in isolated rehearsal. Case 7 has local configuration and response evidence only. Cases 8-10 passed the specified local marker checks on prepared trees and logs, with provider and temporary storage coverage incomplete. Both server ZIPs passed decompressed marker inspection. Cases 11-13 have synthetic identity, realm and host rejection evidence. Full site binding and alias interception remain hosted gates. Cases 14-20 are pending provider evidence. No accounts, uploads, real signing keys or spend. See [artifact checksums and tooling constraints](D02_NETLIFY_HANDOVER.md).

## Resource qualification procedure

After approval build from backend using Dockerfile.managed, limit to 512 MiB and 0.1 CPU, with heap 224 MiB, metaspace 96 MiB and code cache 48 MiB. Record cold time to health and first authenticated response separately. Sample cgroup memory.current, memory.peak and memory.events plus JVM native memory tracking and GC during idle, database loss and reconnection, concurrency, webhook processing, worker catch-up and graceful shutdown. Record overload responses, queue progress and absence of double processing. Stop on OOM, failed recovery or insufficient headroom. Validate actual provider limits separately. Preserve at least 5 GiB local free disk.

## CP15 conclusions

Local regression passed with 917 unique cases. Historical 904 plus 13 new cases (eight frontend, one Java signature, three native and one cross-language filter rehearsal). The separate -Ingress run repeated the three native tests and passed ManagedHttpQualification. It exercised an ephemeral Node signature through a mock servlet request, Java verification, real PostgreSQL reservation, application denial, altered input, duplicate headers, missing proof, replay after filter reconstruction and unavailable storage. An unrelated role lacked function execution. The 750 expired seed rows were cleared. This does not establish delivery over a real managed TLS hop or inject failure at the exact commit boundary.

Firefox 162.0 initially failed interrupted-response rediscovery because the Node helper lacked system CA trust. WebKit initially failed launch without its executable path. Both completed targeted journeys with NODE_USE_SYSTEM_CA=1 and explicit existing executables, including WebKit 27.2. Chrome and Edge completed full runs. All four observed simulated funding HTTP 202. WebKit recorded a transient 502 during rediscovery. Repeated runs do not increase unique counts. No production latency or WCAG conformance conclusion.

Both inventories were rehashed. Scanned 348 files in each temporary build home for selected credential indicators. No marker match in those checks or inspected outputs. Each inventory covers 2,830 Next files and 1,836 Netlify files. A pattern scan cannot establish absence of every credential. The build isolation control is the fresh input and environment allowlist.

| Severity | Finding and disposition |
| --- | --- |
| Blocking | Netlify runtime secret delivery without packaging exposure, private site and alias coverage, and raw request handling lack provider evidence. Reject deployment until verified. See the Netlify handover for the Cloudflare fallback. |
| Blocking | Neon identity, grants, direct TLS and restore fencing, Render memory and suspension, real GitHub callbacks and webhook recovery have no provider evidence. |
| High | The managed staff realm is intentionally blocked. Independent MFA and financial decisions remain unavailable. No real financial execution. |
| High | Interrupted commits, database clock regression, process replacement with old keys and restoration to a pre-reservation snapshot need controlled fault injection before use. Never resume restored ingress until keys are fenced. |
| Medium | Provider pricing and branding, quota behaviour, workload projections, field responsiveness and accessibility require hosted review. |

Local implementation is ready for engineering review only. Manual provisioning remains unauthorized. Hosted staging, production and public launch are withheld. The next decision is whether to authorize a separate non-public, disposable provider capability rehearsal with synthetic data or review the Cloudflare fallback first. Never upload the synthetic local artifacts.

## Unstaged source inventory

### Modified

- `DEVELOPMENT_STATUS.md`
- `backend/database/verify.sql`
- `backend/src/main/java/com/mergebase/MergeBaseApplication.java`
- `backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java`
- `backend/src/main/java/com/mergebase/foundation/Database.java`
- `backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java`
- `backend/src/main/java/com/mergebase/foundation/api/Release.java`
- `backend/src/main/java/com/mergebase/identity/infrastructure/IdentityConfig.java`
- `deploy/release.json`
- `docs/ARCHITECTURE_DECISIONS.md`
- `docs/F17_SOURCE_INDEX.md`
- `frontend/server/boundary.mjs`
- `frontend/server/deployment.mjs`
- `frontend/tests/b16-graph.mjs`
- `scripts/pitr.mjs`
- `scripts/recovery.mjs`
- `scripts/verify-native.ps1`

### New

- `backend/Dockerfile.managed`
- `backend/Dockerfile.managed.dockerignore`
- `backend/src/main/java/com/mergebase/foundation/ManagedIngress.java`
- `backend/src/main/java/com/mergebase/foundation/api/Managed.java`
- `backend/src/main/resources/db/migration/V0027__ingress_nonce.sql`
- `backend/src/main/resources/managed-routes.txt`
- `backend/src/main/resources/managed.properties`
- `backend/src/test/java/com/mergebase/foundation/ManagedHttpQualification.java`
- `backend/src/test/java/com/mergebase/foundation/ManagedIngressIT.java`
- `backend/src/test/java/com/mergebase/foundation/ManagedSignatureTest.java`
- `docs/D02_DATABASE_AND_RECOVERY.md`
- `docs/D02_IMPLEMENTATION_REPORT.md`
- `docs/D02_MANAGED_STAGING.md`
- `docs/D02_MANUAL_RUNBOOK.md`
- `docs/D02_NETLIFY_HANDOVER.md`
- `frontend/netlify.toml`
- `frontend/server/check-managed.mjs`
- `frontend/server/managed.d.mts`
- `frontend/server/managed.mjs`
- `frontend/src/app/api/v1/[...path]/route.ts`
- `frontend/tests/d02-managed.mjs`
- `frontend/tests/d02-vector.mjs`
- `frontend/tests/d14-isolation.mjs`
- `scripts/d02-build.mjs`
- `scripts/d02-inspect.ps1`
