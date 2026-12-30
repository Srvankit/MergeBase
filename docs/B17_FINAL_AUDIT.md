# B17 independent final engineering audit

30 December 2026 · CP9 · Local source and evidence review, no third-party certification.

**B17 INDEPENDENT FINAL ENGINEERING AUDIT PASSED WITH DOCUMENTED EXTERNAL RELEASE BLOCKERS — READY FOR CP10 PRODUCT-OWNER ACCEPTANCE**

This recommendation covers accepting the local candidate with the open gates below. No A, B or C award. Subsequent [CP10 acceptance](B17_PRODUCT_OWNER_ACCEPTANCE.md) covers this local candidate. The 60 paths below remain the CP9 inventory.

## Scope and method

Compared the working files with the implementation inventory, approved [decisions](B17_RELEASE_DECISIONS.md), [safeguards](B17_RELEASE_SAFEGUARDS.md), [verification plan](B17_VERIFICATION_PLAN.md) and [execution register](B17_VERIFICATION.md). Reviewed the B17 diff, deployment definitions, implementation and operational records, native reports, packaged SQL, browser captures and build graph. Checked the reported deadlock against the retained cluster log. Repeated focused checks serially. Unaffected heavyweight results are historical. No production access, live provider, new database or system changes.

Starting branch feature/b17-release-qualification at 3051c3d3ea5f4c91c74454a7b1a7e3ffd99000d6, upstream 0/0. Original 23 edits and 35 untracked files matched exactly. Git history contains 35 milestone checkpoints including B16 8393599fe145666a41c1e2d9a7efbdfc5194856e, plus B15 CI 086649afc51f7c68d4cc93b18b2c0e254da142bd and B16 CI 352522f1351843a4a7c3262cd2be17cfa8471ee8. Recovery branch backup/f15-recovery separately resolves to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Windows preflight observed 795 MiB available memory and 41.31 GiB free disk. Retained the 5 GiB reserve.

## Findings and dispositions

No unresolved P0, P1 or P2 identified in reviewed evidence. This does not certify absence of defects.

- P3 F01, V11/V15 and SG12/16. The initial render harness called mkdtempSync below an assumed .cache directory. On a fresh checkout the parent can be absent. Create the parent recursively. Executed the actual initialization fragment twice in a fresh temporary directory and required two different output directories. This verifies initialization only.
- P3 F02, V15/V19 and SG16/24. Previous standard formatting included 44 generated JSON files and passed only with an extra command exclusion. Restricted .prettierignore to .cache/b17-render-*/*.json. The normal frontend check passed with the evidence present. The changed script was formatted and linted directly. No application source exclusion.
- P3 F03, V18 and SG17. The live register said CP9 was withheld. Updated the gate and status to distinguish local review from outstanding signed review. Earlier implementation checkpoint statements remain historical.
- Residual risk, V11/V27. Slow first presentation remains reproducible. Owner-approved local measurement scope retained. No release budget waived.
- Unverified externally, V13/V20. The engine matrix is prior execution evidence. Screenshots and a single latest harness report cannot independently reconstruct every browser execution. No runtime change in CP9.
- Approved deferral, V22/V37. No live money, discretionary repairs, appeal adjudication, quarantine release or force-retry authority.

## Workstream matrix

|Area|Evidence examined and determination|Boundary or remaining action|
|---|---|---|
|A01 Repository|Compared exact 58 paths, Git references, unstaged changes, whitespace and common secret patterns. No generated evidence in inventory.|Local refs only. Pattern checks are not exhaustive.|
|A02 Architecture|Monolith, typed frontend adapters and existing domain boundaries retained. V0026 replaces two functions. No public contract, table, event, dependency or policy addition identified.|Deployment descriptors are templates.|
|A03 Environment|Release.validate precedes Spring and migration dispatch. Profile, database, CA, release token, simulation and credential checks align with ReleaseTest. Deployment checks built origins against process origins.|Real tier secret delivery and conflicting platform overrides require managed environment verification.|
|A04 Deployment|Reviewed non-root frontend image, context exclusions, release.json, upstream CA verification, TLS and restricted loopback backend. Browser origins separated.|No Docker or ingress execution. Verify firewall, trusted proxy and egress externally.|
|A05 Participant|IdentityConfig binds redirect and participant origin. Exact-cookie validation and CSRF separation retained. Focused session generation and adapter checks passed.|OAuth provider and withdrawal tests use controlled evidence.|
|A06 Staff|StaffGateway pins issuer and verification key. Boundary does not accept browser decision proof. Missing trusted authorization callback denies reserve and acknowledge.|No operational gateway attached. Key provenance and real MFA require issuer validation.|
|A07 GitHub|GitHubAppTest, GitHubPullRequestsTest and IdentityIT cover controlled installation, selected public scope, PR evidence, failed authority and conflicting receipts. Retain digest evidence and deny stale grants.|Sandbox proof and independent key rotation pending.|
|A08 Concurrency|Retained 59ec2b33-ef66-499f-a897-4edbf80cda5b server.log contains deadlock at 01:14:50.735 with finance_step, finance_guard and governance. V0018 acquired business rows before the account guard. V0026 orders sponsor and reviewer shared locks by ID before proposal, issue and funding for dispatch and activation. Timeout does not take that guard.|Only affected rows, no global lock. See [lock analysis](B17_RELEASE_ARCHITECTURE.md). No assertion of universal deadlock freedom.|
|A09 Finance|Receipt commits separately from activation. Resolution locks known parties before ordered advisory and issue, bounty, claim and funding locks. Revalidation remains mandatory. IdentityIT waits on pg_blocking_pids before review and checks one dispatch, stable receipt and replayed confirmation with one allocation.|Simulation only. Unknown outcomes require reconciliation. No speculative resend.|
|A10 Migrations|Compared 25 SQL sources with HEAD and counted 26 packaged migrations. No fixture.sql, test-support SQL or operations.sql in JAR. Database checks test_effect and test_fault outside test. Native upgrade and fresh results retained.|No historical rollback SQL. Canonical inventory and support relations have different scopes.|
|A11 Recovery|Reviewed recovery, WAL and PITR scripts and [drill](B17_DATABASE_RECOVERY.md). Four encrypted archives, 838 ms marker interval and 7111 ms restore are historical local samples.|Independent custody, withdrawal checks at scale and actual production objectives unproven.|
|A12 Authorization|IdentityIT and OperatorIT retain tenant revocation and independent authority cases. Conditional reads must recheck disclosure. Aggregate operations SQL gives no repair endpoint.|Repeat with separate staging principals.|
|A13 Transport|Boundary allowlists headers, checks duplicate cookies, caps request bodies and aborts upstream. Session generation fences, visibility revalidation and denial invalidation retained. Focused adapter tests passed.|Observed 55083 ms foreground rediscovery is one local sample.|
|A14 Privacy|Reviewed correlation categories, key inputs, bundle exclusions and candidate filenames. No raw request bodies added to correlation logs. UUID correlation values remain linkable.|Custodian rotation, retention schedule and privacy sign-off pending.|
|A15 Observability|CorrelationFilter logs category, status and elapsed time under diagnostics. Private SQL and schedule outcomes support triage.|No proven end-to-end pager or production alert delivery.|
|A16 Reliability|Native restart, controlled outage, interrupted command and bounded worker evidence reviewed. Do not treat an interrupted read as a successful command.|Full topology interruption and failover pending.|
|A17 Performance|42 Tab measurements and six Practice saves in [performance report](B17_PERFORMANCE_REPORT.md). 44 JSON captures include instrumented runs. Early homepage cold 344/448/768 ms min/median/max, warm 24/32/40. Preserve 1448 ms historical maximum.|V11 passed diagnostics only. Representative route and device p75 INP target remains 200 ms.|
|A18 Browsers|Installed Playwright resolves isolated Firefox 1586 and executable exists. Exact button role and name retained. Recorded four Save matches. Chrome 159, Edge 159, Firefox 162 and WebKit 27.2 reported funding 202 after correction. WebKit restart read 502 retained.|See [browser evidence](B17_BROWSER_QUALIFICATION.md). No CP9 browser rerun.|
|A19 Accessibility|Eight focus directories with two captures each corroborate prior checks. Compared original clipped skip ring to final inset focus. Keyboard and reduced motion controls retained.|Directories alone cannot prove assertions. Physical Android/iOS, NVDA, VoiceOver, contrast and zoom review outstanding.|
|A20 Visual|Counted 80 width captures plus settings-light in szp8ef. Opening and closing 1280 by 800 homepage hashes both 6efcc3cb34811082531ae77e9390fd64d30c0eae9d275197eeef9ef9daff7de2. Visible artwork and sample disclosure retained.|Single-state equality does not prove all dashboard and theme combinations.|
|A21 Delivery|Workflow retains frozen dependency install, build before tests, SQL checks and separate artifact generation. artifacts.mjs rejects dirty CI input, hashes copies and enumerates dependencies.|Unsigned inventory is not signed provenance. Hosted clean run, protected promotion and image verification outstanding.|
|A22 Rollback|Reviewed rollback.mjs and [replacement evidence](B17_IMPLEMENTATION_REPORT.md). Previous application used matching local dependencies. Startup, status and branding checks cover application replacement. Preserve V0026 on rollback.|Require compatible previous artifact and separate ledger reconciliation. No production rollback proof.|
|A23 Governance|Reviewed [incident procedures](B17_RELEASE_RUNBOOK.md) and [observability](B17_OBSERVABILITY_RUNBOOK.md). Escalate uncertain finance, provider loss, credential compromise and withdrawal to independent owners. Park exhausted work.|Owner roster, jurisdictional review and signed walkthrough missing.|
|A24 Regression|XML case identities, browser harness, Node scripts and graph reconciled below. Historical failures retained.|Repeated runs do not add unique coverage.|
|A25 Classification|The following matrices preserve open requirements and external controls.|No release state granted.|

## Test evidence

Parsed 17 Surefire and five Failsafe XML files, checking unique suite and case identities and absence of failure, error or skip elements. 67 unit and architecture plus 198 native PostgreSQL and one BrowserQualification. IdentityIT contributes 145 cases including the coordinated financial regression. Prior 603 frontend, 34 focused and one trusted HTTPS yield **904** total. Count each browser harness once. The ten F14 groups, 15 application journeys and 120 B16 obligations remain separate traceability units. No new unique test claimed.

CP9 repeated 34 focused cases with zero failures or skips. Production graph checked 38 static and 262 server artifacts with zero reachable historical fixture modules. The 22 HTML outputs include 20 app pages and framework 404 and 500. The prerender manifest counts routes differently including mark.svg. No new production build or native cluster was necessary for a diagnostics-only correction.

## Verification reconciliation

Each row combines the original planned acceptance test and the prior execution record with the CP9 workstream and residual prerequisite. Local means controlled Windows evidence. Pending and blocked rows withhold promotion. See the numbered workstream for implementation details.

|ID|State|Acceptance|Environment or dependency|Execution evidence|CP9 workstream and outcome|Risk or gate|
|---|---|---|---|---|---|---|
|V01|A|Allowed routes succeed and cross-realm traffic fails, record route matrix|D01–02 platform, local|Controlled realm probes and browser routes, security record. Private edge isolation still requires staging.|A02 Passed locally|Realm probes only, verify private routing|
|V02|A|Run four profile matrices and invalid combinations, retain startup outcomes|D02 app owner, local|ReleaseTest and b17-release validate profile guards and negative inputs. Full deployed boot pending.|A03 Passed locally|Invalid inputs tested, deployed boot unproven|
|V03|A|Rotate test set, reject stale keys and scan output, save redacted denial log|D03 security, local|TLS boundary, provider key denials and output review. Custodian rotation drill outstanding.|A14 Implemented, verification pending|Require scoped rotation transcript|
|V04|A|Launch isolated clean target, drain, replace and roll back, record digests|D01–02 platform, local|Build and loopback replacement drill. Clean image deployment remains unproven.|A04 Implemented, verification pending|Require clean isolated deployment|
|V05|A|Compare grants, checksums, locks and reconciled snapshots after recovery, timed transcript|D04 DBA, local|Native upgrade, restart, rename, logical and targeted restore in database record. Independent storage pending.|A10 Passed locally|Local native only, verify managed restore|
|V06|A|Test OAuth lifecycle, MFA freshness, role loss and denial of forged decision input, session matrix|D05 security, local|IdentityIT, GatewayFixture and journeys. No external MFA issuer.|A05 Passed locally|Controlled issuer only|
|V07|A|Exercise selected scope, exact PR, stale authority, redelivery and quota fixtures, receipt summary|D06 provider owner, local|IdentityIT and GitHubAppTest controlled stale authority and receipt cases. Real sandbox required.|A07 Passed locally|No live installation|
|V08|A|Reject live inputs, race replay and hold states, retain zero-egress and balanced journal proof|D07 independent finance, local|V0026 coordinated dispatch and review, rollback, stable command, one activation, simulated native finance races and journal reconciliation. Egress policy needs infrastructure.|A09 Passed locally|Controlled replay and journals only|
|V09|A|Run architecture threat matrix and dependency triage, attach denial and review record with no material open risk|D03/08 security, local|Security record and architecture checks. Independent review and current advisory clearance outstanding.|A12 Implemented, verification pending|Require independent threat and advisory review|
|V10|A|Inject synthetic lag, DB loss and signature errors, record redacted alarms and recovery|D12 on-call, local|Private aggregate SQL and structured events. No production pager, full alarm injection pending.|A15 Implemented, verification pending|Alarm delivery unverified|
|V11|A|Run cold and serial samples, publish timings and memory, triage each timeout|D09 performance owner, local|Owner confirmed bounded measurement and timeout triage. See final performance series, 42 Tab observations and six Practice saves with reload. Cold presentation risk persists. V27 remains blocked.|A17 Passed|Cold stall risk retained|
|V12|A|Interrupt each tier and worker, reconcile one durable effect and access after rollback, drill log|D04/08 platform, local|V0026 resolved the recorded inversion in a coordinated regression. Final WebKit 502 GET during deliberate restart recovered. Earlier aggregate 5xx unclassified. Command interruption, service and PG restart, parked work and rollback probes. Full tier failure drill pending.|A16 Implemented, verification pending|Full tier drill pending|
|V13|A|Run J01–15 on Chrome, Edge, Firefox and WebKit without skips, retain engine, version, assertion and failure register|D10 QA, local|J01-15 completed on all four engines with funding 202. Browser record retains Firefox 1572 failure, 1586 success and WebKit read interruption.|A18 Passed locally|Retained evidence only|
|V14|A|Compare approved routes and both themes, keyboard and motion checks, annotated exceptions|D10 design, local|Eight keyboard checks, corrected skip link, visual and motion samples. Full manual contrast, device and AT checks outstanding.|A19 Implemented, verification pending|Manual matrix incomplete|
|V15|A|Validate workflow, artifact inventory and unapproved deployment denial, retain dry-run trace|D11 release admin, local|Workflow order and unsigned local manifest generation. Hosted exact-tree verification outstanding.|A21 Implemented, verification pending|Hosted execution pending|
|V16|A|Tabletop consent loss, privileged incident and deletion hold, retain escalation timeline|D13 privacy lead, local|Release runbook desk exercise. Named incident team walkthrough pending.|A23 Implemented, verification pending|Obtain named walkthrough|
|V17|A|Second operator follows clean install and rollback instructions, retain signed walkthrough|D14 docs owner, local|Runbooks prepared. Second independent operator walkthrough and signature missing.|A23 Blocked by external prerequisite|Second operator required|
|V18|A|Independent reviewer maps every obligation and residual risk to exact tree, signs scoped verdict|D14 independent reviewer, local|Local CP9 review completed. Independent signature outstanding.|A25 Blocked by external prerequisite|Signed exact-tree opinion missing|
|V19|A|Reconcile suite manifests and reports|Local isolated, existing tools|904 unique passes including one new native test. See implementation report. Hosted execution remains separate.|A24 Passed locally|Local reports, hosted separate|
|V20|A|Review CP9 matrices and targeted visual diffs|Chrome, existing TLS and fixtures|Prior B16 matrix, 81 images, 22 HTML outputs and sampled focus comparison. Full signed comparison outstanding.|A20 Implemented, verification pending|Targeted visual review only|
|V21|A|Review hosted results and graph logs|Actions access|Historical green only. Candidate hosted graph and clean checkout required.|A21 Blocked by external prerequisite|Hosted graph missing|
|V22|ALL|Check config denials and egress evidence|Every tier, no live keys|Simulated paths only. Live transfer prohibited across all states.|A09 Approved deferred capability|Real activity prohibited|
|V23|B|Controlled rollout, approval and rollback trace|Private staging, DNS, cert, registry|Local startup drill only. Signed promoted digest and staging rehearsal required.|A22 Blocked by external prerequisite|Controlled rollout missing|
|V24|B|Restore archive and prove withdrawal, grant and financial integrity|Staging, backup custody|Local PITR only. Production restore capacity, custody and timed objectives missing.|A11 Blocked by external prerequisite|Independent recovery target missing|
|V25|B|Run positive and negative gateway matrix, sanitized verdict|Staging, trusted authority|Controlled gateway fixtures only. Real independent issuer and settlement evidence missing.|A06 Blocked by external prerequisite|Issuer unavailable|
|V26|B|Execute external checklist, retain provider evidence|Staging, selected test repos and OAuth|Provider fixtures only. Sandbox installation, revocation and delivery evidence missing.|A07 Blocked by external prerequisite|Provider proof unavailable|
|V27|B|Run workload below, preserve histograms and resource data|Representative staging, capacity approval|Local performance samples only. Representative private environment and workload required.|A17 Blocked by external prerequisite|Representative workload absent|
|V28|B|Reviewer attestations and closed blockers|Staging candidate, qualified reviewers|Review preparation only. Independent security, privacy, legal and accessibility approvals missing.|A25 Blocked by external prerequisite|Independent attestations absent|
|V29|B|Inspect rules and denial evidence|GitHub admin and registry|Branch policy proposal only. Eligible reviewer and enforced rules absent.|A21 Blocked by external prerequisite|Host controls unverified|
|V30|B|Exercise private probes, paging and incident timeline|Staging, named responders|Runbook only. Actual private pager and acknowledgment exercise needed.|A15 Blocked by external prerequisite|Pager unavailable|
|V31|C|Manual matrix, speech and gesture findings|Phones, AT and reviewers|Desktop and scripted keyboard only. Physical device and AT sign-off missing.|A19 Blocked by external prerequisite|AT and hardware absent|
|V32|C|Repeat matrix and document any engine differences|Supported OS and browser access|Engine results only. Supported stable real channels and signed evidence required.|A18 Blocked by external prerequisite|Real channels pending|
|V33|B|Timestamp revocation, visibility and denial, record stale window, requests/minute, CPU, bytes and battery impact where measurable|Staging, independent accounts|Local foreground seat loss 55083 ms and denial tests. Target topology and battery measurement pending.|A13 Implemented, verification pending|Staging recheck pending|
|V34|C|Controlled prelaunch capacity and failover rehearsal with integrity comparisons|Equivalent isolated target and budget|No production traffic rehearsal. Require peak load and controlled failover with integrity checks.|A16 Blocked by external prerequisite|Peak rehearsal absent|
|V35|C|Inspect public copy and ownership attestations|Launch candidate, counsel and owner|Simulation disclosures retained. Owner, support and jurisdictional review pending.|A23 Blocked by external prerequisite|Owner review pending|
|V36|C|Independent signed evidence manifest and explicit go/no-go|Exact production digest, owner and reviewers|No launch approval. Exact release digest and approvals required.|A25 Blocked by external prerequisite|No go-live authority|
|V37|A|Tabletop disputed evidence, stuck delivery and financial contradiction, retain escalation and denial evidence|Local fixtures and independent policy review D15|D15 desk exercise in runbook plus historical denial tests. No discretionary remediation authority.|A23 Passed locally|No new powers, independent review outstanding|

## Safeguard reconciliation

|ID|Binding control|Evidence reviewed|CP9 result|
|---|---|---|---|
|SG01|Boot rejects missing or mixed profiles and unsafe defaults|ReleaseTest and b17-release reject mixed origins and missing interlock. Target boot pending.|A03 Local check, managed boot pending|
|SG02|Keep private material out of browser, logs and artifacts, prove rotation|TLS material guard rejects in-tree keys. Graph and output review cover leaks. External rotation pending.|A14 Rotation pending|
|SG03|Separate host cookies, sessions, CSRF and staff authority|Boundary TLS and signed-in tests reject cross-host cookie and staff trust confusion. External edge pending.|A06 Local separation preserved|
|SG04|Reject live money paths and unapproved financial correction|Live mode rejected by release tests. Simulated provider only. Verify external deny rules before exposure.|A09 Simulation enforced|
|SG05|Protect V0001–25 and runtime least privilege|V0026 function upgrade, 26 and zero, prior checksums and fixture exclusion. No historical diff. External network isolation pending.|A10 Local checks preserved|
|SG06|Require independent recovery keys and isolated reconciliation|V0026 logical and targeted recovery passed. Encrypted recovery rejects corruption and excludes later marker. Independent storage and keys pending.|A11 Custody pending|
|SG07|Drain and roll back compatible digests only|Rollback script injects missing authorization. Local frontend only, no signed deployment.|A22 Compatible drill only|
|SG08|Reject reachable synthetic fixtures on outage and in build|Graph test and unavailable-session assertions reject fixture fallback. Recheck hosted build.|A21 Graph passed|
|SG09|Require denial evidence for threat model controls|Threat fixtures reject invalid authority and input. Independent review remains open.|A12 Review pending|
|SG10|Recheck tenant, consent and publication at disclosure and restore|IdentityIT withdrawal and stale replay cases plus restored hashes. Recheck private recovery projections.|A12 Staging restore pending|
|SG11|Restrict logs to safe fields and restrict audit access separately|SQL aggregate-only inspection, correlation logging and header denial. Sink ACLs and retention pending.|A15 Retention pending|
|SG12|Report load, environment and all failures with percentiles|Performance report includes the additional V11 series separately from all 54 exploratory and matched observations, guest failure history and active revocation. No saturation evidence.|A17 Local diagnostics only|
|SG13|Preserve keyboard, motion, AT and chart alternatives|First Tab and Enter across four engines at two widths, Escape, chart Home and reduced motion probes. Manual AT and full contrast audit missing.|A19 Manual checks pending|
|SG14|Distinguish actual devices from engines and outages from authentication|Outage 502 separate from BrowserQualification. Chrome, Edge, Firefox 1586 and WebKit signed in. Device gates open.|A18 Devices pending|
|SG15|Require independent external provenance before provider claims|Controlled GitHub stale response denials. No external sandbox claim.|A07 External provenance pending|
|SG16|Protect CI order, approval and immutable artifacts|Workflow orders build before tests. Dirty CI checkout rejection in artifact script. Signature pending.|A21 Hosted controls pending|
|SG17|Preserve ancestry, recovery ref and reviewed change scope|Git ancestry and whitespace checks, unchanged recovery reference. No hosted branch change.|A01 Matched|
|SG18|Serialize heavy jobs and stop before 5 GiB reserve|Pre-run free-space guard and serial workloads. Recheck for every run, persistent samples consume disk.|A01 Reserve maintained|
|SG19|Block public exposure until signed launch gates|No deployment job or self-approval. Missing sign-off blocks exposure.|A25 Launch withheld|
|SG20|Never automatically repeat uncertain writes, preserve replay evidence|Dispatch rollback before I/O and duplicate evidence. Interrupted preference reply and restart rediscovery. No unknown financial retry.|A16 No unsafe resend identified|
|SG21|Fence obsolete responses and deny revoked authority on server|Authority generation and hidden cancellation tests, withdrawn seat journey. Background throttling remains.|A13 Local denial checks|
|SG22|Retain independent financial approval and immutable balanced journals|Ordered party locks, independent refusal, zero imbalanced journals in native verification. Real payment excluded.|A09 Controlled evidence only|
|SG23|Reject untrusted hook bodies and conflicting receipts|GitHubAppTest and native conflicting receipts. External hook validation pending.|A07 Fixture evidence only|
|SG24|Preserve all accepted historical tests and reporting boundaries|903 baseline plus one coordinated native case. Separate journey counts. No replacement of failures by outage coverage.|A24 904 retained|
|SG25|Escalate held decisions without adding operator powers or automatically replaying exhausted deliveries|Parked work and contradictory evidence exercise. No new release power or manual retry.|A23 Deferred powers withheld|

## Architecture decisions

|Decision|Approved direction|CP9 determination|
|---|---|---|
|B17-D01|A now, B after evidence, C only under load. Preserve monolith and portability|A02 Local monolith retained|
|B17-D02|Separate four profiles, immutable non-root artifacts and two ingress realms to prevent crossover|A03 Profiles bound, deployed test outstanding|
|B17-D03|Scoped external references and short-lived delivery identity to minimize exposure|A14 Custody remains external|
|B17-D04|Native disposable here, managed private PG17 with PITR later to reduce recovery burden. Approved 14/30-day windows and 15 min/4 h objectives|A11 Local rehearsal only|
|B17-D05|Independent MFA bridge to existing approved authority where possible, dedicated gateway otherwise, never browser proof|A06 Trusted gateway still required|
|B17-D06|Authorize planning for distinct OAuth, selected public App and B11 verifier, least grants prevent scope leakage|A07 Provider fixtures only|
|B17-D07|Simulation only, no public payment ingress, block real egress to contain irreversible risk|A09 Finance remains simulated|
|B17-D08|Keep generation fences, evaluate an active foreground rediscovery interval ≤60 s and revalidate on return before protected display. No push infrastructure|A13 Foreground result local only|
|B17-D09|Use approved qualification thresholds and bounded cold matrix in verification plan to expose contention|A17 No target change|
|B17-D10|Require four authenticated engines, physical mobile and AT review against WCAG 2.2 AA for inclusive use|A18–20 Engine scope only|
|B17-D11|Require PR checks, independent review, signed digest promotion and manual environments to prevent unreviewed deployment|A21 No signed release|
|B17-D12|Private metrics and redacted structured logs first, proposed 14-day operational log window to minimize disclosure|A15 Private metrics incomplete externally|
|B17-D13|Require independent data-class schedule, withdrawal and incident procedures before persistent users|A23 Privacy schedule pending|
|B17-D14|Adopt A/B/C, no promotion without independent BP40 evidence and separate owner decision|A25 No automatic promotion|
|B17-D15|Qualify detection, bounded retry and independent escalation only. Require separate approval for corrective accounting, quarantine release, appeals and new evidence powers|A23 No new discretionary authority|

## Release gates and recommendation

- A engineering qualification withheld. V03, V04, V09, V10, V12, V14–18, V20 and V21 need further evidence. Preserve an exact-tree review before release. CP9 source review does not sign that opinion.
- B deployment qualification withheld. Require A, controlled deployment, managed recovery, independent gateway, external GitHub sandbox, representative performance, private alerts, hosted controls and separate accounts.
- C public launch withheld. Require A and B plus physical devices and assistive technology, supported release channels, capacity and failover, privacy, accessibility, legal and business review and explicit signed launch decision.

See [external prerequisites](B17_EXTERNAL_PREREQUISITES.md). Recommend separate CP10 consideration of local work only. No production deployment or financial activation.

## Final unstaged inventory

60 paths, 24 tracked edits and 36 untracked. The two additional paths are frontend/.prettierignore and this audit. Existing diagnostic script and checkpoint wording updated within the original inventory.

- .github/workflows/backend.yml
- DEVELOPMENT_STATUS.md
- backend/database/operations.sql
- backend/database/verify.sql
- backend/src/main/java/com/mergebase/MergeBaseApplication.java
- backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java
- backend/src/main/java/com/mergebase/competition/infrastructure/CompetitionSchedule.java
- backend/src/main/java/com/mergebase/foundation/CorrelationFilter.java
- backend/src/main/java/com/mergebase/foundation/Database.java
- backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
- backend/src/main/java/com/mergebase/foundation/api/Release.java
- backend/src/main/java/com/mergebase/identity/infrastructure/IdentityConfig.java
- backend/src/main/java/com/mergebase/notifications/infrastructure/NotificationSchedule.java
- backend/src/main/java/com/mergebase/reputation/infrastructure/ReputationSchedule.java
- backend/src/main/resources/db/migration/V0026__funding_lock_order.sql
- backend/src/test/java/com/mergebase/foundation/ReleaseTest.java
- backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
- backend/src/test/resources/fixture.sql
- deploy/frontend.Dockerfile
- deploy/frontend.Dockerfile.dockerignore
- deploy/release.json
- docs/B17_BROWSER_QUALIFICATION.md
- docs/B17_DATABASE_RECOVERY.md
- docs/B17_DEPLOYMENT_GUIDE.md
- docs/B17_EXTERNAL_PREREQUISITES.md
- docs/B17_FINAL_AUDIT.md
- docs/B17_IMPLEMENTATION_PLAN.md
- docs/B17_IMPLEMENTATION_REPORT.md
- docs/B17_OBSERVABILITY_RUNBOOK.md
- docs/B17_PERFORMANCE_REPORT.md
- docs/B17_RELEASE_ARCHITECTURE.md
- docs/B17_RELEASE_ASSESSMENT.md
- docs/B17_RELEASE_DECISIONS.md
- docs/B17_RELEASE_RUNBOOK.md
- docs/B17_RELEASE_SAFEGUARDS.md
- docs/B17_SECURITY_QUALIFICATION.md
- docs/B17_VERIFICATION.md
- docs/B17_VERIFICATION_PLAN.md
- frontend/.prettierignore
- frontend/next.config.ts
- frontend/server/boundary.mjs
- frontend/server/deployment.mjs
- frontend/server/release.mjs
- frontend/server/tls.mjs
- frontend/src/components/layout/shell.tsx
- frontend/src/features/admin/staff.tsx
- frontend/src/services/api/session-store.ts
- frontend/src/services/api/transport.ts
- frontend/tests/b16-spring.mjs
- frontend/tests/b17-authority.mjs
- frontend/tests/b17-measure.mjs
- frontend/tests/b17-release.mjs
- frontend/tests/b17-render.mjs
- frontend/tests/b17-visual.mjs
- scripts/artifacts.mjs
- scripts/pitr.mjs
- scripts/recovery.mjs
- scripts/rollback.mjs
- scripts/verify-native.ps1
- scripts/wal.mjs
