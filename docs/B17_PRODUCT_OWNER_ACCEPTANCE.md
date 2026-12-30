# B17 product-owner acceptance

30 December 2026 · CP10

**B17 CP10 PRODUCT-OWNER ACCEPTANCE COMPLETE — READY FOR CONTROLLED GIT INTEGRATION WITH DOCUMENTED EXTERNAL RELEASE BLOCKERS**

## Acceptance boundary

The product owner accepts the local engineering candidate and the residual risks listed here. [Implementation](B17_IMPLEMENTATION_REPORT.md) is complete locally with external prerequisites outstanding. The [CP9 source audit](B17_FINAL_AUDIT.md) passed with documented external release blockers. It reviewed 25 workstreams, found no P0, P1 or P2 issues and corrected three P3 issues covering fresh diagnostic directories, generated JSON formatting and stale checkpoint wording. Zero reported findings remain open. All 37 requirements, 25 safeguards and 15 decisions are reconciled. This record supplies neither third-party certification nor a release authorization.

F00–F17 account for 18 previously completed milestones and B00–B16 for 17. All 36 milestones have local implementations. Integrated count remains 35 until both B17 merges and history checks succeed.

## Repository checkpoint

Branch `feature/b17-release-qualification` at `3051c3d3ea5f4c91c74454a7b1a7e3ffd99000d6`. The locally recorded upstream was even. The index was empty. All 35 milestone ancestors and two CI fixes, B15 `086649afc51f7c68d4cc93b18b2c0e254da142bd` and B16 `352522f1351843a4a7c3262cd2be17cfa8471ee8`, remain ancestors. Recovery ref `backup/f15-recovery` retains `79d9b493b90f5a422bd9cff6bf6aaa668a49774d`. CP10 changed documentation only.

## Architecture and verification

The Java 21 Spring Boot modular monolith retains 14 domain modules, 53 canonical application tables, 73 operations, 95 OpenAPI schemas, 30 events and 32 policies. The 85 traced frontend service members comprise 67 remote and 18 client members. No new runtime dependencies. CP10 reran architecture/verify.mjs and architecture/check-drafts.mjs using the local tools. Draft validation included 11 rejected cases and 24 diagrams.

|Accepted test evidence|Passed|
|---|---:|
|Backend unit and architecture|67/67|
|Native PostgreSQL|198/198|
|Historical frontend|603/603|
|Focused frontend|34/34|
|Trusted HTTPS|1/1|
|Authenticated browser harness|1/1|
|Unique total|904/904|

These are retained results. Ten F14 integration groups, 15 application journeys, 120 B16 requirements, four authenticated engine runs and 22 production HTML pages are separate evidence. The graph found zero reachable historical business fixture modules. CP10 checked Git and artifact boundaries, architecture, workflow order, diagnostic initialization, documentation and inventory without rebuilding or repeating heavyweight suites. Hosted execution remains pending.

## Financial and database boundaries

V0001–V0025 remain unchanged. The approved function-only V0026 completes 26 migrations. Preserve ordered account locks before business locks and the deterministic concurrent review test. Funding eligibility, independent maintainer consent, current repository authority, idempotent receipts, quarantine and unknown-outcome holds remain mandatory. Independent winner and financial decisions, immutable balanced journals, duplicate confirmation rejection or safe replay, single activation, rollback and escalation remain required. Simulation only. No actual collection, custody, payout, refund, corrective accounting, quarantine release or unsafe replay is authorized.

[Local recovery](B17_DATABASE_RECOVERY.md) compared 56 physical tables comprising 53 application tables, one Flyway history and two isolated test relations. The JAR excludes test-support SQL and non-test runtime rejects those relations. Retained measurements were 614 ms for logical backup, 3,181 ms for restore and integrity verification and 7,111 ms for point-in-time recovery. Zero imbalanced journals. Production recovery objectives require separate proof.

## Browser, accessibility and performance

[Chrome, Edge, Firefox 1586 and WebKit](B17_BROWSER_QUALIFICATION.md) passed controlled authenticated journeys. Preserve the F15 typography, palette, themes, responsive hierarchy, artwork, motion, keyboard access, reduced motion and corrected skip link. The two focused homepage captures had identical SHA-256 values at one viewport. Physical devices, screen readers and independent accessibility review remain open. No claim of comprehensive WCAG 2.2 AA conformance.

The owner accepts [V11 local diagnostics and timeout triage](B17_PERFORMANCE_REPORT.md). The historical early interaction reached 1,448 ms. Homepage early cold median and maximum were 448 and 768 ms. Early warm median was 32 ms. Ready medians were 24 ms cold and 16 ms warm. Business early cold median was 440 ms. Practice saves and persistence checks each passed 6/6. Cold presentation remains a risk. V27 representative p75 INP at most 200 ms by route and device class and V34 production capacity and resilience remain unqualified.

## Formal release gates

The [external evidence register](B17_EXTERNAL_PREREQUISITES.md#cp10-open-evidence-register) and [verification register](B17_VERIFICATION.md) govern all decisions. No prerequisite is waived.

|State|Disposition|
|---|---|
|A engineering-qualified|Withheld pending mandatory evidence|
|B deployment-qualified|Withheld|
|C public-launch-qualified|Withheld|
|Production readiness|Not established|
|Real financial processing|Prohibited|

## Controlled integration plan

Proposed commit subject `chore: complete local release qualification and preserve external release gates (B17)`

This sequence is a plan only. Obtain separate authority for Git actions and respect protected reviews. Never force push, reset destructively, squash or rewrite history.

1. Review the final CP10 report.
2. Obtain separate commit authorization.
3. Verify and stage only approved paths.
4. Create the B17 milestone commit.
5. Verify parent, tree, inventory, clean status and ancestry.
6. With push authorization, push feature/b17-release-qualification.
7. Run hosted CI on the pushed revision.
8. Resolve confirmed failures and repeat affected checks.
9. Open the feature pull request into develop.
10. Verify approvals and required checks on the exact revision.
11. Merge with a merge commit.
12. Synchronize develop.
13. Open the release pull request from develop into main.
14. Verify approvals and required checks again.
15. Merge with a merge commit.
16. Synchronize main.
17. Fast-forward develop to the resulting main history.
18. Verify local and remote refs, ancestry, checks and clean status.

No integration, production provisioning, public deployment, settings changes or financial activation occurred at CP10.

## Intended working tree

CP9 supplied 24 tracked edits and 36 new paths. CP10 added three tracked documentation edits (README, CHANGELOG and the delivery roadmap) and this new record. The remaining documentation updates are within the CP9 inventory. Total 27 modified and 37 new, all unstaged. Status is relative to HEAD. V identifiers name the primary associated verification requirement.

|Path|Status|Category|Requirement|Purpose|
|---|---|---|---|---|
|`.github/workflows/backend.yml`|Modified|Workflow|V15|Hosted verification and bundle checks|
|`CHANGELOG.md`|Modified|Documentation|V18|Summarize local engineering changes|
|`DEVELOPMENT_STATUS.md`|Modified|Documentation|V18|Record local acceptance status|
|`README.md`|Modified|Documentation|V18|Explain candidate boundaries|
|`backend/database/operations.sql`|New|Runtime|V10|Private operational aggregates|
|`backend/database/verify.sql`|Modified|Test|V05|Verify migration state and privileges|
|`backend/src/main/java/com/mergebase/MergeBaseApplication.java`|Modified|Runtime|V02|Validate release before Spring starts|
|`backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java`|Modified|Runtime|V06|Bind staff issuer and origin|
|`backend/src/main/java/com/mergebase/competition/infrastructure/CompetitionSchedule.java`|Modified|Runtime|V10|Observe competition worker completion|
|`backend/src/main/java/com/mergebase/foundation/CorrelationFilter.java`|Modified|Runtime|V10|Record bounded correlation metadata|
|`backend/src/main/java/com/mergebase/foundation/Database.java`|Modified|Runtime|V05|Enforce database profile and fixture boundaries|
|`backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java`|Modified|Runtime|V09|Restrict release HTTP access|
|`backend/src/main/java/com/mergebase/foundation/api/Release.java`|New|Runtime|V02|Validate deployment interlocks|
|`backend/src/main/java/com/mergebase/identity/infrastructure/IdentityConfig.java`|Modified|Runtime|V06|Bind participant callback origin|
|`backend/src/main/java/com/mergebase/notifications/infrastructure/NotificationSchedule.java`|Modified|Runtime|V10|Observe notification worker completion|
|`backend/src/main/java/com/mergebase/reputation/infrastructure/ReputationSchedule.java`|Modified|Runtime|V10|Observe reputation worker completion|
|`backend/src/main/resources/db/migration/V0026__funding_lock_order.sql`|New|Migration|V08|Order funding and resolution locks|
|`backend/src/test/java/com/mergebase/foundation/ReleaseTest.java`|New|Test|V02|Exercise release interlocks|
|`backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java`|Modified|Test|V08|Coordinate dispatch and governance regression|
|`backend/src/test/resources/fixture.sql`|Modified|Test|V05|Isolate test support relations|
|`deploy/frontend.Dockerfile.dockerignore`|New|Configuration|V03|Restrict frontend build context|
|`deploy/frontend.Dockerfile`|New|Configuration|V04|Define non-root frontend image|
|`deploy/release.json`|New|Configuration|V04|Describe deployment template|
|`docs/B17_BROWSER_QUALIFICATION.md`|New|Documentation|V13|Record authenticated engine evidence|
|`docs/B17_DATABASE_RECOVERY.md`|New|Documentation|V05|Preserve restore measurements|
|`docs/B17_DEPLOYMENT_GUIDE.md`|New|Documentation|V04|Describe deployment controls|
|`docs/B17_EXTERNAL_PREREQUISITES.md`|New|Documentation|V28|Assign open evidence gates|
|`docs/B17_FINAL_AUDIT.md`|New|Documentation|V18|Record independent local audit|
|`docs/B17_IMPLEMENTATION_PLAN.md`|New|Documentation|V18|Map implementation checkpoints|
|`docs/B17_IMPLEMENTATION_REPORT.md`|New|Documentation|V19|Record execution history|
|`docs/B17_OBSERVABILITY_RUNBOOK.md`|New|Documentation|V10|Describe alert triage|
|`docs/B17_PERFORMANCE_REPORT.md`|New|Documentation|V11|Preserve cold and warm observations|
|`docs/B17_PRODUCT_OWNER_ACCEPTANCE.md`|New|Documentation|V18|Record owner acceptance and intended paths|
|`docs/B17_RELEASE_ARCHITECTURE.md`|New|Documentation|V01|Define topology and lock ordering|
|`docs/B17_RELEASE_ASSESSMENT.md`|New|Documentation|V01|Record baseline and release gaps|
|`docs/B17_RELEASE_DECISIONS.md`|New|Documentation|V18|Preserve approved decisions|
|`docs/B17_RELEASE_RUNBOOK.md`|New|Documentation|V16|Define promotion and incident procedures|
|`docs/B17_RELEASE_SAFEGUARDS.md`|New|Documentation|V09|Map binding safeguards|
|`docs/B17_SECURITY_QUALIFICATION.md`|New|Documentation|V09|Record security review limits|
|`docs/B17_VERIFICATION.md`|New|Documentation|V18|Reconcile execution dispositions|
|`docs/B17_VERIFICATION_PLAN.md`|New|Documentation|V18|Specify original acceptance criteria|
|`docs/DEVELOPMENT_ROADMAP.md`|Modified|Documentation|V18|Separate implementation from integration|
|`frontend/.prettierignore`|Modified|Configuration|V15|Exclude generated rendering JSON only|
|`frontend/next.config.ts`|Modified|Configuration|V02|Bind public build origins|
|`frontend/server/boundary.mjs`|Modified|Runtime|V01|Enforce HTTPS realm and cookie boundaries|
|`frontend/server/deployment.mjs`|New|Runtime|V04|Validate deployment and upstream TLS|
|`frontend/server/release.mjs`|New|Runtime|V04|Fail closed on startup rejection|
|`frontend/server/tls.mjs`|Modified|Runtime|V03|Load TLS material|
|`frontend/src/components/layout/shell.tsx`|Modified|Runtime|V14|Preserve visible skip-link focus|
|`frontend/src/features/admin/staff.tsx`|Modified|Runtime|V06|Resolve trusted staff origin|
|`frontend/src/services/api/session-store.ts`|Modified|Runtime|V33|Refresh active session authority|
|`frontend/src/services/api/transport.ts`|Modified|Runtime|V33|Fence stale transport responses|
|`frontend/tests/b16-spring.mjs`|Modified|Test|V13|Exercise authenticated cross-engine journeys|
|`frontend/tests/b17-authority.mjs`|New|Test|V33|Check authority invalidation|
|`frontend/tests/b17-measure.mjs`|New|Test|V11|Capture local timing samples|
|`frontend/tests/b17-release.mjs`|New|Test|V02|Test artifact and environment binding|
|`frontend/tests/b17-render.mjs`|New|Test|V11|Profile cold presentation|
|`frontend/tests/b17-visual.mjs`|New|Test|V14|Probe visual and keyboard behaviour|
|`scripts/artifacts.mjs`|New|Workflow|V15|Hash bundles and list dependencies|
|`scripts/pitr.mjs`|New|Test|V05|Rehearse point-in-time recovery|
|`scripts/recovery.mjs`|New|Test|V05|Compare logical restore integrity|
|`scripts/rollback.mjs`|New|Test|V12|Exercise compatible application rollback|
|`scripts/verify-native.ps1`|Modified|Test|V05|Verify native upgrade and restart|
|`scripts/wal.mjs`|New|Test|V05|Support isolated WAL archival|
