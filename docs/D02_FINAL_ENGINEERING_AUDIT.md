# D02 final engineering audit · 2026-12-30

**Local pass with documented limitations.** Ready for Git review and separate owner authorization. Owner may start non-chargeable eligibility checks. Restricted hosted staging, production and public launch each withheld. [Manual deployment master guide](MANUAL_DEPLOYMENT_MASTER_GUIDE.md) governs operations.

## Integrity

feature/d02-managed-hosting, HEAD, local main and develop at dcc9139a303d5e2d87f578aa4fc0d3cae0e96a55. F15 backup/f15-recovery retained at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Entry 17 modified and 25 new, zero staged. Closure adds the existing Actions workflow to modified paths and two new documents. Final 18 modified and 27 new. No commits or remote changes. No application manifest, lockfile or historical migration changes. Compared all 26 normalized migration blobs with HEAD. Temporary pinned tooling remains external. Reviewed source inventory, credential markers and generated output exclusions. Pattern matching is limited and cannot certify arbitrary secrets. Local preview node 20968, Java 19392 and PostgreSQL 16620 preserved. Over 36 GiB free at review.

18 frontend and 18 backend milestones retained. Architecture verification covers 14 domains, 85 service members, 53 canonical application tables, 73 operations, 32 policies and 30 events. 95 schemas. V0027 adds one operational table. 54 application and operational tables plus Flyway history equals 55. Recovery fixture counts include two additional test tables. No changes to F15 presentation, B16 service contracts or B17 controlled deployment requirements.

## Findings and decision coverage

- P0. No confirmed critical local defect. No claim about live provider isolation.
- P1 corrected. CI expected 26 after V0027. Require 27 fresh, zero repeat and run managed Node suites. Hosted Actions remains pending.
- P1 corrected. Local two-database privilege check could fail against a single managed database and renamed identity. Explicit managed verifier checks requested name, successful history, inventory, no fixtures, sibling isolation and normal runtime restrictions. Default local verification retained. Actual Neon ownership, rename and TLS pending.
- P1 hosted hold. D1–D3, D11–D12 and D14 require free capped operation, separate controlled access and approved tooling. **B. Netlify requires a narrowly scoped deployment tooling adaptation.** The [CLI](https://cli.netlify.com/commands/deploy/) can package functions despite no-build. Inspection of pinned deploy code showed function environment retrieval and argv secret input. [API](https://open-api.netlify.com/) deployFiles.environment supports deploy-specific function secrets in the reviewed schema. No evidence yet of Free entitlement, private alias coverage or complete digest upload parity. Test disposable probe first. No genuine signing secret in build, package or CLI arguments. Stop before any application deploy. Cloudflare is conditional only.
- P2 corrected. Hardwired synthetic bindings prevented a clean approved build with assigned identities. Added external strict two-site input and clean SHA guard. Rehearsal remains local only. Validate both actual candidates independently when authorized.
- P2 operational gates. D4–D7 preserve controlled profile, strict managed staging startup, exact origin/site pins, verified direct TLS, fixed pool, minimal health and delayed worker recovery. Shared Node Route Handler boundary retains registry checks, canonical request target, body and session binding, CSRF, cookie separation and no-store. Signed forwarding supplements domain authorization. Require live header/path normalization, multivalue cookies, private gate OAuth, denial of direct management and unsigned requests, memory, suspension and backlog tests.
- D8–D10. Independent site keys. Staff disabled even with valid forwarding. Simulation only. Independent financial proofs still required. Separate GitHub callback and authenticated raw webhook bytes. No privileged availability inferred. Verify selected repository scope and revocation live.
- D13. Ed25519, 256-bit random nonce, SHA-256 digest. Atomic unique reservation committed separately before downstream processing. Both clocks enforce ±30 seconds. Database 120-second retention exceeds maximum 60-second validity. Indexed skip-locked cleanup up to 500 expired rows per call. Restricted definer function, no direct runtime table access. Concurrent replay, rollback, restart persistence, failure denial and cleanup tested locally. Exact commit-boundary fault injection and distributed failover pending. Restoration requires fencing and revoking all old pins, fresh versions and negative pre-restore replay test before reopening. Operational gate, no automatic restore safety claim.
- P3. Prior checkpoint notes retained as evidence. Master guide supersedes earlier sequencing and synthetic commands.

## Verification evidence

[Implementation evidence](D02_IMPLEMENTATION_REPORT.md) reconciled with local suite summaries, migration output and browser records. Historical 67 unit/architecture + 198 native + 603 frontend + 32 focused + 2 boundary + 1 Chrome HTTPS + 1 browser qualification = 904. Added 8 Node + 1 Java signature + 3 native + 1 cross-language filter = 13. **917/917 unique passing**, no final failures or skips. Repeated browser engines, ten F14 scenarios and overlapping native runs add no unique cases. Chrome, Edge, Firefox and WebKit retained with prior retry limitations. Local synthetic participant and staff builds generated 22 pages each. Mock servlet plus real PostgreSQL does not prove hosted transport.

Closure reran 8/8 targeted Node and 4/4 native/filter cases, fresh 27 then zero in each disposable database, managed opt-in against dev, architecture and whitespace checks. Both binding preflights passed, duplicate identity and missing approval rejected. No new application runtime changes during closure. Reused previous type, lint, full regression, recovery and synthetic packaging evidence to preserve the preview and avoid repeating costly unaffected work. Actual assigned-identity builds, hosted CI, rename with managed verifier on Neon, 512 MB measurement, provider credentials and disaster recovery rehearsal remain separate gates.

## Approved files

Exact paths for owner review. No staging authorization implied.

```text
FILE .github/workflows/backend.yml
FILE DEVELOPMENT_STATUS.md
FILE backend/Dockerfile.managed
FILE backend/Dockerfile.managed.dockerignore
FILE backend/database/verify.sql
FILE backend/src/main/java/com/mergebase/MergeBaseApplication.java
FILE backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java
FILE backend/src/main/java/com/mergebase/foundation/Database.java
FILE backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
FILE backend/src/main/java/com/mergebase/foundation/ManagedIngress.java
FILE backend/src/main/java/com/mergebase/foundation/api/Managed.java
FILE backend/src/main/java/com/mergebase/foundation/api/Release.java
FILE backend/src/main/java/com/mergebase/identity/infrastructure/IdentityConfig.java
FILE backend/src/main/resources/db/migration/V0027__ingress_nonce.sql
FILE backend/src/main/resources/managed-routes.txt
FILE backend/src/main/resources/managed.properties
FILE backend/src/test/java/com/mergebase/foundation/ManagedHttpQualification.java
FILE backend/src/test/java/com/mergebase/foundation/ManagedIngressIT.java
FILE backend/src/test/java/com/mergebase/foundation/ManagedSignatureTest.java
FILE deploy/release.json
FILE docs/ARCHITECTURE_DECISIONS.md
FILE docs/D02_DATABASE_AND_RECOVERY.md
FILE docs/D02_FINAL_ENGINEERING_AUDIT.md
FILE docs/D02_IMPLEMENTATION_REPORT.md
FILE docs/D02_MANAGED_STAGING.md
FILE docs/D02_MANUAL_RUNBOOK.md
FILE docs/D02_NETLIFY_HANDOVER.md
FILE docs/F17_SOURCE_INDEX.md
FILE docs/MANUAL_DEPLOYMENT_MASTER_GUIDE.md
FILE frontend/netlify.toml
FILE frontend/server/boundary.mjs
FILE frontend/server/check-managed.mjs
FILE frontend/server/deployment.mjs
FILE frontend/server/managed.d.mts
FILE frontend/server/managed.mjs
FILE frontend/src/app/api/v1/[...path]/route.ts
FILE frontend/tests/b16-graph.mjs
FILE frontend/tests/d02-managed.mjs
FILE frontend/tests/d02-vector.mjs
FILE frontend/tests/d14-isolation.mjs
FILE scripts/d02-build.mjs
FILE scripts/d02-inspect.ps1
FILE scripts/pitr.mjs
FILE scripts/recovery.mjs
FILE scripts/verify-native.ps1
```
