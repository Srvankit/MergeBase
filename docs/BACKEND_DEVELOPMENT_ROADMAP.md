# B-series delivery plan

## B13 handoff

B14 needs independent recruitment consent. Descriptive evidence cannot rank
employment suitability. B15 oversight has no discretionary invalidation authority.
B16 must replace legacy publication writes with conditional profile commands.
B17 must qualify worker scheduling and lag, privileged access auditing, retention,
deletion and anonymization, scale and incident response. Numerical formulas,
aggregate scores, expanded commitment limits, adverse attribution, fraud and
collusion adjudication, professional appeals and real financial credibility
remain deferred. An approved correction source, independent review and reversal
policy must precede consequential use.

BP40. Final planning gates are split by independently testable authority and integration risks. Each row defines a bounded deliverable. Every implementation checkpoint includes the named domain packages, corresponding Flyway increments for the [owned tables](DOMAIN_OWNERSHIP_MATRIX.md), mapped [API operations](API_ENDPOINT_CATALOG.md), tests, error examples and an updated module runbook. Where ownership spans phases, only the named subset ships. B00, B01 and B17 introduce no product API. B16 requires no new domain schema. B17 verifies restores. No endpoint is enabled before its data and guard exist.

| Gate | Requires | Objective and source scope | Security gate | Measurable exit test | Key risk |
| --- | --- | --- | --- | --- | --- |
| B00 Foundation | F17 approval | Build one Java 21 Maven image, profile and Actuator smoke, Flyway empty baseline | No public diagnostics or default credentials | Clean CI build, migrate twice and deny public health detail | Toolchain drift |
| B01 Trust substrate | B00 | audit tables, transaction filter, command receipts, event inbox and outbox poller | Redact logs and separate database roles | Duplicate command race yields one commit, crash replay one delivery | Replay |
| B02 Identity | B01 | identity contracts and tables, participant OAuth and session lifecycle | State, PKCE, rotation, origin and CSRF | Fail reused callback, revoked session and ungranted role | Account confusion |
| B03 Operator boundary | B02 | admin identities, challenges, capability policy and scoped report skeleton | Independent MFA and immutable attribution | All participant and stale operator commands denied | Privilege bleed |
| B04 Company tenancy | B02 | organizations profiles, memberships and seat endpoints | Verify owner and membership on each tenant read | Cross-tenant and viewer mutation tests fail closed | Tenant leak |
| B05 Repository mirror | B02 | repositories, grants, GitHub event and issue adapters | HMAC and least installation rights | Duplicate delivery, transfer and suspension fixtures reconcile once | Stale access |
| B06 Learning | B02 | learning content, edition migrations, progress and practice APIs | Own records, never execute input | Retakes preserve prior editions, no payment or professional event | Score inflation |
| B07 Proposal governance | B05 | drafts, proposals, specification and consent portion of bounties | Independent repository reviewer | Reject stale specification, invalid title and self-grant | Version drift |
| B08 Funding and activation | B07, B03 | funding, journals, accounts, posting, bounty and fake provider contracts | Signed receipts, matching amount and live consent | Race two proposals and duplicate confirmations, one active issue and balanced journal | Double charge |
| B09 Discovery | B06, B08 | marketplace API, issue requests and library tables | Public projection and owner history | Replay filters, stable pagination and separate opportunity kinds | Stale index |
| B10 Competition | B08 | competition tables and scheduled expiry | Lock capacity and participant limit | Concurrent last seat and expiry boundary pass FIFO tests | Oversubscription |
| B11 Contribution review | B10 | contributions except winner, repository governance queue and attempts | Bind merge to immutable revision and independent reviewer | Scenario A yields one evidence source and no payout | Forged association |
| B12 Resolution and finance | B11, B03 | winner, settlement, payout, dispute and refund tables, finance and operator actions on sandbox | Separate resolution, authorization and execution | B–D reconcile including unknown and duplicate outcomes, no live transfer | Provider ambiguity |
| B13 Evidence and publication | B12, B06 | reputation profile and Passport APIs and projections | Field-level opt-in and provenance | Missing samples remain unrated and withdrawal denies cached link | Reidentification |
| B14 Recruitment | B13, B04 | recruitment tables, consent and tenant API | Current opt-in and verified seat | G–H revoke all affected projections without granting funding | Stale disclosure |
| B15 Inbox and oversight | B14, B09 | notifications tables, preferences and remaining admin reports | Reauthorize deep links and redact admin reads | Duplicate delivery produces one notice, revoked link denied | Fan-out |
| B16 Adapter cutover | B15 | Typed Next adapters and compatibility fixtures across all domains | Production mock guard and scoped cache purge | Replay A–J and both browser matrices, reject mixed financial mode | Mixed authority |
| B17 Release qualification | B16 | Deployment manifests, restore rehearsals, monitoring and external sandbox qualification | Legal, privacy, security and accessibility gates | Independent sign-offs, rollback drill and no open release blocker | Operational readiness |

Each gate requires passing prior regressions, migration validation, denied-path tests, signed review of contract changes and updates to DEVELOPMENT_STATUS and CHANGELOG. Record evidence and risks before requesting an authorized local commit on feature/bNN-topic with milestone suffix (BNN). No automatic promotion, push or merge. A failed exit test keeps the gate open.

B03–06 can proceed in parallel once identity contracts stabilize. B09 and B10 can run independently after activation, with B06 additionally needed for discovery. Sequence funding, claim, review, winner and settlement changes. B13 waits for evidence provenance, B14 waits for disclosure and tenancy, B15 collects all sources before adapter cutover. External approvals can start early. See [dependency diagram](../architecture/diagrams/23-roadmap.mmd).

## Incremental integration gate

At every checkpoint test the newly introduced boundary against its immediate upstream dependencies, including denial, recovery and duplicate delivery where applicable. B00 requires disposable PostgreSQL, B01 crash replay, B02–07 account and resource isolation, B08–12 paired transaction races and balanced postings, B13–15 cross-role visibility and revocation. B16 repeats the cumulative adapter matrix. B17 requires separately authorized infrastructure, provider sandbox credentials and independent legal, security and compliance review before any promotion. No milestone starts automatically.

### B14 recruitment handoff

See [B14 implementation and qualification](B14_IMPLEMENTATION_REPORT.md). B15 delivery, B16 frontend adaptation and B17 production controls remain separate milestones.

The [independent B14 audit](B14_FINAL_AUDIT.md) records current backend evidence and separate production release gates. B15 delivery has not started.
