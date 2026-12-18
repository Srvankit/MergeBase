# F17 · Backend preparation · final local checkpoint

**F-series complete with documented limitations.** Product-owner acceptance covers the initial engineering direction. Individual proposals retain their recorded status. See [closure results](F_SERIES_COMPLETION.md). No change to the application, mocks, browser persistence, tests or project dependencies. No backend or external service is running as a result of these designs.

## Baseline

Initial clean feature/f17-backend-preparation at 4175b52a354618283bae3840b7357fe4aecc9b8c matched its upstream, develop and origin/develop. No active merge, cherry-pick, sequencer or rebase. The source tree c2b4413b32c76b372b7ac6a400157557a883ca8a matches discovered F16 30b021a427463b9ebf83e5c9154d57f8d87e8bd6. Verified all 17 non-merge ancestors including F15 157e98d and F14 57a5742. Recovery branch backup/f15-recovery retained at 79d9b49. [Cumulative history](CUMULATIVE_MILESTONE_VERIFICATION.md) · [prior audit](F16_ENGINEERING_SECURITY_AUDIT_REPORT.md) · [security obligations](BACKEND_SECURITY_REQUIREMENTS.md).

## Design index

The 40 subjects are consolidated by owner to avoid parallel definitions. [OpenAPI](../contracts/openapi/mergebase.json) is the single HTTP definition. [SQL](../architecture/database/draft.sql) owns physical constraints. [Policies](../contracts/policies.json), [lifecycles](../contracts/lifecycles.json), [event envelope](../contracts/events.schema.json) and [local exceptions](../contracts/client-only.json) are machine-readable. [21 scoped ADRs](../architecture/decisions/F17.md) and [20 decision records](B00_READINESS_CHECKLIST.md) distinguish design from approval.

| Module | Consolidated reference | Result |
| --- | --- | --- |
| BP01 | [Frontend inventory](F17_SOURCE_INDEX.md) | 186 TypeScript paths, 33 page files, 14 interfaces in 12 contract files, 12 mock modules and admin-report helper |
| BP02 | [System and integration boundaries](BACKEND_ARCHITECTURE.md) | One deployment and isolated trust zones |
| BP03 | [Modules and ports](DOMAIN_OWNERSHIP_MATRIX.md) | 14 owners with directed dependencies and no detected call cycle |
| BP04 | [Domain organization](BACKEND_ARCHITECTURE.md) | Named use cases, entity boundaries and adapters |
| BP05 | [Lifecycles](DOMAIN_OWNERSHIP_MATRIX.md) | 18 definitions, 72 actor-labeled transitions |
| BP06 | [Logical schema](DOMAIN_OWNERSHIP_MATRIX.md) | 53 proposed tables with owners and ER source |
| BP07 | [Physical design](DATABASE_ARCHITECTURE.md) | 81 FK constraints including eight composite guards |
| BP08 | [Concurrency](DATABASE_ARCHITECTURE.md) | Lock ordering, uniqueness, state and cross-row checks |
| BP09 | [Migrations](DATABASE_ARCHITECTURE.md) | Flyway expansion, backfill, restore and replay |
| BP10 | [Retention](DATA_GOVERNANCE.md) | Purpose restrictions and erasure gates |
| BP11 | [REST](API_ENDPOINT_CATALOG.md) | 73 method and path pairs on 62 paths |
| BP12 | [OpenAPI](API_ARCHITECTURE.md) | 3.1.0, 94 component schemas and example bodies |
| BP13 | [Errors](API_ARCHITECTURE.md) | Problem mapping including 410, 412 and uncertainty |
| BP14 | [Pagination and evolution](API_ARCHITECTURE.md) | Bounded catalogs and signed cursor design |
| BP15 | [Compatibility](FRONTEND_BACKEND_TRACEABILITY.md) | 67 API-bound members and 18 local or retired members |
| BP16 | [Authentication](AUTHENTICATION_ARCHITECTURE.md) | OAuth state, exchange, linking and session rotation |
| BP17 | [Authorization](API_ENDPOINT_CATALOG.md) | 32 named policies with per-operation assignments |
| BP18 | [Session and app security](AUTHENTICATION_ARCHITECTURE.md) | Cookie, CSRF, CORS, limits and secrets |
| BP19 | [Consent](DATA_GOVERNANCE.md) | Synchronous denial and projection invalidation |
| BP20 | [Administration](AUTHENTICATION_ARCHITECTURE.md) | Distinct operator ingress, MFA, privilege audit |
| BP21 | [GitHub App](GITHUB_INTEGRATION_ARCHITECTURE.md) | Installation controls and repository identity |
| BP22 | [Issue sync](GITHUB_INTEGRATION_ARCHITECTURE.md) | Incremental checkpoints, stale data and access loss |
| BP23 | [Webhooks](GITHUB_INTEGRATION_ARCHITECTURE.md) | Raw signature checks, deduplication and recovery |
| BP24 | [Contributions](GITHUB_INTEGRATION_ARCHITECTURE.md) | Immutable attempts and independent merge evidence |
| BP25 | [Competition](COMPETITION_CONCURRENCY_ARCHITECTURE.md) | Capacity, FIFO, eligibility and bounded offers |
| BP26 | [Finance](FINANCIAL_DOMAIN_ARCHITECTURE.md) | USD minor units and independent state authorities |
| BP27 | [Ledger](FINANCIAL_DOMAIN_ARCHITECTURE.md) | Double-entry examples and required deferred guards |
| BP28 | [Provider abstraction](FINANCIAL_DOMAIN_ARCHITECTURE.md) | Replaceable ports, status lookup and uncertainty |
| BP29 | [Settlement](FINANCIAL_DOMAIN_ARCHITECTURE.md) | One winner, reservation and execution reference |
| BP30 | [Compliance](FINANCIAL_DOMAIN_ARCHITECTURE.md) | Qualified independent launch reviews |
| BP31 | [Reputation and Passport](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md) | Six dimensions, provenance and opt-in |
| BP32 | [Learning and practice](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md) | Versioned grading, unpaid isolated practice |
| BP33 | [Recruitment](DATA_GOVERNANCE.md) | Verified tenants, separate recipient and recruiter DTOs |
| BP34 | [Notifications](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md) | 28 event types, authorization and stable fan-out |
| BP35 | [Integration](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md) | Ten A–J acceptance mappings |
| BP36 | [Testing](BACKEND_TESTING_STRATEGY.md) | Layered tests, real database and contention gates |
| BP37 | [Environment](INFRASTRUCTURE_ARCHITECTURE.md) | Four profiles, variables, 8 GB local plan |
| BP38 | [Operations](INFRASTRUCTURE_ARCHITECTURE.md) | Redaction, alerts, recovery and delivery controls |
| BP39 | [Cutover](FRONTEND_BACKEND_TRACEABILITY.md) | Explicit provider selection, no simulated fallback |
| BP40 | [Delivery](BACKEND_DEVELOPMENT_ROADMAP.md) | 18 checkpoints and B00 gates |

## Diagram inventory

- [01-context](../architecture/diagrams/01-context.mmd)
- [02-containers](../architecture/diagrams/02-containers.mmd)
- [03-dependencies](../architecture/diagrams/03-dependencies.mmd)
- [04-data](../architecture/diagrams/04-data.mmd)
- [05-session](../architecture/diagrams/05-session.mmd)
- [06-oauth](../architecture/diagrams/06-oauth.mmd)
- [07-install](../architecture/diagrams/07-install.mmd)
- [08-sync](../architecture/diagrams/08-sync.mmd)
- [09-bounty](../architecture/diagrams/09-bounty.mmd)
- [10-funding](../architecture/diagrams/10-funding.mmd)
- [11-queue](../architecture/diagrams/11-queue.mmd)
- [12-contribution](../architecture/diagrams/12-contribution.mmd)
- [13-acceptance](../architecture/diagrams/13-acceptance.mmd)
- [14-winner](../architecture/diagrams/14-winner.mmd)
- [15-authorization](../architecture/diagrams/15-authorization.mmd)
- [16-reconciliation](../architecture/diagrams/16-reconciliation.mmd)
- [17-reputation](../architecture/diagrams/17-reputation.mmd)
- [18-consent](../architecture/diagrams/18-consent.mmd)
- [19-notifications](../architecture/diagrams/19-notifications.mmd)
- [20-migration](../architecture/diagrams/20-migration.mmd)
- [21-deployment](../architecture/diagrams/21-deployment.mmd)
- [22-trust](../architecture/diagrams/22-trust.mmd)
- [23-roadmap](../architecture/diagrams/23-roadmap.mmd)
- [24-integrations](../architecture/diagrams/24-integrations.mmd)

## Initial implementation evidence before closure

- Run node architecture/verify.mjs at the root after frontend dependency setup. It checks TS symbols, operation references and policies, idempotency or delivery headers, ownership, lifecycle reachability, ER presence, catalog agreement and dependency edges. Use --inventory only to intentionally regenerate the reviewed source index. No uncovered service member, unknown owner, dangling schema reference or undeclared operation policy detected. This is structural coverage, not proof of business correctness.
- Redocly CLI 2.97.0 lint --extends minimal passed the OpenAPI document. No generated adapter or running server conformance test. Mermaid 13.0.0 parsed 24 sources. This initial pass was syntax-only. Seven diagrams were subsequently rendered and inspected at closure.
- Docker engine unavailable. Ran node architecture/check-drafts.mjs coverage/f17tools with temporary, isolated PGlite 0.6.3 and Mermaid 13.0.0 installed outside the app with scripts disabled. The script creates an in-memory database only. Catalog counts were 53 primary, 81 foreign, 61 unique, 79 check and 371 not-null constraints, plus four partial unique indexes in the draft. Eleven invalid inserts rejected across reward, title, fee, duplicate funding, duplicate claims, long offers, duplicate deliveries, duplicate notifications and missing recipient. Not a real PostgreSQL deployment, migration or concurrent workload test.
- Repeated frozen offline lockfile-only check, peers, Prettier, zero-warning ESLint, strict TypeScript, production build (22/22 static pages) and 603/603 Node tests including production header smoke and A–J integration scenarios. Fresh installation remains open.
- Development passed browser, landing, market, workflows, identity, hunter, funder, maintainer, admin, profile, learning, company, integration, journey and visual on first run. Notifications failed Escape focus restoration at tests/notifications-browser.mjs lines 80 and 169 during parallel runs. Two unchanged isolated reruns passed with 20 scans each. Final distinct coverage 16/16, initial 15/16. Root cause unconfirmed. Reproduce on a dedicated browser worker before release, retain keyboard and manual focus checks. Production 10/10 passed integration, notifications, company, learning, profile, admin, hunter, funder, maintainer and visual. Local evidence remains under ignored coverage paths.
- Original F16 risk classification and remaining limitations carry forward in [entry and launch gates](B00_READINESS_CHECKLIST.md). No contradictory business rule identified in reviewed sources. No new policy, financial action, hosting choice, compliance claim or production authorization implied.

## Review disposition

The live data and implementation gates remain open. DTOs are proposed adapter inputs, not feature-equivalence guarantees. Provider-specific event bodies, admin assertion formats, final role mandates, retention schedules and product exceptions require owner decisions. B00 still requires separate authorization and disposable database verification. Verify and pin the exact toolchain in B00. Do not import mock credentials, balances, permissions or audit history.
