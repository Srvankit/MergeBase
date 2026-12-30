# MergeBase

## B17 local engineering acceptance

All 36 milestones are implemented. [PR #49](https://github.com/Srvankit/MergeBase/pull/49) integrated the accepted B17 candidate into develop. The feature, pull request and develop checks passed. See the [hosted evidence](docs/B17_VERIFICATION.md#hosted-integration-evidence) and [current branch comparison](https://github.com/Srvankit/MergeBase/compare/main...develop). Engineering, deployment and public-launch qualification remain withheld. Financial processing is simulation-only. See [CP10 acceptance](docs/B17_PRODUCT_OWNER_ACCEPTANCE.md) and the [release gates](docs/B17_EXTERNAL_PREREQUISITES.md).

## B16 frontend API cutover

The application now uses authoritative backend APIs. If the backend is unavailable, the interface reports that state without substituting historical fixtures. Financial processing remains simulated.

The product owner accepted CP1–CP9 after the [independent local audit](docs/B16_FINAL_AUDIT.md) passed with documented limitations. Earlier milestone entries describe their respective checkpoints.

## B14 recruitment

[Independent audit](docs/B14_FINAL_AUDIT.md) passed with documented limitations. The final runs passed 254 backend and 603 frontend tests including all ten F14 groups. All 46 historical snapshots matched. Production qualification remains open.

The [B14 implementation report](docs/B14_IMPLEMENTATION_REPORT.md) tracks 442 requirements. Recruitment now uses independent consent, current B13 disclosure, organization-wide lists and lifetime introduction uniqueness. Withdrawing consent makes earlier introductions unavailable even after a new grant. The finalized frontend still uses its simulation.

## B13 reputation and publication

[Independent audit](docs/B13_FINAL_AUDIT.md) passed with documented limitations.
Local regression passed 242 backend and 603 frontend tests. All 44 historical
tables passed the populated upgrade comparison. Production qualification remains open.

The B13 backend adds private profiles, opt-in public cards and dynamic
Passports. The frontend still uses its simulated adapters. See the
[implementation report](docs/B13_IMPLEMENTATION_REPORT.md) for test scope
and outstanding production requirements.

## B12 winner resolution and financial integrity

[Local audit](docs/B12_FINAL_AUDIT.md) passed with documented limitations. 234 backend and 603 frontend tests passed. Financial processing remains simulated.

Local simulation covers adjudication, independent authorization and payout reconciliation. Real money remains disabled. See [approved decisions and boundaries](docs/WINNER_RESOLUTION_ARCHITECTURE.md). See the [B12 implementation report](docs/B12_IMPLEMENTATION_REPORT.md) for evidence and limitations.

## B11 · Contribution verification and technical review

[Submission and review architecture](docs/CONTRIBUTION_VERIFICATION_ARCHITECTURE.md) and [implementation report](docs/B11_IMPLEMENTATION_REPORT.md). See the [B11 local audit](docs/B11_FINAL_AUDIT.md) for limitations. Local verification uses controlled GitHub evidence. The frontend remains simulated. Technical acceptance does not authorize payment.

## B10 · Competition and queues

The [competition backend](docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md) coordinates paid claims, FIFO reservations and marketplace availability. [Implementation report](docs/B10_IMPLEMENTATION_REPORT.md) and [final audit](docs/B10_FINAL_AUDIT.md). Financial processing remains simulated and frontend integration is deferred.

## B09 · Marketplace discovery

The [backend marketplace](docs/MARKETPLACE_DISCOVERY_ARCHITECTURE.md) exposes four opportunity kinds, private saved and recent collections and issue requests. Financial activity remains simulated. The existing frontend remains on its previous provider pending adapter cutover. See the [B09 local audit](docs/B09_FINAL_AUDIT.md).

## B08 · Funding and activation

[Local financial simulation](docs/FUNDING_ACTIVATION_ARCHITECTURE.md) covers signed status evidence, holds and balanced activation journals. See the [final local audit](docs/B08_FINAL_AUDIT.md) for issue quarantine and unresolved obligations. No live provider or real collection.

## B07 · Bounty proposal governance

[Individual sponsorship and independent review](docs/BOUNTY_GOVERNANCE_ARCHITECTURE.md) are implemented locally. The [final audit](docs/B07_FINAL_AUDIT.md) documents the verification scope. The frontend remains simulated. No funding, paid activation or contribution workflow is enabled by consent.

## B06 · Learning and practice

The [local audit](docs/B06_FINAL_AUDIT.md) passed with documented limitations. The [backend implementation](docs/B06_IMPLEMENTATION_REPORT.md) adds versioned learning content, private progress, assessment grading and practice diagnostics. Read the [runbook](backend/README.md#b06-learning-and-practice) before local verification. The frontend still uses simulated providers. Production curriculum and participant history delivery remain pending. Educational outcomes confer no contribution verification, reputation or financial entitlement.

## B05 · GitHub repository synchronization · [Local audit passed with limitations](docs/B05_FINAL_AUDIT.md)

[Implementation report](docs/B05_IMPLEMENTATION_REPORT.md) and [runbook](backend/README.md#b05-repository-mirror). The backend adds a disabled-by-default, read-only public repository mirror with controlled provider tests. The frontend still uses simulation. No live App, webhook delivery or production access is certified.

## B04 · Company tenancy · [Local audit passed with limitations](docs/B04_FINAL_AUDIT.md)

The [implementation report](docs/B04_IMPLEMENTATION_REPORT.md) covers published company profiles, live participant seats and owner profile editing. The [internal runbook](backend/README.md#b04-company-tenancy) describes audited provisioning and membership controls. No invitations, public enrollment, transfer or frontend cutover.

## B03 · Administrative security boundary · Accepted locally with limitations

The [final audit](docs/B03_FINAL_AUDIT.md) covers separate operator identity, signed gateway proofs, MFA, sessions and scoped read authorization. Staff access defaults off. See the [operator runbook](backend/README.md#b03-operator-setup-and-release-gates) before any isolated verification. No live staff gateway, production operators or financial actions are enabled.

## B02 · Participant identity · Accepted locally with limitations

The [final audit](docs/B02_FINAL_AUDIT.md) covers nine working identity operations and two policy refusals, GitHub OAuth with PKCE, PostgreSQL sessions, least-privilege database access and B01 integration. OAuth is disabled by default. [Setup and safety](backend/README.md) covers isolated verification and the separate live-provider gate. The frontend continues to use simulated providers. No production authentication, staff access or money movement is enabled.

## B01 · Transaction infrastructure · Audited locally

The [B01 final audit](docs/B01_FINAL_AUDIT.md) describes durable command replay, audit records and fenced outbox delivery. The [backend runbook](backend/README.md) covers isolated PostgreSQL verification. No business endpoints, authentication, financial activity or scheduled event delivery are enabled.

## B00 · Backend foundation · Audited locally with documented limitations

The [Windows runbook](backend/README.md) covers the Java 21 build, isolated PostgreSQL tests and local probes. See the [final audit](docs/B00_FINAL_AUDIT.md) for validation and open gates. The backend exposes health only. The frontend continues to use simulated providers.

## F17 · Backend preparation · Finalized locally with documented limitations

The [F-series completion report](docs/F_SERIES_COMPLETION.md) records the accepted engineering direction, outstanding release gates and B00 prerequisites.

Start with the [architecture report](docs/F17_BACKEND_PREPARATION_REPORT.md), [OpenAPI draft](contracts/openapi/mergebase.json) and [B00 gates](docs/B00_READINESS_CHECKLIST.md). With the existing frontend dependencies installed, run `node architecture/verify.mjs` from the repository root to check source mappings and artifact consistency. The app still uses the same simulated providers. No live integration or backend is enabled.

## F16 · Engineering and security audit · Product-owner accepted and finalized locally within the frontend simulation scope

See the [cumulative report](docs/F16_ENGINEERING_SECURITY_AUDIT_REPORT.md) and [frontend trust boundaries](docs/FRONTEND_SECURITY_BOUNDARIES.md). Use fictional data only. Run `.\scripts\web.ps1 build` before `.\scripts\web.ps1 test` so the HTTP smoke checks exercise the current response policy.

## F15 · Visual transformation · Approved and finalized locally

Start locally with `.\scripts\web.ps1 dev` from the repository root. Run `.\scripts\web.ps1 test:visual` in another PowerShell terminal with Chrome available. See the [visual review report](docs/F15_VISUAL_TRANSFORMATION_REPORT.md) for the VR01–VR42 audit, performance and limitations. The gallery includes three matched moderator views from development alongside the production restriction. The local gallery in frontend/coverage/f15-review.html is intentionally excluded from source control.

## F14 · End-to-end mock integration

See the [guided demonstration](docs/PLATFORM_DEMONSTRATION_GUIDE.md), [integration architecture](docs/UNIFIED_MOCK_DATA_ARCHITECTURE.md) and [test instructions](docs/INTEGRATION_TESTING_ARCHITECTURE.md). With the development server running, use `.\scripts\web.ps1 test:integration` for the checkpoint journey and `.\scripts\web.ps1 test:journey` for the fresh browser workflow. Demo records remain local and all financial operations are simulations.

Learn. Contribute. Earn.

Open the [marketplace](http://127.0.0.1:3000/marketplace) to browse fictional opportunities. See [Marketplace frontend](docs/MARKETPLACE_FRONTEND.md) for sample URLs and local persistence. Run `.\scripts\web.ps1 test:market` with Chrome installed and the development server on port 3000.

MergeBase is a planned open-source developer economy platform. F02 adds the [public homepage](http://127.0.0.1:3000/) with interactive sample opportunities. No external accounts, payments or backend are connected.

With the dev server on port 3000 and Chrome installed, run `.\scripts\web.ps1 test:landing` in a second terminal from the repository root. This checks the homepage across eight widths, themes, motion preferences, keyboard interactions, anchors and selected accessibility rules. Screenshots are written to the ignored frontend/coverage folder.

## Design system

With the development server running, open the [component library](http://127.0.0.1:3000/design-system) or [simulated workspace](http://127.0.0.1:3000/design-system/application). Both return 404 in production. See the [interface guide](docs/DESIGN_SYSTEM.md) before building pages.

For browser checks, leave the development server running on port 3000. In another PowerShell window run `.\scripts\web.ps1 test:browser` from the root or `pnpm test:browser` inside frontend. Installed Google Chrome is required. Five local PNG captures go to frontend/coverage. The browser suite is separate from the production smoke and currency tests.

## Run locally

Use Node.js 24, pnpm 11.25.0 and Git. From the repository root in PowerShell with Node and pnpm on PATH run

```powershell
Set-Location frontend
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open http://127.0.0.1:3000. No environment file is required. See frontend/.env.example for optional display configuration.

On the original Windows workstation, the bundled Codex runtime is available outside PATH. From the **repository root** use these equivalents

```powershell
.\scripts\web.ps1 install --frozen-lockfile --ignore-scripts
.\scripts\web.ps1 dev
```

The Windows helper uses Node from `bin/node.exe` and pnpm from `node_modules/pnpm/bin/pnpm.cjs` under `$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node`. Codex updates or cache cleanup can replace, move or remove these files. The helper temporarily prepends the bundled bin directory to PATH and restores the previous location and PATH on return. Missing files cause exit code 1. On another machine or after cache removal, use the standard frontend commands above with the specified versions. Stop the server with Ctrl+C.

Keep dependency scripts disabled for this lockfile. Recheck install hooks, peer compatibility, the build and smoke test when changing dependencies or target platforms.

## Validate

Run inside frontend, or substitute .\scripts\web.ps1 for pnpm from the root.

```powershell
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

Use pnpm format to apply Prettier. Build before testing. The Node smoke test starts the compiled Next.js server on a free loopback port, checks the rendered homepage and shuts it down.

## Repository

- frontend contains @mergebase/web using Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui configuration and Lucide React.
- docs contains [product scope](docs/PRODUCT_OVERVIEW.md), [invariants](docs/BUSINESS_RULES.md), [architecture](docs/ARCHITECTURE.md), [frontend conventions](docs/FRONTEND_ARCHITECTURE.md), [contracts](docs/API_CONTRACTS.md), [design guidance](docs/DESIGN_GUIDELINES.md), [roadmap](docs/DEVELOPMENT_ROADMAP.md) and [decisions](docs/ARCHITECTURE_DECISIONS.md).
- scripts holds the PowerShell helper. backend, infrastructure and .github reserve future locations.
- Read AGENTS.md and DEVELOPMENT_STATUS.md before changes. See CHANGELOG.md for milestone history.

## F04 sandbox

With the local development server running, open [bounty details](http://127.0.0.1:3000/bounties/funded-1), [bounty studio](http://127.0.0.1:3000/bounties/create) or [community requests](http://127.0.0.1:3000/requests/create). Use fictional content only. Run `.\scripts\web.ps1 test:workflows` from the root. Screenshots go to the ignored frontend/coverage directory. Set RECORD=1 for optional Chrome screencast frames. See [workflow notes](docs/BOUNTY_CREATION_WORKFLOW.md).

## F05 identity preview

Open [demo sign in](http://127.0.0.1:3000/auth/sign-in) or [local registration](http://127.0.0.1:3000/auth/sign-up). Use fictional details only. There are no real credentials, accounts or external OAuth requests. Complete setup to open the [workspace](http://127.0.0.1:3000/workspace). Guest data stays separate. The development server must be running for `.\scripts\web.ps1 test:identity`. See [authentication](docs/AUTHENTICATION_FRONTEND.md) and [local isolation](docs/IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F06 Hunter workspace

Run `.\scripts\web.ps1 dev`, open [sign-in](http://127.0.0.1:3000/auth/sign-in) and select Ada. Complete onboarding with Hunter as the active role and open [the dashboard](http://127.0.0.1:3000/workspace/hunter). All records and financial figures are simulated. Use `.\scripts\web.ps1 test:hunter` against the local development server. See the [walkthrough](docs/HUNTER_DASHBOARD.md).

## F07 Funder workspace

Start `.\scripts\web.ps1 dev`, select Ada and activate Funder in [Workspace](http://127.0.0.1:3000/workspace). See the [route map and simulated financial workflows](docs/FUNDER_DASHBOARD.md). Run `.\scripts\web.ps1 test:funder` with Chrome and the dev server on port 3000. Local review gallery at `frontend/coverage/f07-review.html` is ignored by Git.

## F08 Maintainer workspace

Run `.\scripts\web.ps1 dev`, sign in as Ada and activate Maintainer. Open the [dashboard](http://127.0.0.1:3000/workspace/maintainer). See the [route map](docs/MAINTAINER_DASHBOARD.md) and [cross-role simulation](docs/CROSS_ROLE_WORKFLOW_INTEGRATION.md). With the dev server and Chrome, run `.\scripts\web.ps1 test:maintainer`.

## F09 administration

Start the local development server with `.\scripts\web.ps1 dev`. Open http://127.0.0.1:3000/admin/sign-in for the fictional operator flow. See [administration](docs/ADMINISTRATION_DASHBOARD.md). Run `.\scripts\web.ps1 test:admin` in a second terminal. Production disables operator access.

## F10 developer identity

Run `.\scripts\web.ps1 dev` and open http://127.0.0.1:3000/workspace/hunter/profile with a completed fictional Hunter profile. Open Privacy settings, choose the fields and save to publish locally. Public pages remain hidden until opt-in. Run `.\scripts\web.ps1 test:profile` with local Chrome and the server running. See [profile routes](docs/DEVELOPER_PROFILE_ARCHITECTURE.md).

## F11 learning and practice

Run `.\scripts\web.ps1 dev` and open [Learning Centre](http://127.0.0.1:3000/learn) or [Practice Arena](http://127.0.0.1:3000/practice). Activate Learner in /workspace for account-owned progress. Run `.\scripts\web.ps1 test:learning` against the dev server with local Chrome. See [the route map](docs/LEARNER_WORKSPACE.md). Review artifacts remain in ignored frontend/coverage/f11-review.html.

## F12 Company and Talent preview

Run `.\scripts\web.ps1 dev` at the repository root. Visit [Business](http://127.0.0.1:3000/business), [Talent](http://127.0.0.1:3000/talent) and the [Company workspace](http://127.0.0.1:3000/workspace/company). In a single browser, first publish fictional Hunter profiles with the separate recruiter opt-in. Switch to the Studio demo account with Company enabled and choose Orbit. Harbor demonstrates setup. See [the access table](docs/ORGANIZATION_IDENTITY_AND_ACCESS.md). No candidates are automatically opted in. Use only fictional content.

Run `.\scripts\web.ps1 test:company` with Chrome and the development server running. The browser suite uses an isolated test context. Local evidence is under frontend/coverage/f12-review.html after capture and encoding.

## F13 · Unified notifications and settings

Run `.\scripts\web.ps1 dev` in the repository root. Sign in to a completed fictional workspace and visit the [Notification Centre](http://127.0.0.1:3000/workspace/notifications) or [Settings Centre](http://127.0.0.1:3000/workspace/settings). A new account can have an empty inbox. Use the existing simulated workflows to generate activity. Run `.\scripts\web.ps1 test:notifications` against the development server with Chrome installed for an isolated multi-role scenario. The local review gallery is frontend/coverage/f13-review.html. See [notification architecture](docs/NOTIFICATION_ENGINE_ARCHITECTURE.md) and [settings routes](docs/SETTINGS_CENTRE_ARCHITECTURE.md).
