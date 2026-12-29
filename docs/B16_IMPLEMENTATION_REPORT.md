# B16 implementation checkpoint

The product owner accepted CP1–CP9. The [final independent audit](B16_FINAL_AUDIT.md) supersedes the interim results and inventories below. They remain here to preserve the implementation history.

## Starting point

Branch `feature/b16-frontend-api-cutover` at `9f69f8e3d7c3f1dc3cb33e73edc3f47c19afa889`, tree `343ce447b2b95ffe643b59863d85aaefa103b1f5`. Clean start, empty index and tracked divergence 0/0. Verified 33 milestone suffixes plus B15, its CI correction and recovery reference `79d9b493b90f5a422bd9cff6bf6aaa668a49774d`.

## CP1 in progress

`frontend/operations.json` records method, route template and disposition. A separate test checks the 73 entries against OpenAPI, including 61 participant, eight staff, two refused identity and two excluded provider routes. This inventory measures routing only. No historical service member has been replaced.

The custom Node HTTPS entry point wraps Next and intercepts API requests before page rendering. The boundary forwards to fixed loopback Spring, restricts cookies by realm and filters headers. Navigation callbacks use fixed clean destinations. Non-navigation responses retain upstream statuses. The body ceiling is 256 KiB and the forwarding deadline is 15 seconds. Browser decision proof headers are excluded. The trusted gateway integration is outstanding.

The client foundation provides request cancellation, independent scope instances, generation checks, optional broadcast invalidation and immutable commands. Reusing an identical command preserves its key. Uncertain mutations are never automatically repeated. No persistent query store is introduced. Application subscriptions, automatic invalidation triggers, domain decoders and fixture separation remain incomplete. Existing pages still use historical providers. Do not use this checkout for live authentication.

## Local prerequisites

From frontend, the experimental entry point is `node server/local.mjs` after a production build. Set server-only MB_TLS_CERT and MB_TLS_KEY to absolute external paths for a browser-trusted PEM chain and matching private key covering DNS localhost and IP 127.0.0.1. Keep files outside the repository. The browser must validate both origins without exceptions. No trust store changes are automated. Participant HTTPS uses localhost port 3000 and staff HTTPS uses 127.0.0.1 port 3443. Spring uses loopback port 8080. A separate trusted staff gateway must establish staff binding and supply independent decision evidence. The local server does not mint either.

## Verification and limits

From frontend run `node --test --test-concurrency=1 tests/b16-boundary.mjs tests/b16-state.mjs` with loopback port 8080 free, JDK keytool and Node 24. The test binds a temporary HTTP fixture and uses an ephemeral certificate trusted only by its Node client. No browser trust or Spring session is established. Two boundary tests and five client tests passed. Targeted strict TypeScript passed after widening the initial generation from literal zero to number. Targeted ESLint and Prettier passed. See the [verification register](B16_VERIFICATION.md).

Only preliminary CP2 participant functions exist for bootstrap, OAuth start, role selection and logout. CP2 through CP8 remain unqualified. No fresh historical regression, authoritative journey, database rehearsal, browser, production build or hosted CI result is claimed. The original 866 tests and F14 groups remain historical evidence. CP9 and B17 have not started.

## Continuation checkpoint

This section supersedes the initial progress summary. The branch and HEAD matched. All 11 original files, 34 milestone ancestors, 120 requirements and F15 backup were present. The worktree now has 21 untracked files including these two documents. No tracked source, dependency, workflow, database or migration changed.

| Checkpoint | Classification             | Source and outstanding work                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CP1        | Verification blocked       | server/boundary.mjs now preserves Fetch Metadata and redirects callback errors to the actual sign-in route. Node trust covers only the test client. Browser trust and fixture separation remain open.                                                                                                                            |
| CP2        | Implementation in progress | participant.ts adds account retrieval, conditional settings, onboarding and completion. operator.ts handles discovery, challenge and exit. session-store.ts and features/identity/participant-controls.tsx are isolated from runtime. Gateway binding, MFA completion, onboarding UI and real session qualification remain open. |
| CP3        | Implementation in progress | market.ts adds search, page totals, facets, card summaries, bounded guest references, conditional account library and requests. Full detail, public specification, repository flows, disclosure checks on guest rendering and consumer integration remain open.                                                                  |
| CP4        | Implementation in progress | funding.ts decodes simulation receipts and initiates confirmed funding. polling.ts schedules read-only refresh. No assumption that funding establishes activation. Governance, competition, claims, contributions, historical projections and UI remain open.                                                                    |
| CP5        | Implementation in progress | education.ts adds catalogue summaries, progress and submission adapters. Questions, full results, publication, reputation, recruitment, organizations and UI remain open.                                                                                                                                                        |
| CP6        | Implementation in progress | notices.ts separates validator scopes, bulk confirmation, destination and preferences. polling.ts implements foreground scheduling. Full settings, staff reports and UI remain open.                                                                                                                                             |
| CP7        | Implementation in progress | Session store handles tab invalidation, expiry, page lifecycle and generation changes. Consumer integration, complete invalidation and production fixture exclusion remain open.                                                                                                                                                 |
| CP8        | Not started                | No full-stack journeys, production build, database rehearsal, browser qualification or historical regression executed.                                                                                                                                                                                                           |

All adapter paths above are under frontend/src/services/api unless otherwise indicated. Existing pages remain fixture driven. Do not use the experimental server as a qualified sign-in environment.

### Fresh evidence

Run from frontend with port 8080 unused. The four suites tests/b16-boundary.mjs, tests/b16-state.mjs, tests/b16-adapters.mjs and tests/b16-polling.mjs run sequentially with Node test concurrency 1. All 17 unique tests passed across focused runs, including the seven previous tests and ten additions. Rerunning the two boundary tests after correcting the callback destination added no unique tests. The adapter tests use controlled responses. Polling uses test clocks. Targeted TypeScript checked 12 source roots with the frontend tsconfig. Targeted Prettier and ESLint passed. This evidence does not establish successful Spring authentication or qualify production consumers.

### Operational handoff

Available memory samples ranged from 632 to 1132 MiB. Free disk was 13.43 GiB. At recovery Java had one process and PostgreSQL seven. Native PostgreSQL 17 was present with a listener on 5432. No Node or Chrome process was observed. Ports 3000, 3443 and 8080 were closed. No existing database was used.

MB_TLS_CERT and MB_TLS_KEY were absent. Neither inspected Windows personal certificate store exposed a matching local certificate with key. Set the two server process variables to external PEM paths as described above. Never send private material in chat. Verify both origins in a standard browser with no exception before connecting authoritative controls. Next qualify participant bootstrap and cookies with disposable Spring and native PostgreSQL, complete trusted gateway verification, and only then connect the isolated session and presentation components. Continue outstanding domain consumers and the historical service crosswalk before full regression. CP9 and B17 remain outside scope.

## Browser qualification and application cutover checkpoint

This update supersedes both earlier operational handoffs. Recovered all 21 expected files at the same branch and HEAD, with empty index, 34 milestone ancestors and unchanged F15 backup. No new runtime dependencies or production backend changes.

### CP1 — Browser trust verified

Both environment variables were inherited by the executing process. The external PEM paths resolved outside the checkout. Node verified the matching private key, SAN DNS localhost and IP 127.0.0.1, and validity from 2026-12-26 10:23:01 UTC to 2029-03-26 10:23:01 UTC. The shared server/tls.mjs loader rejects invalid material. No browser bundle requires the TLS paths. Chrome launched with MB variables filtered out.

Sandbox Chrome returned ERR_CERT_AUTHORITY_INVALID. Under the owner profile Chrome validated both HTTPS origins with ordinary certificate verification. No trust settings changed. Run node --test tests/b16-https.mjs from frontend with the three loopback ports free. This isolated forwarding check covers secure context, no-store, both cookie pairs, JS cookie isolation, realm separation, conditional requests, CSRF forwarding and untrusted proof exclusion. It uses an HTTP fixture. Full response decoding and production isolation are still open.

### CP2 — Controlled browser authentication passed, integration partial

Build frontend first and package backend tests. Run scripts/verify-native.ps1 -BrowserIdentity in a fresh PowerShell process with only the two approved TLS variables among MB and PG names. This mode uses a fresh complete schema, separate from the default full upgrade regression. Use no output pipeline around pg_ctl. One early pipeline held the process open. The verified disposable cluster was stopped and retained. All verification clusters were stopped without deleting evidence.

BrowserQualification uses the existing test-only IdentityIT provider and GatewayFixture. The production Next.js participant UI talks to Spring on loopback 8080. Playwright intercepts the GitHub authorization navigation entirely locally. A framed private pipe carries the challenge and controlled reply. This avoids mistaking Next startup text for a challenge. The provider checks the verifier. Browser coverage includes guest bootstrap, callback navigation, Review submission, completion, role switch and logout. The staff origin uses an isolated test page, gateway-bound cookie and signed test MFA assertion, independent operator session, Moderator capability and logout. The participant remained signed in after operator logout. No signing key reaches the browser.

Real staff deployment still requires the B03 enabled gateway, configured distinct HTTPS issuer and origin, pinned public key, operator proof secret, managed enrollment and provisioned operator, trusted binding delivery and independent decision proof injection. The browser test establishes no production gateway. Session expiry, reauthentication, revocation, stale writes and failure recovery need further UI checks. The participant setup form currently covers required review fields. Account editing, draft resumption and complete workspace navigation remain outstanding.

### CP3–CP8

- CP3 is partial. The marketplace page consumes server search, filters, counts, pagination, category, library and save commands. Guest references are separately stored and resolved against detail. The first real marketplace run exposed offset timestamps from PostgreSQL. The decoder now accepts explicit offsets and normalizes to UTC. The subsequent run passed. Practice marketplace horizontal overflow was checked at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. Guest history, sort parity, full details, repository installation and requests remain open.
- CP4 and CP5 remain partial adapter work. Governance, financial, competition, contributions, education, reputation, Passport, organizations and recruitment consumers still need cutover.
- CP6 now includes an inbox consumer, current counts, filters, snapshot confirmation, item validators, polling and separate destination checks. Navigating into historical dashboards remains unavailable here. Settings, supported operator screens and complete notification journeys remain open.
- CP7 is incomplete. Removed root mock session synchronization and extracted shared visual components. Historical providers still occur in role dashboards, admin, secondary identity routes, workflow details and editors, learning, profiles, recruitment and settings. Production fixture exclusion has not passed. No mock fallback is used by the new adapters.
- CP8 is partial. The historical frontend suite passed 603/603 including F14 A–J. Backend passed 66/66 unit, component and architecture plus 197/197 native, with PostgreSQL restart comparison. These 866 historical tests exclude the B16 tests. Fresh focused checks covered 15 adapter, state and polling tests, one Chrome TLS fixture test and one controlled Spring browser scenario. The previous two isolated boundary tests are historical evidence. Repeated browser executions do not increase the unique test count. J01 passed the controlled participant journey. J02 and J13 have partial evidence. J03–J12 and J14–J15 have no complete authoritative journey result. The restart check alone does not qualify J15.
- Production build generated 22 shells before inbox integration. Private values load client-side. Inventory verification initially failed on a stale F17 source index. Regenerating the index with the existing inventory command restored verification with all independent counts intact. Hosted CI, full accessibility, theme, motion, focus and screenshot qualification remain open.

Resource observations ranged from roughly 553 to 1585 MiB available RAM and 12.87–13.39 GiB free disk. The first production build used Next defaults with eleven static workers. Set MB_BOUNDED_BUILD=1 for a single static generation worker. No unrelated processes or databases were modified.

### Latest rerun and exact handoff

The subsequent bounded production build passed with the inbox included, generating all 22 shells with one worker. Full ESLint passed with zero warnings. Strict TypeScript and the final 603-test frontend rerun passed. The updated production Chrome and Spring test passed again, including an authorized unread count on the inbox page. This adds partial J12 evidence to J02 and J13. It does not establish a read-all, preference or destination journey. J01 remains the only complete journey. The latest available disk sample was 12.70 GiB.

The supported participant entry points are /auth/sign-in, /auth/sign-up, /workspace and /onboarding. The production HTTPS entry point is node server/local.mjs from frontend after a successful build. Standard next start does not host the HTTPS boundary. No live gateway or provider has been deployed. Do not use mixed historical and authoritative routes for production. A source scan found 21 feature files importing providers/mock directly. This is a source inventory, not a browser bundle count.

Resume with CP3 end-to-end guest/account library separation, details and recent history. Complete the remaining domain consumers, including secondary authentication and operator screens. Isolate the historical app graph and verify generated bundles, then finish J02–J15 and accessibility and visual checks. Retain the controlled identity run as a regression. Independent audit and B17 remain unauthorized.

### Unstaged inventory

The following 16 tracked edits and 30 untracked files are the checkpoint contents. M denotes a tracked edit and ?? an untracked file.

- `M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java`
- `M docs/F17_SOURCE_INDEX.md`
- `M frontend/next.config.ts`
- `M frontend/src/app/(identity)/auth/sign-in/page.tsx`
- `M frontend/src/app/(identity)/auth/sign-up/page.tsx`
- `M frontend/src/app/(identity)/layout.tsx`
- `M frontend/src/app/(identity)/onboarding/page.tsx`
- `M frontend/src/app/(identity)/workspace/notifications/page.tsx`
- `M frontend/src/app/(identity)/workspace/page.tsx`
- `M frontend/src/app/layout.tsx`
- `M frontend/src/app/marketplace/page.tsx`
- `M frontend/src/components/layout/application.tsx`
- `M frontend/src/components/layout/shell.tsx`
- `M frontend/src/features/identity/frame.tsx`
- `M frontend/src/features/marketplace/market.tsx`
- `M scripts/verify-native.ps1`
- `?? backend/src/test/java/com/mergebase/identity/infrastructure/BrowserQualification.java`
- `?? docs/B16_IMPLEMENTATION_REPORT.md`
- `?? docs/B16_VERIFICATION.md`
- `?? frontend/operations.json`
- `?? frontend/server/boundary.mjs`
- `?? frontend/server/local.mjs`
- `?? frontend/server/tls.mjs`
- `?? frontend/src/components/layout/workspace-shell.tsx`
- `?? frontend/src/features/identity/entry.tsx`
- `?? frontend/src/features/identity/participant-controls.tsx`
- `?? frontend/src/features/marketplace/branches.tsx`
- `?? frontend/src/features/marketplace/discovery.tsx`
- `?? frontend/src/features/notifications/inbox.tsx`
- `?? frontend/src/services/api/decode.ts`
- `?? frontend/src/services/api/education.ts`
- `?? frontend/src/services/api/funding.ts`
- `?? frontend/src/services/api/market.ts`
- `?? frontend/src/services/api/notices.ts`
- `?? frontend/src/services/api/operator.ts`
- `?? frontend/src/services/api/participant.ts`
- `?? frontend/src/services/api/polling.ts`
- `?? frontend/src/services/api/scope.ts`
- `?? frontend/src/services/api/session-store.ts`
- `?? frontend/src/services/api/transport.ts`
- `?? frontend/tests/b16-adapters.mjs`
- `?? frontend/tests/b16-boundary.mjs`
- `?? frontend/tests/b16-https.mjs`
- `?? frontend/tests/b16-polling.mjs`
- `?? frontend/tests/b16-spring.mjs`
- `?? frontend/tests/b16-state.mjs`

## Application integration after the HTTPS checkpoint

The entries above are checkpoint history. The latest application uses the Next route tree with same-origin HTTPS, the operation allowlist and typed adapters. The service-member crosswalk in F17_SOURCE_INDEX.md is preserved. Its 85 rows map to the consumers below by operation, including deliberately unavailable operations. A mapping alone provides no runtime proof.

### Historical consumer disposition

Paths are relative to frontend/src/features. Every original provider edge below is isolated from business routes. Preview retains only labeled public examples. The other modules remain for historical fixtures or local presentation. The role, target operations and required journey are listed per consumer family. For every remote read check loading, empty, denied, unavailable and current success. For writes also check pending, stale validators, uncertain outcomes, invalidation and confirmed success. See B16_VERIFICATION.md for actual coverage.

| Historical entry | Direct providers | Replacement responsibility, operations, authority and required checks |
| --- | --- | --- |
| admin/allocation.tsx | mock-identity | operator / operator, report, inspect, exit / staff MFA / J13 |
| admin/console.tsx | mock-admin | operator / operator, report, inspect, exit / staff MFA / J13 |
| company/shared.tsx | mock-company | tenancy / seats, editCompany, company, talent, collections, shortlist, send, advance, inbox, respond / Company seat or recipient / J10-11 |
| funder/dashboard.tsx | mock-funder | funding / portfolio, history, fund, receipt / sponsor / J04/07 |
| hunter/dashboard.tsx | mock-hunter | work / work, eligibility, participate, queue, attempts, submit / Hunter / J05-06 |
| identity/account.tsx | mock-identity | participant / session, authorize, onboarding, complete, selectRole, logout / current participant / J01/14 |
| identity/session.ts | mock-identity | participant / session, authorize, onboarding, complete, selectRole, logout / current participant / J01/14 |
| learning/checks.tsx | mock-learning | education / catalogue, progress, learn, assess, practice / public or Learner / J08 |
| learning/studio.tsx | mock-learning | education / catalogue, progress, learn, assess, practice / public or Learner / J08 |
| maintainer/dashboard.tsx | mock-maintainer | work, governance / governance, consent, decideConsent, review / independent maintainer / J03/06 |
| marketplace/library.ts | mock-identity | market / browse, opportunity, repositories, library, saveLibrary, requestIssue / public or owner / J02 |
| marketplace/service.ts | mock-marketplace | market / browse, opportunity, repositories, library, saveLibrary, requestIssue / public or owner / J02 |
| notifications/settings.tsx | mock-profile, mock-notifications | notices, profile, participant / notices, preferences, mark, destination, settings, saveSettings, publication, discoverability / owner / J09/11/12 |
| notifications/shared.tsx | mock-notifications | notices, profile, participant / notices, preferences, mark, destination, settings, saveSettings, publication, discoverability / owner / J09/11/12 |
| preview/index.ts | mock-preview | preview samples / no operation / public illustrations / graph |
| profile/profile.tsx | mock-profile | profile / myProfile, publicCard, passport, publication / owner or current public disclosure / J09 |
| profile/studio.tsx | mock-profile | profile / myProfile, publicCard, passport, publication / owner or current public disclosure / J09 |
| workflows/detail.tsx | mock-workflows | governance, work, market, funding / drafts, saveDraft, discard, propose, proposals, spec, consent, participate, fund, receipt / authorized role / J02-07 |
| workflows/editor.tsx | mock-workflows | governance, work, market, funding / drafts, saveDraft, discard, propose, proposals, spec, consent, participate, fund, receipt / authorized role / J02-07 |
| workflows/participation.tsx | mock-workflows | governance, work, market, funding / drafts, saveDraft, discard, propose, proposals, spec, consent, participate, fund, receipt / authorized role / J02-07 |
| workflows/studio.tsx | mock-workflows | governance, work, market, funding / drafts, saveDraft, discard, propose, proposals, spec, consent, participate, fund, receipt / authorized role / J02-07 |

Member groups retained from F17 include Admin 7, Company 6, Funder 4, Hunter 7, Identity 15, Learning 2, Maintainer 4, Marketplace 4, Library 2, Settings 3, Notification 3, Preview 1, Profile 4 and Workflow 23. Library uses market. Settings spans participant, profile and notices. No fixture operator directory, password recovery simulation, identity link/unlink, arbitrary payout control or synthetic score is brought forward. Staff verification uses the isolated gateway harness. The production console cannot supply independent financial proofs. Acknowledgement and settlement authorization remain unavailable.

Run node tests/b16-graph.mjs --build from frontend after building to obtain each indirect source edge and its runtime or isolated disposition. The graph follows static imports, re-exports and literal dynamic imports from app entries. Only the two preview modules may import mocks/preview.ts. Generated JavaScript checks search for historical provider storage markers. Neither check proves arbitrary dynamic code safe.

### Consumer boundaries and limitations

Guest saved and recent entries are bounded keys rechecked through detail reads. Guest search is title-only and sequential, and guest ordering follows storage. No import into account state. Draft and proposal screens use separate typed commands. Financial screens retain simulated labels, exact amounts and read-only reconciliation. Technical review has no settlement power. Lessons use edition-bound submissions. Publication and recruitment consent use different validators. Organization selection reloads into a freshly checked seat. State issued externally is required for installation registration. External notification delivery remains inactive.

Remaining gaps include complete pagination on role and tenant lists, rich dashboard and chart parity, collection editing and side-by-side comparison, complete consent supersession and revocation testing, production gateway integration, unknown command recovery and end-to-end durable restart qualification. A scope conflict can clear other open forms. Guest library latency and authorization changes while a page stays open need additional measurement. No production provider, live funds or hosted CI execution. B17 operational qualification remains separate.

## Latest local qualification

The branch remains feature/b16-frontend-api-cutover at 9f69f8e3d7c3f1dc3cb33e73edc3f47c19afa889. The index is empty. No production Java, historical migration, runtime dependency or workflow changed. PostgreSQL ran in isolated disposable clusters. Observed free memory ranged from about 1.1 to 2.3 GiB during later checks. Disk headroom fell from about 12.7 to 11.6 GiB. Clusters were stopped and retained. No hosted run was performed.

### Journeys and evidence

BrowserQualification drives built Next, Spring and PostgreSQL through trusted Chrome. The isolated fixture supplies controlled OAuth, staff MFA and test curriculum. It projects notices through the backend worker. Only the listed steps were asserted.

| Journey | Result | Evidence or gap |
| --- | --- | --- |
| J01 | Passed | Guest, controlled OAuth callback, onboarding, Learner and Hunter rotation, logout |
| J02 | Partial | Guest save and reload, account isolation, practice list, saved detail and recent history. Other categories and revocation pending |
| J03 | Pending | No integrated proposal and independent consent sequence |
| J04 | Partial | Adapter checks for pending and inconsistent receipts only |
| J05 | Pending | No browser queue contention or reservation proof |
| J06 | Pending | No integrated submission and independent review |
| J07 | Blocked | No independent gateway financial decision proof in the application |
| J08 | Partial | Enrollment, lesson completion, assessment with authoritative grade, matched practice and projected notice. Edition changes and milestone history pending |
| J09 | Partial | Public card, Passport, undisclosed biography, unpublish and denied Passport. Professional evidence correction pending |
| J10 | Pending | No multi-tenant introduction sequence |
| J11 | Partial | Two grant and withdrawal cycles on an empty inbox. No obsolete-interest proof |
| J12 | Partial | Individual read and unread, archive and restore, bulk confirmation, zero unread, destination and persisted preferences. Polling tested separately, concurrent invalidation pending |
| J13 | Partial | Controlled gateway MFA, Moderator report, target inspection and operator logout. Financial decisions unavailable |
| J14 | Partial | Role rotation, independent logout, publication and consent changes. No complete account, seat, quarantine and late-response matrix |
| J15 | Partial | Native restart snapshots matched. Browser recovery across restart pending |

### Regression and visual evidence

The native run passed 66 unit and architecture tests and 197 native tests with restart. Two test helper methods were subsequently made package-visible for the controlled browser runner. The 263-test run predates that test-only visibility change. The expanded harness compiled and ran afterward. The frontend passed 603 historical tests including ten F14 groups. B16 added 23 focused tests, one trusted HTTPS test and one full-stack browser test. These total 891 unique passing tests across runs. Repeating suites and extending the single browser test do not add unique tests. No final suite failures, errors or skips. Earlier browser failures led to Hunter-only gating of the recipient inbox and moving logout broadcast after operator revocation. The shared learning revision was corrected across forms. Primary action contrast was corrected after screenshot review.

Strict TypeScript, ESLint, changed frontend formatting, production build (22 static pages), whitespace and architecture checks passed. Final fixture checks found zero reachable business fixtures and no historical storage markers in 38 static and 261 server JavaScript files. Architecture verification retained 85 service members across 14 services, 53 tables, 73 operations, 32 policies and 30 events. No OpenAPI or migration changes.

Local screenshots in frontend/.cache/b16-visual-Eiq0vM cover marketplace, settings, Passport and inbox at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 pixels. All 32 overflow assertions passed. The earlier set in b16-visual-yrlt8a remains ignored. Chrome restored focus to the read-all trigger after Escape and activated both themes by keyboard under reduced motion. This does not qualify all motion, charts, assistive technologies, validation, loading transitions or cross-browser behavior.

The verification register contains 48 passed, 60 implemented with verification pending, 10 documented limitations, one blocked (AD06) and one failed coverage gate (RG04). CP1 transport is locally qualified. CP2 has participant and controlled staff evidence. CP3 through CP7 have outstanding application and authorization work. CP8 remains incomplete. No independent final audit readiness claim.

### Current unstaged files

```text
 M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
 M docs/F17_SOURCE_INDEX.md
 M frontend/next.config.ts
 M frontend/src/app/(identity)/auth/connect-github/page.tsx
 M frontend/src/app/(identity)/auth/recovery/page.tsx
 M frontend/src/app/(identity)/auth/sign-in/page.tsx
 M frontend/src/app/(identity)/auth/sign-up/page.tsx
 M frontend/src/app/(identity)/auth/verify/page.tsx
 M frontend/src/app/(identity)/layout.tsx
 M frontend/src/app/(identity)/onboarding/complete/page.tsx
 M frontend/src/app/(identity)/onboarding/page.tsx
 M frontend/src/app/(identity)/workspace/company/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/funder/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/hunter/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/learner/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/maintainer/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/notifications/page.tsx
 M frontend/src/app/(identity)/workspace/page.tsx
 M frontend/src/app/(identity)/workspace/settings/[[...path]]/page.tsx
 M frontend/src/app/(workflows)/bounties/[id]/page.tsx
 M frontend/src/app/(workflows)/bounties/create/page.tsx
 M frontend/src/app/(workflows)/bounties/drafts/page.tsx
 M frontend/src/app/(workflows)/issues/[id]/page.tsx
 M frontend/src/app/(workflows)/layout.tsx
 M frontend/src/app/(workflows)/practice/[id]/page.tsx
 M frontend/src/app/(workflows)/requests/[id]/page.tsx
 M frontend/src/app/(workflows)/requests/create/page.tsx
 M frontend/src/app/admin/[[...path]]/page.tsx
 M frontend/src/app/companies/[slug]/page.tsx
 M frontend/src/app/developers/[slug]/[[...path]]/page.tsx
 M frontend/src/app/layout.tsx
 M frontend/src/app/learn/[[...path]]/page.tsx
 M frontend/src/app/marketplace/page.tsx
 M frontend/src/app/practice/page.tsx
 M frontend/src/components/layout/application.tsx
 M frontend/src/components/layout/shell.tsx
 M frontend/src/features/company/introduction.tsx
 M frontend/src/features/company/shared.tsx
 M frontend/src/features/identity/frame.tsx
 M frontend/src/features/marketplace/market.tsx
 M frontend/src/features/notifications/hub.css
 M frontend/src/features/preview/index.ts
 M frontend/src/features/preview/workspace.tsx
 M scripts/verify-native.ps1
?? backend/src/test/java/com/mergebase/identity/infrastructure/BrowserQualification.java
?? docs/B16_IMPLEMENTATION_REPORT.md
?? docs/B16_VERIFICATION.md
?? frontend/operations.json
?? frontend/server/boundary.mjs
?? frontend/server/local.mjs
?? frontend/server/tls.mjs
?? frontend/src/components/layout/workspace-shell.tsx
?? frontend/src/features/admin/staff.tsx
?? frontend/src/features/company/introductions-api.tsx
?? frontend/src/features/company/tenant.tsx
?? frontend/src/features/company/weave.tsx
?? frontend/src/features/identity/desk.tsx
?? frontend/src/features/identity/entry.tsx
?? frontend/src/features/identity/live.tsx
?? frontend/src/features/identity/participant-controls.tsx
?? frontend/src/features/learning/education.tsx
?? frontend/src/features/marketplace/branches.tsx
?? frontend/src/features/marketplace/detail.tsx
?? frontend/src/features/marketplace/discovery.tsx
?? frontend/src/features/notifications/inbox.tsx
?? frontend/src/features/profile/publication.tsx
?? frontend/src/features/workflows/finance.tsx
?? frontend/src/features/workflows/governance.tsx
?? frontend/src/features/workflows/work.tsx
?? frontend/src/services/api/decode.ts
?? frontend/src/services/api/education.ts
?? frontend/src/services/api/funding.ts
?? frontend/src/services/api/governance.ts
?? frontend/src/services/api/market.ts
?? frontend/src/services/api/notices.ts
?? frontend/src/services/api/operator.ts
?? frontend/src/services/api/participant.ts
?? frontend/src/services/api/polling.ts
?? frontend/src/services/api/profile.ts
?? frontend/src/services/api/scope.ts
?? frontend/src/services/api/session-store.ts
?? frontend/src/services/api/tenancy.ts
?? frontend/src/services/api/transport.ts
?? frontend/src/services/api/work.ts
?? frontend/tests/b16-adapters.mjs
?? frontend/tests/b16-boundary.mjs
?? frontend/tests/b16-graph.mjs
?? frontend/tests/b16-https.mjs
?? frontend/tests/b16-polling.mjs
?? frontend/tests/b16-spring.mjs
?? frontend/tests/b16-state.mjs
```

## Engineering blocker resolution and current evidence

This section supersedes earlier checkpoint results. The earlier inventories and failures remain for traceability. The working branch and starting revision are unchanged. Only test helpers changed under backend. There are no production Java, migration, dependency or public contract additions.

### AD06 and RG04

AD06 now has a controlled independent issuer. The staff boundary accepts a server-side authorization function only for settlement reservation and dispute acknowledgement. A browser header cannot supply this proof. Without the issuer the boundary refuses the action with 403. The controlled test checks the approved target, action, body, validator and operator context and delegates to the existing test gateway in the native harness. Keys and raw proofs stay out of client code. The test exercises separate dispute, adjudication and finance authority, duplicate protection and accounting. No browser winner selection, real transfers or external exactly-once guarantee. Deployment still requires a separately managed trusted issuer.

RG04 remains failed. The browser run covers all fifteen areas, but individual assertions across layers do not prove every required application transition. Partial rows are mandatory B16 work. No original requirement was waived. The focused requirement register distinguishes assertion coverage from full journey coverage.

### Journey results

Chrome runs the production Next application against Spring and isolated PostgreSQL through tests/b16-spring.mjs and BrowserQualification. OAuth, source control, payment and gateway inputs are controlled. Named backend tests provide independent domain evidence.

| Journey | Result | Observed evidence and remaining scope |
| --- | --- | --- |
| J01 | Passed | Guest, controlled callback, onboarding, role rotation, session rediscovery and logout |
| J02 | Partial | Search, filters, sort, page two, details, guest persistence and separate account library, recent history. Current removal under live repository restriction still needs browser evidence |
| J03 | Partial | Sponsor creates and edits a reopened draft, submits an edition and a separate maintainer grants consent. Revocation exercised in a backend fixture. Browser denial, revocation and stale edition remain |
| J04 | Partial | Initiation at 2756 minor units, pending, simulated confirmation, activation, transaction history, unknown, failure and a confirmed intent without activation after consent loss. The UI flags a possible hold without inventing its reason. Quarantine needs browser qualification |
| J05 | Partial | Limited mode claim and exclusive queue join, departure, FIFO promotion, reservation and acceptance. Counts moved from 0:1:1 to 1:0:1. Open Race, concurrent capacity and effective expiry covered by competitionCrossBounty, competitionLastSlot and competitionLogicalExpiration at the backend only |
| J06 | Partial | Independent changes request, same PR revision, acceptance and professional projection with no payable movement. Rejection, cutoff and quarantine need application verification |
| J07 | Passed in simulation | Existing adjudicator fixture determines winner. Separate finance action, replay and payable check. Dispute acknowledgement does not release funds. See browserDecisions, hundredDollarAccounting and independentSettlementAndClosure |
| J08 | Partial | Catalogue, enrollment, lesson, submitted quiz with server grade 100%, matched practice and education milestone. The grade persisted after reload. Multi-page history still needs qualification |
| J09 | Partial | Owner, public card, Passport, education disclosure, hidden biography, print media with education visible and the action hidden, unpublish denial and reviewed contribution. Evidence correction needs an integrated invalidation check |
| J10 | Partial | Two organizations, tenant selection, discovery, saved candidate, comparison, custom creation, rename and membership, introduction and independent acceptance. Collection archival, comparison ceiling and later stages remain |
| J11 | Passed | Temporary publication restriction and restoration distinguished from consent withdrawal. Re-consent excludes old interest and dependent notice. New duplicate rejected with 409 |
| J12 | Partial | Read, unread, archive, restore, read-all, zero unread, destination, Escape focus return and preferences. Concurrent snapshot conflicts tested separately |
| J13 | Partial | Staff MFA, Moderator users, unsupported risk report, inspection, independent logout, dispute and finance actions. Full role and report matrix still pending |
| J14 | Partial | Account, role, seat, publication and consent transitions, expiry and delayed-result tests. Remote membership loss, repository restriction, quarantine and foreground restoration need combined browser proof. No instantaneous remote detection guarantee |
| J15 | Partial | Spring restart with preference and account library rediscovery. PostgreSQL restart comparison is separate. Interrupted command replay and obsolete grants across restart still need a combined browser check |

### Application changes and remaining limits

Maintainer access uses the role-appropriate repository projection. Sponsor drafts and seat lookups follow bounded cursors. Work, attempts, queue, governance, financial history, talent, introductions and collections use server pagination. The F15 chart and accessible table describe confirmed simulated amounts on the current page only. Money formatting no longer imports a historical marketplace provider. A page total cannot stand in for a global metric. Full dashboard parity, deep pages and independently succeeding settings commands during mixed failures remain B16 checks.

The first queue run used an already committed Hunter. The backend correctly refused promotion. A separate eligible Hunter now exercises FIFO without changing eligibility. The expiry test initially removed its window before cleanup. It now stops subscriptions first. Repeated executions count once.

### Regression and operational record

| Distinct automated cases | Passed |
| --- | ---: |
| Backend unit and architecture | 66 |
| Native integration | 197 |
| Historical frontend including ten original F14 scenarios | 603 |
| B16 adapters, transport boundary, polling and state | 28 |
| Trusted Chrome HTTPS cookie domains | 1 |
| Controlled Spring browser qualification | 1 |
| Total | 896 |

Final suite failures, errors and skips were zero. The full backend rerun includes the test helper visibility change. The isolated cluster applied 25 migrations, repeated with zero new migrations, matched the populated B15 comparison and PostgreSQL restart snapshot and stopped. The frontend-only chart cleanup required another browser run. The 603 historical and 28 focused cases passed again after the final chart loop refactor. The production build, graph and integrated browser including keyboard chart assertions ran afterwards. Earlier checkpoints, retries, 80 captures, browser probes and the ten embedded scenarios add zero to the distinct count. A cold run stopped before OAuth during guest practice. The cause was not isolated. Separate startup diagnostics and a 20-second guest timeout allowed the complete repeat to pass. The 7-second default resumes after sign-in. A cumulative retry count across interrupted sessions is unavailable.

Changed frontend formatting, full ESLint with zero warnings, strict nonincremental TypeScript, one-worker production build (22/22), architecture inventory, draft checks, 24 diagrams and both OpenAPI lint targets passed locally. The chart now builds its running series in a local loop after an ESLint render mutation finding. The production dependency walk found zero reachable historical business fixtures. Only explicitly non-authoritative previews are permitted. Generated marker scans covered 38 static and 263 server JavaScript files. These checks cannot prove absence of arbitrary encoded data. Architecture preserves 85 service members (67 remote and 18 client), 53 tables, 25 migrations, 73 operations, 95 schemas, 30 events and 32 policies. No hosted CI run.

### Browser and resource evidence

Chrome preserved the previous 32 checks and expanded coverage to marketplace, specification, learning, Passport, settings, inbox, company, funder, maintainer and hunter at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. The 80 checks include the repeated widths. The full-page captures live in ignored frontend/.cache/b16-visual-C0diQq. The overflow assertion allows one pixel. Keyboard chart, theme controls, invalid name input, focus after Escape and reduced motion in settings passed. Print emulation exposed the button style overriding the hide rule. A print-only utility now wins and the screen control returns. The prior inbox dark contrast correction remains. Full visual equivalence, contrast, asynchronous layout shift and assistive technology review are outstanding. No physical devices or screen readers were tested.

Chrome, Edge, cached Firefox 1572 and WebKit 2388 exercised a 375px unavailable session with a 502, visible message, focusable Refresh, reduced motion and no saved fixture control. Firefox's earlier locator timed out. The repeat used an in-page observation shared across engines. This is limited failure-path coverage. Authenticated workflows ran in Chrome only.

Sequential large workloads used a bounded build and isolated local databases. Free memory samples ranged from about 304 to 1706 MiB. Disk space moved from the previous 11.6 GiB checkpoint through 9.45 GiB to 9.55 GiB free, above the 5 GiB reserve. Samples are not peak measurements. No historical evidence was removed.

### Handoff and repository

The 120-row register records 107 focused passes, 12 pending and RG04 failed. The original ten limitations did not authorize deferring mandatory work. Remaining browser, dashboard, settings, accessibility and invalidation checks block independent audit. B17 operational work includes real gateway provisioning, deployment trust, scale and hosted checks only after B16 acceptance. No real payments, CP9 or B17 activity.

Branch feature/b16-frontend-api-cutover remains at 9f69f8e3d7c3f1dc3cb33e73edc3f47c19afa889 with tracked divergence 0/0. The 33 numbered prior milestone subjects, B15, its CI correction and the F15 recovery reference remain intact. Git whitespace checks and selected credential and artifact scans found no matches. Index empty. Current 46 tracked modifications and 48 untracked files follow.

```text
 M backend/src/test/java/com/mergebase/admin/infrastructure/ResolutionProbe.java
 M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
 M docs/F17_SOURCE_INDEX.md
 M frontend/next.config.ts
 M frontend/src/app/(identity)/auth/connect-github/page.tsx
 M frontend/src/app/(identity)/auth/recovery/page.tsx
 M frontend/src/app/(identity)/auth/sign-in/page.tsx
 M frontend/src/app/(identity)/auth/sign-up/page.tsx
 M frontend/src/app/(identity)/auth/verify/page.tsx
 M frontend/src/app/(identity)/layout.tsx
 M frontend/src/app/(identity)/onboarding/complete/page.tsx
 M frontend/src/app/(identity)/onboarding/page.tsx
 M frontend/src/app/(identity)/workspace/company/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/funder/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/hunter/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/learner/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/maintainer/[[...path]]/page.tsx
 M frontend/src/app/(identity)/workspace/notifications/page.tsx
 M frontend/src/app/(identity)/workspace/page.tsx
 M frontend/src/app/(identity)/workspace/settings/[[...path]]/page.tsx
 M frontend/src/app/(workflows)/bounties/[id]/page.tsx
 M frontend/src/app/(workflows)/bounties/create/page.tsx
 M frontend/src/app/(workflows)/bounties/drafts/page.tsx
 M frontend/src/app/(workflows)/issues/[id]/page.tsx
 M frontend/src/app/(workflows)/layout.tsx
 M frontend/src/app/(workflows)/practice/[id]/page.tsx
 M frontend/src/app/(workflows)/requests/[id]/page.tsx
 M frontend/src/app/(workflows)/requests/create/page.tsx
 M frontend/src/app/admin/[[...path]]/page.tsx
 M frontend/src/app/companies/[slug]/page.tsx
 M frontend/src/app/developers/[slug]/[[...path]]/page.tsx
 M frontend/src/app/layout.tsx
 M frontend/src/app/learn/[[...path]]/page.tsx
 M frontend/src/app/marketplace/page.tsx
 M frontend/src/app/practice/page.tsx
 M frontend/src/components/layout/application.tsx
 M frontend/src/components/layout/shell.tsx
 M frontend/src/features/company/introduction.tsx
 M frontend/src/features/company/shared.tsx
 M frontend/src/features/hunter/common.tsx
 M frontend/src/features/identity/frame.tsx
 M frontend/src/features/marketplace/market.tsx
 M frontend/src/features/notifications/hub.css
 M frontend/src/features/preview/index.ts
 M frontend/src/features/preview/workspace.tsx
 M scripts/verify-native.ps1
?? backend/src/test/java/com/mergebase/identity/infrastructure/BrowserQualification.java
?? docs/B16_IMPLEMENTATION_REPORT.md
?? docs/B16_VERIFICATION.md
?? frontend/operations.json
?? frontend/server/boundary.mjs
?? frontend/server/local.mjs
?? frontend/server/tls.mjs
?? frontend/src/components/layout/workspace-shell.tsx
?? frontend/src/features/admin/staff.tsx
?? frontend/src/features/company/introductions-api.tsx
?? frontend/src/features/company/tenant.tsx
?? frontend/src/features/company/weave.tsx
?? frontend/src/features/identity/desk.tsx
?? frontend/src/features/identity/entry.tsx
?? frontend/src/features/identity/live.tsx
?? frontend/src/features/identity/participant-controls.tsx
?? frontend/src/features/learning/education.tsx
?? frontend/src/features/marketplace/branches.tsx
?? frontend/src/features/marketplace/detail.tsx
?? frontend/src/features/marketplace/discovery.tsx
?? frontend/src/features/notifications/inbox.tsx
?? frontend/src/features/profile/publication.tsx
?? frontend/src/features/workflows/finance.tsx
?? frontend/src/features/workflows/governance.tsx
?? frontend/src/features/workflows/work.tsx
?? frontend/src/services/api/decode.ts
?? frontend/src/services/api/education.ts
?? frontend/src/services/api/funding.ts
?? frontend/src/services/api/governance.ts
?? frontend/src/services/api/market.ts
?? frontend/src/services/api/notices.ts
?? frontend/src/services/api/operator.ts
?? frontend/src/services/api/participant.ts
?? frontend/src/services/api/polling.ts
?? frontend/src/services/api/profile.ts
?? frontend/src/services/api/scope.ts
?? frontend/src/services/api/session-store.ts
?? frontend/src/services/api/tenancy.ts
?? frontend/src/services/api/transport.ts
?? frontend/src/services/api/work.ts
?? frontend/tests/b16-adapters.mjs
?? frontend/tests/b16-boundary.mjs
?? frontend/tests/b16-graph.mjs
?? frontend/tests/b16-https.mjs
?? frontend/tests/b16-polling.mjs
?? frontend/tests/b16-spring.mjs
?? frontend/tests/b16-state.mjs
?? frontend/tests/b16-unavailable.mjs
```

## Targeted closure after the 896-case checkpoint

This section and the first 120 rows of B16_VERIFICATION.md supersede the earlier disposition and counts. The targeted matrix preserves all 12 incoming IDs. The earlier ten provisional limitation labels reflected unfinished evidence. Simulation, public disclosure rules, current grants, staff-only authority and inactive external delivery still constrain the product.

### Journey evidence

The browser evidence comes from tests/b16-spring.mjs using production Next, Chrome, Spring and isolated native PostgreSQL. The application drives the real HTTP contracts. BrowserQualification, IdentityIT.browserWork, browserRecruitment and browserDecisions control provider inputs and query resulting state. Earlier sections retain the original assertions and the exact environment. No synthetic gateway is linked into the production build.

| ID | Browser and persistence evidence | Result |
| --- | --- | --- |
| J01 | Controlled OAuth, onboarding, participant rotation and independent staff exit. Guest practice startup timed out once before Save and passed on subsequent runs | Passed with intermittency |
| J02 | Guest isolation, saved and recent lists, server totals, search, facets, second page and exact disclosure. A saved Discover detail disappeared after repository suspension. Backend returned 404 and both lists emptied without category substitution | Passed |
| J03 | Sponsor edits conditional draft and submits immutable terms. Separate maintainers deny and grant then revoke. Native funding command refused on both adverse decisions. Chrome replayed an older validator with a new revocation. The server returned 412 and refresh still showed Granted before the current revocation. immutableReview checks edition and current authority. | Passed |
| J04 | Controlled intent, unknown, failed, confirmed, held and activated projections. A contradictory confirmation returned 409. Funded list excluded that issue and detail changed from Available to Restricted on reload. The adapter previously discarded this field. It now hides participation on restriction. No quarantine reason is inferred from a missing activation. No automatic payment write retries | Passed in simulation |
| J05 | Limited claim, exclusive queue and offer acceptance. Open Race blocked a busy Hunter, allowed simultaneous independent claims after withdrawal and offered no queue. A separate exclusive reservation consumed capacity then expired. Re-reading eligibility removed Accept. Native effective expiry, competitionCrossBounty and competitionLastSlot preserve allocation authority | Passed |
| J06 | Stable PR change and accepted revision, history, no payable movement. A separate overdue attempt refused changes with 410, accepted explicit independent rejection and retained the original attempt ID and seat. Native contributionFinancialHold and contributionAuthorityAndRollback exercise hold and access loss | Passed with additional native cutoff checks |
| J07 | Preserved controlled dispute acknowledgement, independent adjudication, settlement reservation, duplicate protection and payable assertion. Local issuer only | Passed in simulation |
| J08 | Enrollment, lesson, assessment, reload, matched practice and educational disclosure without fabricated professional or financial activity. Private progress now follows independent signed cursors. A focused test checks edition mismatch, later page and cursor loop | Passed |
| J09 | Published the accepted work, applied test_reputation invalidation and checked terminal history. Public card and Passport removed the work and returned to unrated Contribution and Experience. Printing and publication withdrawal remain exercised | Passed |
| J10 | Two seats, saved and comparison removal, custom rename, member removal and archive. Four comparisons accepted, fifth refused with 409. Hidden candidate displaced after consent loss and a native authorized reread returned four. Independent recipient accepted | Passed within tested stages |
| J11 | Temporary publication restored access. Recruitment withdrawal and re-consent excluded the old introduction and dependent notice. Duplicate introduction remained refused | Passed |
| J12 | Inbox individual, archive, restore, read-all, polling, navigation, preference conflict and focus restoration. The earlier inbox snapshot returned 412 after individual actions. Reopening the current snapshot allowed confirmed read-all and zero unread. | Passed |
| J13 | Independent staff login, MFA and inspection. Moderator common, user, repository and bounty reports, verification administrator, dispute and seven finance areas. Unsupported risk presents no inspection. Operator logout preserves participant session | Passed |
| J14 | Remote recruiter seat removed while away. A visibilitychange event after returning to the tab caused rediscovery without a manual reload. The organization and actions disappeared. Role changes, stale session generation, expired scope, repository suspension, consent and quarantine checked across browser and domain tests. No continuous background monitoring | Passed with scoped delayed-response test |
| J15 | Chrome interrupted a successful notification preference reply before application delivery. The UI announced uncertainty. Spring restarted, the browser rediscovered the account, the changed value persisted and only one successful response was intercepted. Saved library still belonged to the current account. Separate PostgreSQL restart compared durable snapshots | Passed |

### Independent settings and dashboard review

A stale notification validator returned 412 after another account edit succeeded. The account headline and previously muted category survived rediscovery. The corrected transport limits that particular 412 to preferences. A 403 still cancels protected work. Account, publication and recruitment retain separate validators. Theme controls affect presentation only. No cross-domain rollback is implied.

Reviewed Hunter claims and immutable revisions, maintainer governance and technical review, company seats and collection members, operator report rows, learning progress, public evidence, unread counts, and Funder portfolio and transactions. Page controls follow returned cursors. The funding series uses only confirmed simulated minor units on the current page, with an accessible table. Unsupported projections remain explicitly unavailable. No global totals inferred from partial lists.

### Visual and operational evidence

Manual review of the preserved 375px Hunter, Funder, inbox, Passport, marketplace, maintainer, settings and company images found the F15 dark surfaces, hierarchy, code typography, navigation, focus outlines and table presentation retained. Public aliases and long revision identifiers wrap on narrow cards. The private company form remains long on mobile. No new palette or typeface. The ignored frontend/.cache/b16-visual-Qf7UU4 directory contains 80 full-page Chrome captures at the same eight widths plus one desktop light capture. That light view revealed a selected appearance icon with pale foreground on pale background. The scoped CSS now overrides the general flow background. The subsequent production browser checks the actual computed selected icon and fill in both themes. Minimum contrast across sampled primary foreground and normal, secondary and muted text on three surfaces measured 5.48 to 1 light and 6.28 to 1 dark. The pre-fix capture is retained as evidence. Keyboard, reduced motion, focus restoration, validation, live announcements, chart data alternative and responsive overflow were exercised. These are sampled checks rather than exhaustive accessibility certification.
The loading probe holds the real session request on Chrome and Edge, checks status text and excludes a false empty message. Chrome, Edge, cached Firefox and WebKit then require a real 502, visible unavailable status, focusable Refresh and no saved fixture. The inbox supplies a separate actual empty state. Authenticated coverage is Chrome only. Screen readers and physical devices were not exercised. The brief requires truthful reporting of these environments and gives no mandatory device or reader combination.

A guest practice run timed out at the first Save control before OAuth under memory pressure. A subsequent instrumented run recorded guest 401 at 1076 ms and opportunities 200 at 1251 ms. No confirmed root cause. This remains a local timing risk. Separate harness failures included a duplicate variable, reading a response after navigation, a broad heading locator, and 429 from compressed multi-actor traffic. The suite now respects existing time windows. Controlled response interruption uses Chrome's response stage after the server has returned success. Repeated runs are excluded from unique counts.

### Final reconciliation and regression

All twelve incoming pending entries (MK09, GV05, GV09, LP10, RC04, RC05, AD03, AD07, UX01, UX07, UX08 and UX10) have scoped evidence in B16_VERIFICATION.md. RG04 closes on the fifteen journeys above together with the corresponding domain assertions. The browser checks user-visible state and the native suite checks persistence, conflicts, concurrency and deadline boundaries. The remote seat case uses a controlled visibilitychange event after tab return. The delayed-result check uses a controlled pending request in b16-state. These are separate checks. Physical devices, screen readers, comprehensive browser parity, hosted CI, production scale and external provider behavior were not tested.

| Final distinct cases | Passed |
| --- | ---: |
| Unit and architecture | 66 |
| Native PostgreSQL | 197 |
| Historical frontend, including F14 A through J | 603 |
| B16 focused tests | 31 |
| Chrome HTTPS | 1 |
| BrowserQualification | 1 |
| Total | 899 |

Zero final failures, errors or skips. Three new focused tests cover conditional isolation, restricted availability and paged progress. The unavailable probes, captures and repeated suite runs add no cases. Two full backend runs were made during targeted closure. The first produced one failure and one error in independentFinancialReconciliation and interruptedEvidence. The tests assumed their own webhook was next in a shared retry queue. Applying the existing earlier-delivery lock around each refresh left all historical assertions and receipts intact. The full repeat passed, including restart comparison. A later Chrome repeat encountered competing navigation after rejection. Waiting for review reload before logout fixed the harness and the full repeat passed. The final run rechecked the theme fix without duplicating screenshots. The cold-start interruption remains under observation.

Local formatting, ESLint, strict TypeScript, production build (22 static pages), architecture verification, draft checks, both OpenAPI descriptions and Git whitespace passed. The final source graph and 38 static plus 263 server scripts contained zero reachable historical business fixtures or flagged markers. Test providers remain isolated. Inventory remains 53 tables, 25 unchanged historical migrations, 73 operations, 95 schemas, 30 events, 32 policies and 85 traced service members. The B15 comparison matched 51 historical tables including five populated tables. No new dependency or public operation.

Initial free disk was 9.54 GiB. Observed samples remained above 5 GiB and the final check measured 7.30 GiB. Available RAM fell to about 339 MiB during one browser sample. Workloads ran sequentially. No historical captures or database files were deleted. Isolated servers stopped. The 94-file inventory immediately above remains current, with 46 modifications and 48 new files on the original feature branch, no staged files and zero tracked divergence. No commit, push, branch operation, CP9 or B17 work. Operational handoff remains subject to subsequent approval, including managed provider trust, hosted checks and deployment qualification. Financial processing remains simulated.

B16 implementation is ready for independent final engineering audit.
