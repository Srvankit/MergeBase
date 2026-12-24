# B11 independent final engineering audit

## A — Executive summary

The contribution service records verified work, keeps the paid claim committed and permits independent technical decisions. Four audit findings were addressed. Acceptance covers local simulation with controlled evidence. A technically accepted attempt creates no entitlement to funds or publication.

## B — Repository integrity

Started on feature/b11-contribution-verification-review at d9054a1a4ae2abc83aef63f2888559e810bd0bae. Upstream, origin/main and origin/develop had the same locally recorded tip. No network refresh or local main synchronization. Empty index and exactly the 20 modified and 11 new paths in [implementation inventory](B11_IMPLEMENTATION_REPORT.md#x--performance-resources-and-inventory). This report is the only added path at audit. Rechecked merge-base ancestry for the 29 F00–B10 hashes in section B of that report, including B10 7bb5da63d8ab10fdb1fe364c16eac09f0d7adf1a. The independent backup/f15-recovery reference resolves to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. It need not be an ancestor. No historical migrations, frontend sources, package manifests or lockfiles changed.

## C — Canonical architecture reconciliation

Compared the F17 blueprint, architecture/database/draft.sql, contracts/{policies,lifecycles,events.schema}.json, contracts/openapi/mergebase.json, prior B00–B10 audit boundaries and the B11 implementation. B00 infrastructure, B01 receipts, B02 sessions and B03 operator separation remain upstream. B04 tenancy and B05 public scope constrain reads. B06 practice cannot create a paid claim. B07 terms, B08 obligation, B09 discovery and B10 allocation remain distinct.

V0021 adds submission, attempt and technical_review, bringing storage to 39/53 in 21 migrations. No extra audit migration was needed because V0021 was unfinalized. The submission state derives from the latest attempt and decision. Only changes permits another revision. The claimant, reviewParty and reviewer policies govern the four ContributionController methods under /api/v1.

| Operation | Contract and authority |
|---|---|
| POST /claims/{id}/attempts | submit, owner, Attempt → Receipt |
| GET /claims/{id}/attempts | attempts, owner or independent reviewer, RevisionPage |
| POST /attempts/{id}/reviews | review, reviewer, Review → Decision |
| GET /me/repositories | governance, authorized Maintainer, GovernancePage |

11 identity + 5 staff + 3 organization + 3 repository + 5 learning + 7 governance + 5 finance + 5 marketplace + 4 competition + 4 contribution = 52/73 mapped. 49 configured success paths. Link and unlink enforce existing/last credential refusal. Authorized staff reporting remains partial. The 30 canonical event names include all B11 events. No dependencies added.

## D — Decision verification

D1 stable identities (J/L), D2 minimum permission and D3 evidence (K), D4 cutoff (N), D5 commitments (M), D6 revisions (P), D7 independence (O/P), D8 quarantine (S), D9 projections (T), D10 delayed review (Q) and D11 closure (R) are reflected in [the decision record](CONTRIBUTION_VERIFICATION_ARCHITECTURE.md). Implementation details and limits below apply to each register row.

## E — Audit module register

Each reference incorporates the named section's inspected code, method, observed result and limits. Rows without a V finding had no confirmed local defect requiring remediation. Results are local verification or verified refusal unless explicitly deferred. Source inspection covers predicates that do not have dedicated test cases. Z is a post-commit verification step.

| ID | Requirement | Evidence and disposition |
|---|---|---|
| CA01 | Repository identity. | B · Git inspection |
| CA02 | Feature branch integrity. | B · Git inspection |
| CA03 | Starting HEAD verification. | B · Git inspection |
| CA04 | Previous milestone ancestry. | B · Git inspection |
| CA05 | Recovery checkpoint preservation. | B · Git inspection |
| CA06 | Changed-file inventory. | B · Git inspection |
| CA07 | Canonical database reconciliation. | C · contracts and migration |
| CA08 | Canonical API reconciliation. | C · contracts and migration |
| CA09 | Canonical lifecycle reconciliation. | C · contracts and migration |
| CA10 | Canonical event reconciliation. | C · contracts and migration |
| CA11 | Participant authentication. | I · D1/D7, V3 |
| CA12 | Current participant eligibility. | I · D1/D7, V3 |
| CA13 | Hunter role authorization. | I · D1/D7, V3 |
| CA14 | Claim ownership. | I · D1/D7, V3 |
| CA15 | Claim lifecycle eligibility. | I · D1/D7, V3 |
| CA16 | Bounty association. | I · D1/D7, V3 |
| CA17 | Repository and issue association. | I · D1/D7, V3 |
| CA18 | Immutable specification association. | I · D1/D7, V3 |
| CA19 | Conflict restrictions. | I · D1/D7, V3 |
| CA20 | Participant and operator isolation. | I · D1/D7, V3 |
| CA21 | Stable contributor identity. | J · D1, L |
| CA22 | Stable repository identity. | J · D1, L |
| CA23 | Stable pull request identity. | J · D1, L |
| CA24 | Contribution identity uniqueness. | J · D1, L |
| CA25 | Cross-claim pull request uniqueness. | J · D1, L |
| CA26 | Fork and contributor eligibility policy. | J · D1, L |
| CA27 | Pull request lifecycle policy. | J · D1, L |
| CA28 | Exact revision association. | J · D1, L |
| CA29 | Provider-confirmed issue association. | J · D1, L |
| CA30 | Trusted check provenance. | K · D3, V1–2 |
| CA31 | Provider evidence freshness. | K · D3, V1–2 |
| CA32 | Provider uncertainty classification. | K · D3, V1–2 |
| CA33 | External response fencing. | K · D3, V1–2 |
| CA34 | Provider permission minimization. | K · D2 |
| CA35 | Credential and data protection. | K · D2 |
| CA36 | Initial submission authorization. | L/U · D1/D4 |
| CA37 | Submission transaction integrity. | L/U · D1/D4 |
| CA38 | Attempt identity. | L/U · D1/D4 |
| CA39 | Attempt sequence integrity. | L/U · D1/D4 |
| CA40 | Historical attempt immutability. | L/U · D1/D4 |
| CA41 | Semantic submission replay. | L/U · D1/D4 |
| CA42 | Same-pull-request revision enforcement. | P/N · D6, V2 |
| CA43 | Changed revision requirements. | P/N · D6, V2 |
| CA44 | Replacement pull request restrictions. | P/N · D6, V2 |
| CA45 | Changes-requested lifecycle. | P/N · D6, V2 |
| CA46 | Resubmission authorization. | P/N · D6, V2 |
| CA47 | Revision deadline enforcement. | P/N · D6, V2 |
| CA48 | Historical review preservation. | P/N · D6, V2 |
| CA49 | Technical rejection policy. | Q/P · D7/D10 |
| CA50 | Terminal decision integrity. | Q/P · D7/D10 |
| CA51 | Current Maintainer authorization. | O · D7, V3 |
| CA52 | Current repository authority. | O · D7, V3 |
| CA53 | Authority continuity. | O · D7, V3 |
| CA54 | Authority freshness. | O · D7, V3 |
| CA55 | Independent reviewer eligibility. | O · D7, V3 |
| CA56 | Self-review prevention. | O · D7, V3 |
| CA57 | Exact attempt binding. | P/U · D7 |
| CA58 | Exact revision binding. | P/U · D7 |
| CA59 | Immutable specification binding. | P/U · D7 |
| CA60 | Structured specification findings. | P/U · D7 |
| CA61 | Conditional review commands. | P/U · D7 |
| CA62 | Concurrent review consistency. | P/U · D7 |
| CA63 | Technical acceptance finality. | P/U · D7 |
| CA64 | Review decision attribution. | P/U · D7 |
| CA65 | Technical acceptance independence. | P/U · D7 |
| CA66 | Active to Submitted transition. | M · D5 |
| CA67 | Global participant commitment allowance. | M · D5 |
| CA68 | Reserved capacity preservation. | M · D5 |
| CA69 | Outstanding reservation restrictions. | M · D5 |
| CA70 | Open Race occupancy semantics. | M · D5 |
| CA71 | Submitted claim expiration protection. | M · D5 |
| CA72 | Authoritative submission deadline. | N · D4 |
| CA73 | Post-deadline review policy. | Q · D10 |
| CA74 | Expired changes-requested workflow. | Q · D10 |
| CA75 | Closed issue qualification. | R/I · D11, V1 |
| CA76 | Exact qualifying pull request closure attribution. | R/I · D11, V1 |
| CA77 | Repository restriction and transfer handling. | R/I · D11, V1 |
| CA78 | Historical commitment preservation. | M · D5 |
| CA79 | Financial quarantine enforcement. | S · D8 |
| CA80 | Quarantine and review ordering. | S · D8 |
| CA81 | Existing obligation preservation. | S · D8 |
| CA82 | Winner resolution isolation. | S · D8 |
| CA83 | Settlement and payout isolation. | S · D8 |
| CA84 | Participant projection authorization. | T · D9 |
| CA85 | Maintainer projection authorization. | T · D9 |
| CA86 | Repository governance projection. | T · D9 |
| CA87 | Restricted information protection. | T · D9 |
| CA88 | API response compatibility. | T · D9 |
| CA89 | Transaction atomicity. | U · B01 |
| CA90 | Semantic idempotency. | U · B01 |
| CA91 | Audit attribution. | U · B01 |
| CA92 | Transactional outbox. | U · B01 |
| CA93 | Native PostgreSQL migration qualification. | U · V4 |
| CA94 | Concurrency and rollback qualification. | U/W · native |
| CA95 | Controlled restart durability. | U/W · native |
| CA96 | Performance and resource qualification. | X · local only |
| CA97 | Complete backend regression. | W · regression |
| CA98 | Complete frontend and F14 regression. | W · regression |
| CA99 | Documentation and future milestone handoff. | Y · scope review |
| CA100 | Final Git checkpoint. | Z · external Git check |

## F — Original requirement reconciliation

Compared all 84 CV and 120 S identifiers and full descriptions in the master instructions with the [original evidence matrices](B11_IMPLEMENTATION_REPORT.md). All matched. Incorporate their per-row evidence keys and distinctions between inspection, integration and deferral, with V1–V4 below superseding earlier coverage. S60 defers inactivity enforcement. S87 and S94 have direct acceptance replay and quarantined revision assertions. Denied requests are expected behavior. They do not count as positive authorizations.

## G — Supplemental reconciliation

All 90 D1101–D1190 descriptions matched the approved D1–D9 supplement and corresponding implementation rows. D1120 remains unverified operationally. D1159 and D1174 have explicit delayed revision and quarantine coverage. The two subsequent owner replies have no separate numbered register. Q and R enumerate their safeguards, including the overlapping AV46–58. No invented supplemental test counts.

## H — Additional verification register

Method names abbreviate IdentityIT.CompanyTenancy.contribution methods unless specified. Code and constraint checks supplement actual journeys. These 80 entries overlap earlier requirements.

| ID | Requirement | Evidence and disposition |
|---|---|---|
| AV01 | Contribution identity remains unique across concurrent eligible submissions. | L · unique keys and ReviewRace |
| AV02 | Duplicate paid pull request association is prevented across claims. | L · unique keys and ReviewRace |
| AV03 | Idempotent replay preserves original contribution identity. | L · TwoRevisions replay |
| AV04 | Idempotent replay preserves original attempt identity. | L · TwoRevisions replay |
| AV05 | Mutable provider display metadata does not change stable identity. | J · observe predicates and Failures |
| AV06 | Incorrect contributor association cannot establish verification. | J · observe predicates and Failures |
| AV07 | Incorrect repository association cannot establish verification. | J · observe predicates and Failures |
| AV08 | Incorrect issue association follows approved restrictions. | J · observe predicates and Failures |
| AV09 | Historical revision evidence remains immutable. | L/P · immutable trigger, PR guard |
| AV10 | Unauthorized replacement pull requests remain prohibited. | L/P · immutable trigger, PR guard |
| AV11 | Missing provider evidence does not establish verification. | K · Failures and incomplete relations |
| AV12 | Temporarily unavailable evidence remains distinguishable from invalid evidence. | K · Failures and incomplete relations |
| AV13 | Expired evidence cannot authorize a new submission. | K · Failures and incomplete relations |
| AV14 | Delayed provider responses cannot replace newer authoritative evidence. | V2 · older revision refusal |
| AV15 | Trusted checks bind to the exact applicable revision. | K/P · spoof and merge gates |
| AV16 | Check provenance follows the approved trust policy. | K/P · spoof and merge gates |
| AV17 | Successful checks do not establish technical acceptance. | K/P · spoof and merge gates |
| AV18 | Current local authorization is revalidated after provider operations. | V3 · sponsor race |
| AV19 | Provider credential material remains excluded from stored contribution evidence. | K · transport and projection inspection |
| AV20 | Provider access remains within the approved read-only boundary. | K · transport and projection inspection |
| AV21 | Submission preserves the global commitment allowance. | M · busy and seat predicates, LateReview |
| AV22 | Submission preserves reserved capacity. | M · busy and seat predicates, LateReview |
| AV23 | Submitted claims prevent incompatible direct claims. | M · busy and seat predicates, LateReview |
| AV24 | Submitted claims prevent incompatible outstanding reservations. | M · busy and seat predicates, LateReview |
| AV25 | Submitted claims remain protected from ordinary Active expiration. | M · busy and seat predicates, LateReview |
| AV26 | Technical acceptance does not automatically release commitments. | Q · late acceptance |
| AV27 | Open Race submissions preserve zero-reserved-seat semantics. | M · B10 races and DelayedAndConcurrent |
| AV28 | Submission and competing allocation preserve authoritative limits. | M · B10 races and DelayedAndConcurrent |
| AV29 | Submission and expiration preserve valid lifecycle ordering. | N · Failures, lock ordering |
| AV30 | Deadline eligibility is evaluated after applicable coordination. | N · Failures, lock ordering |
| AV31 | Same-PR revision preserves contribution identity. | P · TwoRevisions |
| AV32 | Required changed revision evidence is verified. | P · TwoRevisions |
| AV33 | Earlier attempts remain preserved. | P · TwoRevisions |
| AV34 | Earlier review decisions remain preserved. | P · TwoRevisions |
| AV35 | Unauthorized contributors cannot establish revisions. | I · actor guard |
| AV36 | Review binds to the exact current attempt. | P · TwoRevisions and spec check |
| AV37 | Review binds to the exact applicable revision. | P · TwoRevisions and spec check |
| AV38 | Review binds to the immutable specification. | P · TwoRevisions and spec check |
| AV39 | Concurrent conflicting reviews preserve consistent state. | P · ReviewRace |
| AV40 | Replayed reviews do not duplicate committed effects. | L · acceptance replay |
| AV41 | Current independent Maintainer authorization is enforced. | O · actor and grant predicates, AuthorityAndRollback |
| AV42 | Historical consent does not bypass current authority. | O · actor and grant predicates, AuthorityAndRollback |
| AV43 | Self-review remains prohibited. | O · actor and grant predicates, AuthorityAndRollback |
| AV44 | Role changes do not bypass historical conflicts. | O · actor and grant predicates, AuthorityAndRollback |
| AV45 | Stale review authority follows approved restrictions. | O · actor and grant predicates, AuthorityAndRollback |
| AV46 | Changes Requested is blocked at the exact deadline. | Q · cutoff predicates and journeys |
| AV47 | Eligible late technical acceptance remains possible. | Q · cutoff predicates and journeys |
| AV48 | Eligible late rejection requires specification-based findings. | Q · cutoff predicates and journeys |
| AV49 | Earlier expired changes requests remain historical and non-actionable. | Q · cutoff predicates and journeys |
| AV50 | No automatic deadline extension or commitment release occurs. | Q · cutoff predicates and journeys |
| AV51 | Exact qualifying pull request closure permits approved progression. | R · ClosedIssue |
| AV52 | Unrelated pull request closure does not authorize progression. | R · closer comparison and negative fixtures |
| AV53 | Manual issue closure follows the approved hold policy. | R · closer comparison and negative fixtures |
| AV54 | A closing relationship without required attribution is insufficient. | R · closer comparison and negative fixtures |
| AV55 | Missing closure attribution preserves history without authorizing prohibited writes. | R · closer comparison and negative fixtures |
| AV56 | Provider uncertainty follows approved closure restrictions. | R · closer comparison and negative fixtures |
| AV57 | Closure does not establish automatic technical acceptance. | R · review requirement and competition_ready |
| AV58 | Closed issues remain unavailable for new commitments. | R · review requirement and competition_ready |
| AV59 | Repository restriction preserves historical contribution evidence. | I/R · suspension and stable IDs |
| AV60 | Repository transfer cannot silently replace stable contribution association. | I/R · suspension and stable IDs |
| AV61 | Quarantine before review prevents prohibited decisions. | S · FinancialHold |
| AV62 | Review before quarantine preserves valid historical decisions. | S · FinancialHold |
| AV63 | Quarantine does not automatically reject contributors. | S · FinancialHold |
| AV64 | Quarantine does not automatically release commitments. | S · FinancialHold |
| AV65 | B11 cannot release financial quarantine. | S · FinancialHold |
| AV66 | Failed submission rolls back applicable local effects. | U · Failures |
| AV67 | Failed review preserves the previous authoritative state. | U · AuthorityAndRollback |
| AV68 | Audit attribution corresponds to committed effects. | U · B01 and event count assertions |
| AV69 | Outbox records correspond to committed effects. | U · B01 and event count assertions |
| AV70 | B11 produces no winner, settlement or payout effects. | S · balance and write-set checks |
| AV71 | Participant projections enforce ownership. | T · TwoRevisions and restriction checks |
| AV72 | Maintainer projections enforce current repository authority. | T · TwoRevisions and restriction checks |
| AV73 | Restricted repository information remains protected. | T · TwoRevisions and restriction checks |
| AV74 | Private contribution evidence remains protected. | T · TwoRevisions and restriction checks |
| AV75 | Additive response fields remain contract-compatible. | C/T · contract diff |
| AV76 | Populated B10 upgrade preserves historical records. | V4 · populated rehearsal |
| AV77 | Controlled restart preserves contribution and attempt evidence. | U · restart hashes |
| AV78 | Controlled restart preserves technical review decisions. | U · restart hashes |
| AV79 | Complete F14 contribution journey remains preserved. | W · F14 A–J |
| AV80 | Final audited source tree matches the finalized local commit. | Z · external Git check |

## I — Participant and claim authorization

ParticipantFilter includes the two private reads and both CSRF-protected writes. PostgresContributions.user resolves a participant and selected role. contribution_actor rechecks active account, actual session, expiry, revocation and current role under shared locks. A staff identity supplies no participant authority. contribution_context binds claim owner, paid bounty, issue, repository, grant, current public installation and GitHub subject. A ticket is insufficient. AuthorityAndRollback suspended the installation and both reads and write stopped. TwoRevisions denied a different Hunter. V3 covers changes while the provider is running.

## J — Stable identities

Verification.observe compares numeric base, issue and PR, public GitHub User subject and closing relation. The URL is a validated locator. Display fields do not establish ownership. Public fork heads can qualify, a bot, draft, closed unmerged PR or co-author alone cannot. Matching base branch and current head prevent silent retargeting. Failures exercised wrong author, issue, draft and untrusted host. A repository transfer cannot rebind a submission through a name change. B05 visibility loss holds access.

## K — Provider qualification

GitHubPullRequests issues a selected-repository installation token with B05 metadata and issues reads for repository and issue identity. Additional read-only pull_requests covers PR metadata and GraphQL relationships, checks covers App check runs, statuses covers legacy creator contexts. No permission was changed live. App signing material and bearer tokens stay in the transport. Only allowlisted observations are serialized. GET paths use the configured provider and validated identifiers. POST is for token issuance and GraphQL reads. No contributor execution, arbitrary fetch or repository mutation.

Controlled exchange assertions covered scope, read values, partial relations and closure. Verification.checks matches producer, source, context and SHA. Missing or duplicate trusted results cannot pass. TwoRevisions refused a spoofed producer. A successful check alone makes no decision. Transport timeouts and staleness return 503, throttling 429, malformed or incomplete upstream reads 502, attribution mismatch 422, closure hold 410. Ambiguous check evidence remains distinct in the check result. Some upstream failures share a public status to avoid leaking provider detail. Mutable PR data is reread. The database compares the context and checks observation age below 60 seconds after locks. This bounds external races without providing an atomic GitHub snapshot. Incomplete pagination fails closed.

## L — Submission and attempt integrity

The V0021 submission keys are unique on claim, provider PR and repository/number. Conflicting inserts do nothing and return conflict. Attempt number and head are separately unique per submission. Triggers reject history edits and allow only submission version increments. TwoRevisions replayed the initial request and independent acceptance with the same returned identities. Conflicting reuse failed. ReviewRace produced one success and one precondition failure for concurrent first attempts.

## M — Submitted commitments

V0020 competition_busy counts any Submitted, unexpired Active or valid offer. The participant lock serializes competing acquisition and promotion. competition_seats retains Submitted in exclusive and limited counts. Open Race has no reserved seat queue. Waiting consumes no allowance. The B10 queue, sweep, release, offer acceptance and FIFO logic are unchanged. DelayedAndConcurrent denied a competing allocation. LateReview retained 1:0:0 after sweep and rejection. The technical service never writes queue entries or frees capacity. Long unresolved cases can block all other paid work.

## N — Deadline and expiration

contribution_apply reads clock_timestamp after competition_lock and current context comparison. Equality with deadline blocks submission, revision, merge eligibility and new changes requests. Failures moved cutoff during observation and the stale context failed. A transaction delayed past a fixed cutoff also fails by predicate. Expiry only targets unsubmitted active claims. The authoritative transition time is the locked decision time, not a network timestamp or guarantee of disk flush before cutoff. An outage can prevent timely work. Durable submission intent and grace require future approval.

## O — Reviewer independence

contribution_reviewer requires a fresh admin grant checked within 15 minutes. Unknown, revoked and stale authority cannot authorize. The original consent must retain installation, specification and grant period continuity. The caller must independently be selected as Maintainer. Hunter and sponsor IDs remain disqualifying across role changes. AuthorityAndRollback checks denied role and lost visibility. V3 restores the upstream prerequisites for writes.

## P — Technical review and revision integrity

Studio proposed and funded in simulation after Ada's consent. Lin claimed, submitted, received Ada's changes decision and revised the same PR using the preceding UUID and SHA. The unchanged head was refused. The second revision preserved submission and specification IDs. Both reviews survived. Ada's stale target failed. Acceptance needed the current head, timely merge, passing producer evidence, affirmative compliance, confirmation and one numbered finding per original criterion. The application checks structure. Human reviewers remain accountable for substantive accuracy. One review per attempt plus the conditional tag serialized ReviewRace. No reopening of accepted or rejected work. The balance and protected seat persisted.

## Q — D10 post-deadline qualification

LateReview blocked changes, left pending work undecided, then permitted explicit findings-based rejection. TimelyMergeCanBeAcceptedAfterCutoff exercised late acceptance with a pinned earlier merge. DelayedAndConcurrent kept a prior changes decision historical and rejected a late revision. No extension, automatic rejection or release. Reviewer delay alone supplies no valid justification. Prolonged holds require future resolution.

## R — D11 closed issues

ClosedIssue denied submission and acceptance with merge alone and allowed each with exact closer evidence. The GraphQL ClosedEvent must identify the same PR node. Null, manual, unrelated or missing attribution cannot qualify. V1 addresses provider closure ahead of local synchronization. B10 competition_ready still requires an open issue for new commitments. Only existing eligible claims can use this exception. No automatic decision or history erasure.

## S — Financial isolation

FinancialHold covers both sequential orderings of hold and review under the issue lock. Initial verified work and an authorized revision remain possible on an existing commitment during financial-only quarantine. All three new technical outcomes fail. Earlier acceptance and balances survive. No contribution write targets winner, funding, ledger, quarantine release, authorization, settlement, payout or reputation. Rotation of provider state cannot erase historical obligations.

## T — Private projections

contribution_page restricts history to claim owner or authorized independent reviewer. Governance filters to current repositories, excludes self and sponsor work and limits each nested collection to 240. TwoRevisions checked authorized governance and denied the Hunter. Responses use no-store, signed scoped cursors and conditional tags. Added submissionId, specificationId, specification and review details are additive. Historical evidence is dated. Full provider records, reviewer credentials and financial authority remain outside responses. Governance is bounded and clients must fetch claim history before review.

## U — Persistence, transactions, audit and outbox

The disposable native harness checks empty installation, staged Flyway upgrade, repeated application, runtime refusal of partial schema and controlled restart. V4 supplies the populated V20 comparison. Fixed search paths, identity proof, revoked public execution and guarded functions separate the runtime from owner writes. Foreign keys and unique constraints enforce identities. The application owns evidence validation. Migration owner and application credentials remain trusted infrastructure.

B01 uses READ COMMITTED, principal/operation/key receipts and a semantic fingerprint including target and tag. Authorization is repeated before replay. Provider calls precede command execution and the fixture asserts no active transaction. Participant advisory key precedes issue, bounty and authority rows, then claim, identity and grant locks. A changed context fails with 412. Waits and lock failures can require retry. Controlled races do not establish deadlock freedom under production load.

The user actor and correlation bind command, audit and minimal outbox references. Initial work emits claim.changed.v1, submission.changed.v1 and attempt.created.v1. Revisions advance submission and emit a new attempt. Reviews emit technical_review.changed.v1 and advance submission. Native assertions compare reference counts to versions. Injected attempt and review event failures rolled back the domain effects. Restart snapshots compare evidence and linked events. No external delivery guarantee.

## V — Findings, remediation and intermittency

| ID | Severity and boundary | Observed cause | Correction and verification | Residual limit |
|---|---|---|---|---|
| V1 | High · D11 | Provider closer ID could be accepted without merge if local issue still appeared open | GitHubPullRequests and contribution_apply now require merge on positive closure. Manual/unmerged transport refusals and ClosedIssue pass | Live timeline visibility unqualified |
| V2 | High · D3/D6 | Freshness floor used only the last attempt, omitting its later review | Compare both observations. RevisionCannotPredateChangesReview rejects earlier evidence and accepts fresh evidence | Clock skew can cause refusal |
| V3 | High · D7/B10 | Current context omitted sponsor and original reviewer prerequisites from competition_ready | Recheck active Funder, Maintainer role, admin identity, repository and installation under existing locks. SponsorRestrictionDuringRead rejects delayed and fresh writes following restriction | Recovery requires valid authority |
| V4 | Medium · upgrade coverage | Prior V20 rehearsal left claims and queues empty | finance-upgrade.sql compares bounty, funding, postings, quarantine, active claim, expired offer, waiting and reserved records across V0021. Seat counts verified. No artificial Submitted claim because V20 lacked a submission command | Small rollback-only dataset |

All four local findings were remediated. No finalized schema file changed.

Historical frontend incident. The implementation log records tests/smoke.mjs:10, production homepage renders branding and the mock milestone, 18469.2478 ms and TimeoutError after Next reported ready in 4.6 s. The initial GET / uses a 10000 ms abort signal. Later assertions also read that response body. The trace does not isolate the exact stage. An unchanged implementation retry passed in 4278.4798 ms. No frontend source or timeout changed. Historical B03 authentication, B05 synchronization and frontend focus restoration intermittency remain under observation.

Audit execution incidents. The first native run had 162 tests, 9 errors, zero assertion failures or skips. Three test application restarts could not resolve mergebase.pool-size and six requests failed to connect. Compiled configuration resources were rewritten at 08:26:12 during execution. The exact writer was not established. A subsequent command used an incorrect relative build log path, leaving the previous packaged migration in place. That diagnostic run had 164 tests, one failed sponsor race (200 instead of 412), no errors or skips. The prior artifact lacked V3. Neither run was used for acceptance. The final clean build used a corrected log location and frozen backend sources. No security controls, test assertions or timeouts were relaxed.

## W — Complete automated regression

| Suite | B10 | Implementation | Final passed |
|---|---:|---:|---:|
| Unit and component | 43 | 45 | 46 |
| Architecture | 13 | 13 | 13 |
| Native PostgreSQL | 153 | 161 | 164 |
| Backend | 209 | 219 | 223 |
| Frontend | 603 | 603 | 603 |
| Combined | 812 | 822 | 826 |

Final failures, errors and skips were all zero. Repeated Maven tests count once. Clean package and dependency convergence passed. Native verification passed migration, rollback, restart and contribution scenarios, including V1–V4. Two earlier due synthetic B05 retries were isolated. F14 A–J passed within the frontend run, including the shared two-revision journey, simulated financial controls, retries, FIFO, practice, recruitment and organization privacy, operator isolation and damaged history. The original timeout did not reproduce on this full rerun. The homepage case took 12140.1388 ms total across startup and multiple requests. This exceeds the single-request budget in aggregate only. No evidence establishes a B11 frontend regression or a definitive cause.

Architecture checks reported 14 modules, 18 gates, 81 foreign keys, 72 transitions, 32 policies, 11 rejected negative cases and 24 diagrams. Redocly minimal validated both API descriptions. Local evidence only. No hosted CI assertion.

## X — Performance, resources and inventory

Frozen sample of 11 submissions, 14 attempts and 10 reviews. EXPLAIN ANALYZE query fragments in test_contribution_plans:

| Condition | Access and execution |
|---|---|
| Claim commitment and capacity by claim ID | competition_busy and competition_seats, 1.231 ms |
| Reviewer check for one submission | submission_pkey and attempt_submission_id_head_sha_key, 17.148 ms |
| PR 97301 | submission_pr_id_key, 0.042 ms |
| Private history for one submission, latest 20 | attempt_submission_id_head_sha_key, two revisions, 28 kB sort, 0.944 ms |
| Governance for one repository, latest attempt per submission, limit 240 | submission_repository and backward attempt_submission_id_revision_key, 0.081 ms |

Transaction start through pre-commit successful audit trigger, excluding final flush, measured 15.932–81.479 ms for 14 submissions including revisions and 30.230–48.502 ms for ten conditional decisions. Provider construction separately measured 0.0063–2.2108 ms across 50 synthetic samples. Earlier sample size 9/11/8 is in the implementation report. Neither sample supports throughput extrapolation. No large-scale test with this memory budget.

Windows, JDK 21, PostgreSQL 17, sequential heavy suites, bounded JVM and pools. Initial free RAM/disk were 669290496/16601026560 bytes and final samples 968101888/16191221760. Clean package took 30.809 s and final native log span 349.34 s. Three disposable audit clusters retained in the temporary directory, 108065767, 109912970 and 109160844 bytes respectively in run order. Ports 51042, 51906 and 56317 released. No residual postmaster PID or bootstrap directories. Logs remain outside Git.

20 tracked modifications and 12 new files. No unplanned artifacts. Credential pattern and whitespace inspection supplement review of the evidence and configuration changes.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/contributions/api/ContributionController.java
backend/src/main/java/com/mergebase/contributions/application/Contributions.java
backend/src/main/java/com/mergebase/contributions/application/Verification.java
backend/src/main/java/com/mergebase/contributions/infrastructure/PostgresContributions.java
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/main/java/com/mergebase/repositories/application/PullRequests.java
backend/src/main/java/com/mergebase/repositories/infrastructure/GitHubApp.java
backend/src/main/java/com/mergebase/repositories/infrastructure/GitHubPullRequests.java
backend/src/main/resources/db/migration/V0021__contributions.sql
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/ContributionFixture.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/java/com/mergebase/repositories/infrastructure/GitHubPullRequestsTest.java
backend/src/test/resources/finance-upgrade.sql
backend/src/test/resources/fixture.sql
contracts/openapi/mergebase.json
docs/API_ENDPOINT_CATALOG.md
docs/ARCHITECTURE_DECISIONS.md
docs/B11_FINAL_AUDIT.md
docs/B11_IMPLEMENTATION_REPORT.md
docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md
docs/CONTRIBUTION_VERIFICATION_ARCHITECTURE.md
docs/GITHUB_INTEGRATION_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Y — B12–B17 prerequisites and limitations

| B12 input | Authoritative join or field |
|---|---|
| Contribution and claim | submission.id → submission.claim_id → claim.id |
| Bounty and mode | claim.bounty_id → bounty.id, bounty.proposal_id → proposal.mode and capacity |
| Repository and issue | submission.repo_id → repository.github_id, bounty.issue_id → issue.github_id and repo_id |
| Pull request | submission.pr_id, repo_id and pr_number |
| Accepted attempt and evidence | attempt.submission_id, attempt.id, head_sha, revision, submitted_at, input and evidence. Reconcile against technical_review.evidence |
| Immutable terms | attempt.spec_id = claim.spec_id = bounty.spec_id → specification.edition and requirements |
| Independent acceptance and time | technical_review.attempt_id, reviewer_id, decision = accepted, findings, compliant, reason and created_at |
| Deadline and lifecycle | bounty.deadline and status, claim.state. Recheck recorded merge and attempt times |
| Obligations | bounty.funding_id → funding, provider_ref → journal.reconciliation_ref → posting and ledger_account |
| Quarantine | webhook_receipt.disputed_issue = bounty.issue_id, disputed_funding |
| Competition | All claims for bounty joined to submissions, attempts and reviews. Preserve competing evidence |

B12 requires explicit policies for winner selection, multiple acceptances, independent financial authorization, discrepancy reconciliation and quarantine recovery. Define terminal commitment and reservation release separately. Cover expired changes, rejection, missing closer attribution, repository restrictions, provider uncertainty, prolonged Submitted work and later restrictions on historical acceptance. Reconcile eligibility independently before any resolution.

B13 may evaluate verified revisions and independent decisions after authorization. No automatic reputation or publication. B14 needs separately authorized redacted recruitment views. Keep private findings and attempts private. B15 may use the events in U with authorized oversight, consumer deduplication and delivery policy. No delivery here.

B16 must replace the simulated submission and review commands with the four operations in C. Bind the authenticated actor and CSRF proof, fetch the current claim tag, use If-Match and a UUID replay key, refresh on 412 and distinguish retryable uncertainty from refusal. Show private attempt history, exact specification, dated verification and independent acceptance. Respond to changes only on the same PR with previous UUID and updatedFrom SHA before cutoff. Keep Submitted capacity visible. Explain closure holds and financial quarantine. Follow bounded governance results into authorized claim detail. Never infer money or a winner from acceptance.

B17 must validate live installation permissions, GraphQL visibility, producer trust, credential custody and rotation, evidence freshness, hosted CI, production contention and performance, scheduling, independent security review and historical intermittency. None qualified by this audit.

## Z — Final disposition and Git checkpoint

**PASSED WITH DOCUMENTED LIMITATIONS**

Parent and branch are in B. One local commit authorized after acceptance. The exact resulting hash, tree comparison, final diff statistics and upstream divergence belong in the accompanying execution receipt. A commit cannot contain its own hash. Reproduce with `git log -1 --format="%H %P %T" --shortstat` and `git status -sb`. No push, merge, branch change, B12 or live configuration work.
