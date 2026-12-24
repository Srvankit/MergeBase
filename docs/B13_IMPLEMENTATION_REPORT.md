# B13 reputation and publication

## A · Local implementation

The [independent audit](B13_FINAL_AUDIT.md) passed with documented limitations.
This report preserves the original implementation checkpoint and its counts.

## B · Repository integrity

Branch feature/b13-reputation-publication started at e65789ad7bae1339672bb6ae52f47d1abb31203e.
The tree 97540bc93dec7e1efe42e3ffd8a43b38baf07537 matches finalized B12.
At preflight the feature branch, remote develop and remote main agreed.
Local main was 39 commits behind and was left untouched. All 31 previous
milestones and backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d
remain preserved.

## C · Inventory

V0023 brings the migration count to 23 and business tables to 46 of 53.
Four routes bring the mapped operation inventory to 58 of 73, with 55
configured success paths. Canonical inventory remains 30 events, 32
policies and 14 domains. No dependency, frontend, historical migration,
live provider or financial integration change. Optional sufficiency and
private facts extend the existing response schemas.

## D · Decisions

D1–D5 authorize descriptive factual assessments only. D6 retains the entry
limit. D7–D8 govern independent projection and terminal provenance. D9–D12
separate profile authority, identity, granular disclosure and Passport access.
D13–D16 constrain simulation, learning, historical disclosure and recruitment.
D17 is bounded by D19. D18 derives experience from current support.
See [approved decisions](ARCHITECTURE_DECISIONS.md).

## E · Engineering register

RP01–RP100 are indexed below alongside 25 invariants, 19 decisions and
18 safeguards. Deferred requirements remain product work.

## F · Verification register

S001–S140 and D1301–D1375 complete the 377 entries. Review entries identify
code or design inspection. Only named executable cases and regression results
are test evidence. A register row is not a claim of independent automated coverage.

## G · Evidence authority

The B11 accepted review joins its exact attempt, specification, claim,
repository, issue, funding and consent reference. The accepted head, author,
merge deadline, check outcome and independent reviewer must match. B11 owns
historical authority verification. Attribution follows the stable hunter UUID.
No winner or settlement is required.

## H · Projection

The [projector notes](REPUTATION_ENGINE_ARCHITECTURE.md) describe batching,
receipts and duplicate protection. One contribution key per claim under
B13-evidence.1 and a second uniqueness check on provider PR prevent inflation.
Logged technical decisions remain discoverable after dispatch. The optional
scheduler must be enabled for continuing automatic projection.

## I · Correction

A. Current production transitions can create valid evidence or restrict its
disclosure. Missing or ambiguous information does not prove historical fault.
No approved reachable transition reverses an immutable B11 review.

B. Only mergebase_test installs test_reputation. Its synthetic sibling rows
reuse test display joins, with distinct synthetic claim and PR keys. The
fixture supplies a structured contradiction, rollback, terminal version,
audit, correlation and event. It verifies support-set behavior without
changing B11 facts. This does not qualify a real correction issuer.

C. No production invalidation API or arbitrary protected mutation exists.
Discretionary correction, appeals, identity disputes, reversal and adverse
decisions remain deferred. Database owners remain an infrastructure trust
boundary. Require independently approved correction provenance and review
before any consequential use.

## J · Contributor assessments

Contribution, Quality and positive Reliability each count eligible accepted
claims, with Experience counting distinct stable repository IDs. No averaged
or numerical score exists. Counts of 0, 1–4, 5–19 and 20+ mean Unrated,
Limited evidence, Established evidence and Extended evidence. They describe
sample size only. Unsupported Community and Financial credibility remain
unrated. Owner counts may include historical evidence excluded from display.

## K · Role facts

Owner-only facts count distinct reviewed attempts and repositories separately
from simulated sponsor activations. Withdrawals and expirations are neutral.
No response duration, review quality inference or adverse reliability is derived.

## L · Commitment entitlement

B10 and B12 retain the participant limit, outstanding reservation ordering,
protected seats and exceptional release rules. No reputation-dependent
eligibility change, promotion, demotion or score recalculation is enabled.

## M · Identity

Activation or migration provisions a private profile. Five bounded allocation
attempts, unique owner and slug constraints, and immutable identity protect
the association. Public subject and random dev- alias are independent of the
account. Ordinary reads never provision profiles.

## N · Consent

The owner route uses current participant authority. B02 settings and onboarding
are compatibility inputs only. The Participants adapter removes legacy
publication on reads and writes. Existing settings cannot publish a profile.

## O · Privacy

See [field rules](PROFILE_PRIVACY_AND_VISIBILITY.md). Public history counts
only the authorized returned window, capped at 240 with priority for up to
12 featured items. Withdrawal clears Passport visibility and featured links.
No aggregate, badge or validator authorizes a hidden record.

## P · Passport

The [Passport](CONTRIBUTION_PASSPORT.md) is generated per authorized read
with profile UUID, statement timestamp, policy and visible fields. No-store
and fresh authorization cover requests after committed revocation. Copies
already received and concurrent responses cannot be recalled.

## Q · Learning

B06 achievement summaries stay separate from professional work. Passport
education requires its own grant plus underlying section grants. Skills
come from account settings, never from the verified work skill list.

## R · Simulation

Only the private simulated completion count joins winner, completed payout,
settlement, closed bounty, confirmed funding and payout journal. Issue
contradictions and disputes suppress the count. No unqualified financialCount,
amount or real financial credibility is published.

## S · Historical repositories

Current github_public visibility and grant uncertainty filter display before
aggregation. Repository names do not define experience. A restricted source
does not erase historical professional credit.

## T · API and transactional effects

GET and POST /api/v1/me/profile use participant authentication. POST enforces
CSRF, exact request shape, conditional version and B01 semantic idempotency.
GET /api/v1/developers/{slug} and /passport beneath it use current subject
eligibility. Hidden and missing subjects share 404. Profile and evidence
updates reuse profile.changed.v1 and evidence.changed.v1. No B14 permission
is inferred.

## U · Concurrency

Profile writes recheck the owner session under account, session and profile
locks. One SQL statement snapshot governs each read. The owner tag protects
preference edits, not external evidence freshness. Concurrent projector
workers skip locked events. Tests use two workers and two writers. Restriction
and revocation checks cover committed order. No exhaustive interleaving,
distributed cache or production load qualification is claimed.


## V · Migration and preservation

Fresh V0001–V0023 installation and a second pass applied 23 and zero
migrations respectively. The staged rehearsal includes V0022. The independent
populated rehearsal used a Git archive of B12, isolated PostgreSQL 17.10,
six successful fixture journeys and a transactional application of V0023
followed by rollback. Sorted before/after row digests matched for all 44
pre-existing tables, restricting append-only audit and outbox comparison to
original IDs. There were 21 private profiles, five projected contributions,
two educational achievements, five released claims and seven disputed
receipts. The backfill count matched accepted reviews. This separate data
comparison supplements Flyway validation. Production migration duration and
lock contention remain unqualified.

## W · Regression and remediation

Final local verification passed 50 unit/component, 13 architecture and 177
native tests, or 240 backend tests. The 603 frontend tests included all ten
F14 scenario groups. Combined 843 passed with zero failures, errors or skips.
Clean Maven package, dependency convergence, runtime privilege checks, the
controlled restart snapshot including profiles and evidence, canonical
architecture, draft validation and both OpenAPI descriptions passed. Hosted
CI and browser suites were not run for this backend checkpoint.

The first focused session was interrupted. Its server was no longer running
on resumption. A new focused run passed both original B13 cases. The first
archived B12 run passed 172/173 native tests. One concurrent identical
settlement authorization returned 412. All six selected B12 journeys passed
on the separate populated retry. The first full B13 run passed 173/176 native
tests. Three findings led to these changes.

- Verify and consume provisioning events before the original B01 empty
  backlog assertion. The two legitimate events were previously unaccounted for.
- Check simulated completions immediately after closure, then check zero after
  contradictory movement. The original B13 assertion ran after quarantine.
  Both observations preserve technical credit.
- Close the B12 duplicate-command race also observed on the archive. A receipt
  can appear between the initial lookup and a stale preflight tag. Recheck
  on 412 only. B01 must reauthorize and match the digest, and a first effect
  without fresh proof is refused. Two unit tests cover stale and unrelated
  failures. No authority or financial rule changed.

## X · Local observations

PostgreSQL 17.10 with 325 profiles and 17 evidence rows including two
terminal fixtures. Single EXPLAIN ANALYZE observations in milliseconds follow.

| Probe | Plan | ms |
| --- | --- | ---: |
| Eligible evidence | reputation_subject index | 0.017 |
| Deduplication | reputation_claim index | 0.037 |
| Distinct experience | Aggregate | 9.873 |
| Slug | Unique index | 0.068 |
| Edit precondition | LockRows | 0.060 |
| Owner card | User index and card function | 27.790 |
| Public card | User index and card function | 0.258 |
| Passport card | User index and card function | 0.104 |
| Historical source | Function scan | 21.496 |
| Active claim count | Aggregate | 0.058 |

Card probes measure projection functions, not network requests or equivalent
visibility settings. Publication HTTP including the command took 37.943 ms.
Transaction-only duration was not isolated. The local run used bounded Maven
memory, 32 MiB PostgreSQL shared buffers and 20 connections maximum. One
sample showed about 641 MiB available memory and 12.4 GiB free disk. All six
disposable cluster ports were checked after use and returned no response.
Cluster files were retained. These samples do not establish throughput or
tail latency. Large histories, projector lag and contention require profiling.

## Y · Handoff

B14 needs independent recruitment permission. B15 may consume existing events,
without a manual correction or score override. B16 must render null as unrated,
keep neutral facts separate, include qualifying non-winners, enforce independent
learning and history grants, distinguish private preview from public access,
refresh after revocation, and label simulations. Never infer higher entitlement.
B17 requires privacy and fairness review, correction and appeals governance,
retention, deletion and anonymization decisions, worker monitoring, independent
security review, distributed revocation, scale, production infrastructure
and hosted CI. Historical authentication intermittency remains under observation.
No real payment, adverse scoring, formal appeals or production qualification.

## Z · Local inventory

25 modified and seven new files. Git history and branch unchanged. No staging,
commit, push, merge or B14 work. Local credential-pattern and whitespace
checks cover the intended files. Generated logs, archives, temporary scripts
and clusters are outside the change set.

### Modified

- `.github/workflows/backend.yml`
- `CHANGELOG.md`
- `DEVELOPMENT_STATUS.md`
- `README.md`
- `backend/README.md`
- `backend/database/verify.sql`
- `backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java`
- `backend/src/main/java/com/mergebase/contributions/application/CandidateEvidence.java`
- `backend/src/main/java/com/mergebase/foundation/Database.java`
- `backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java`
- `backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java`
- `backend/src/main/java/com/mergebase/foundation/Problems.java`
- `backend/src/main/java/com/mergebase/identity/infrastructure/Participants.java`
- `backend/src/test/java/com/mergebase/audit/infrastructure/AuditIT.java`
- `backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java`
- `backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java`
- `backend/src/test/resources/fixture.sql`
- `contracts/openapi/mergebase.json`
- `docs/ARCHITECTURE_DECISIONS.md`
- `docs/BACKEND_DEVELOPMENT_ROADMAP.md`
- `docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md`
- `docs/CONTRIBUTION_PASSPORT.md`
- `docs/PROFILE_PRIVACY_AND_VISIBILITY.md`
- `docs/REPUTATION_ENGINE_ARCHITECTURE.md`
- `scripts/verify-native.ps1`

### New

- `backend/src/main/java/com/mergebase/reputation/api/ProfileController.java`
- `backend/src/main/java/com/mergebase/reputation/application/Profiles.java`
- `backend/src/main/java/com/mergebase/reputation/infrastructure/PostgresProfiles.java`
- `backend/src/main/java/com/mergebase/reputation/infrastructure/ReputationSchedule.java`
- `backend/src/main/resources/db/migration/V0023__reputation.sql`
- `backend/src/test/java/com/mergebase/contributions/application/CandidateEvidenceTest.java`
- `docs/B13_IMPLEMENTATION_REPORT.md`

## Traceability index

| Requirement | Evidence or disposition |
| --- | --- |
| RP01 — Repository integrity. | B–D · Git and inventory |
| RP02 — Branch synchronization. | B–D · Git and inventory |
| RP03 — Previous milestone ancestry. | B–D · Git and inventory |
| RP04 — Recovery checkpoint. | B–D · Git and inventory |
| RP05 — Canonical database inventory. | B–D · Git and inventory |
| RP06 — Canonical API inventory. | B–D · Git and inventory |
| RP07 — Canonical event inventory. | B–D · Git and inventory |
| RP08 — Authorization policy inventory. | B–D · Git and inventory |
| RP09 — Lifecycle reconciliation. | B–D · Git and inventory |
| RP10 — D1–D17 decision traceability. | B–D · Git and inventory |
| RP11 — Evidence persistence. | G–H · V0023 |
| RP12 — Stable evidence identity. | G–H · V0023 |
| RP13 — Authoritative source identity. | G–H · V0023 |
| RP14 — Evidence ownership. | G–H · V0023 |
| RP15 — Evidence dimension classification. | G–H · V0023 |
| RP16 — Structured proof. | G–H · V0023 |
| RP17 — Policy versioning. | G–H · V0023 |
| RP18 — Evidence uniqueness. | G–H · V0023 |
| RP19 — Evidence projector authority. | G–H · V0023 |
| RP20 — Historical backfill. | G–H · V0023 |
| RP21 — Upstream event reconciliation. | G–H · V0023 |
| RP22 — Semantic deduplication. | G–H · V0023 |
| RP23 — Replay safety. | G–H · V0023 |
| RP24 — Evidence invalidation. | I · terminal fixture and restart |
| RP25 — Recalculation and restart durability. | I · terminal fixture and restart |
| RP26 — Contribution evidence. | J–K · card and facts |
| RP27 — Contribution quality evidence. | J–K · card and facts |
| RP28 — Contributor reliability evidence. | J–K · card and facts |
| RP29 — Experience evidence. | J–K · card and facts |
| RP30 — Financial credibility evidence. | J–K · card and facts |
| RP31 — Community evidence. | J–K · card and facts |
| RP32 — Missing evidence treatment. | J–K · card and facts |
| RP33 — Evidence sufficiency. | J–K · card and facts |
| RP34 — Confidence representation. | J–K · card and facts |
| RP35 — Approved normalization. | J · numerical work deferred |
| RP36 — Approved dimension calculation. | J · numerical work deferred |
| RP37 — Approved aggregate calculation. | J · numerical work deferred |
| RP38 — Accepted non-winner recognition. | G–K · source review |
| RP39 — Maintainer reliability. | G–K · source review |
| RP40 — Funder reliability. | G–K · source review |
| RP41 — Approved reputation levels. | L · no promotion or demotion |
| RP42 — Commitment entitlement calculation. | L · no promotion or demotion |
| RP43 — Unrated participant treatment. | L · no promotion or demotion |
| RP44 — Promotion behavior. | L · no promotion or demotion |
| RP45 — Demotion behavior. | L · no promotion or demotion |
| RP46 — Existing commitment protection. | L · B10 and B12 |
| RP47 — Outstanding reservation handling. | L · B10 and B12 |
| RP48 — Participant-wide concurrency. | L · B10 and B12 |
| RP49 — Protected competition occupancy. | L · B10 and B12 |
| RP50 — Strict FIFO preservation. | L · B10 and B12 |
| RP51 — Profile persistence. | M · provisioning and snapshot |
| RP52 — Stable profile identity. | M · provisioning and snapshot |
| RP53 — Authoritative account association. | M · provisioning and snapshot |
| RP54 — Slug issuance. | M · provisioning and snapshot |
| RP55 — Slug uniqueness. | M · provisioning and snapshot |
| RP56 — Slug reassignment protection. | M · provisioning and snapshot |
| RP57 — Owner profile projection. | M · provisioning and snapshot |
| RP58 — Public card projection. | M · provisioning and snapshot |
| RP59 — Profile versioning. | M · provisioning and snapshot |
| RP60 — Account restriction handling. | M · provisioning and snapshot |
| RP61 — Authoritative publication ownership. | N–O · publication |
| RP62 — B02 preference reconciliation. | N–O · publication |
| RP63 — Historical consent migration. | N–O · publication |
| RP64 — Default-private configuration. | N–O · publication |
| RP65 — Affirmative publication consent. | N–O · publication |
| RP66 — Field-level disclosure. | N–O · publication |
| RP67 — Visibility dependency matrix. | N–O · publication |
| RP68 — Featured contribution restrictions. | N–O · publication |
| RP69 — Publication revocation. | N–O · publication |
| RP70 — Conditional update enforcement. | N–O · publication |
| RP71 — Publication idempotency. | N–O · publication |
| RP72 — Current visibility revalidation. | N–O · publication |
| RP73 — Confidential evidence exclusion. | N–O · publication |
| RP74 — Historical repository privacy. | N–O · publication |
| RP75 — Stale projection prevention. | N–O · publication |
| RP76 — Passport identity. | P–S · Passport |
| RP77 — Generation metadata. | P–S · Passport |
| RP78 — Applicable policy metadata. | P–S · Passport |
| RP79 — Owner preview. | P–S · Passport |
| RP80 — Public Passport authorization. | P–S · Passport |
| RP81 — Section-level permissions. | P–S · Passport |
| RP82 — Verified contribution projection. | P–S · Passport |
| RP83 — Educational section separation. | P–S · Passport |
| RP84 — Financial summary restrictions. | P–S · Passport |
| RP85 — Revocation and export limitations. | P–S · Passport |
| RP86 — Existing audit integration. | T–U · commands and native tests |
| RP87 — Transactional outbox integration. | T–U · commands and native tests |
| RP88 — Consumer receipt integration. | T–U · commands and native tests |
| RP89 — Transaction coordination. | T–U · commands and native tests |
| RP90 — Controlled concurrency. | T–U · commands and native tests |
| RP91 — Migration qualification. | V–X · local checks |
| RP92 — Historical data preservation. | V–X · local checks |
| RP93 — Restart durability. | V–X · local checks |
| RP94 — Complete automated regression. | V–X · local checks |
| RP95 — Performance qualification. | V–X · local checks |
| RP96 — B14 recruitment handoff. | Y–Z · handoff |
| RP97 — B15 oversight handoff. | Y–Z · handoff |
| RP98 — B16 adapter handoff. | Y–Z · handoff |
| RP99 — B17 release limitations. | Y–Z · handoff |
| RP100 — Final implementation evidence. | Y–Z · handoff |
| S001 — Correct repository. | B–D · repository review |
| S002 — Correct branch. | B–D · repository review |
| S003 — Exact starting HEAD. | B–D · repository review |
| S004 — All 31 milestone ancestors preserved. | B–D · repository review |
| S005 — F15 recovery checkpoint preserved. | B–D · repository review |
| S006 — Historical migrations unchanged. | B–D · repository review |
| S007 — Canonical table inventory reconciled. | B–D · repository review |
| S008 — Canonical operation inventory reconciled. | B–D · repository review |
| S009 — Canonical event inventory preserved. | B–D · repository review |
| S010 — Authorization policies reconciled. | B–D · repository review |
| S011 — Lifecycle definitions reconciled. | B–D · repository review |
| S012 — Approved D1–D17 decisions preserved. | B–D · repository review |
| S013 — No unrelated implementation changes. | B–D · repository review |
| S014 — Finalized frontend unchanged. | B–D · repository review |
| S015 — No unauthorized dependencies. | B–D · repository review |
| S016 — Stable source identity establishes evidence. | G–H · source and privilege review |
| S017 — Mutable username cannot establish evidence ownership. | G–H · source and privilege review |
| S018 — Incorrect participant attribution is refused. | G–H · source and privilege review |
| S019 — Exact accepted revision remains associated. | G–H · source and privilege review |
| S020 — Immutable specification remains associated. | G–H · source and privilege review |
| S021 — Independent technical review remains associated. | G–H · source and privilege review |
| S022 — Repeated revisions do not duplicate contribution credit. | G–H · source and privilege review |
| S023 — Repeated events do not duplicate evidence. | G–H · source and privilege review |
| S024 — Replayed projector work remains idempotent. | G–H · source and privilege review |
| S025 — Delayed events revalidate current authoritative records. | G–H · source and privilege review |
| S026 — Out-of-order events preserve correct evidence. | G–H · source and privilege review |
| S027 — Missing source records do not fabricate evidence. | G–H · source and privilege review |
| S028 — Invalid source records do not establish eligible evidence. | G–H · source and privilege review |
| S029 — Evidence uniqueness remains enforced. | G–H · source and privilege review |
| S030 — Unauthorized evidence writing is refused. | G–H · source and privilege review |
| S031 — Evidence policy version is preserved. | G–H · source and privilege review |
| S032 — Historical backfill remains deterministic. | G–H · source and privilege review |
| S033 — Failed projection produces no partial evidence. | Native · reputationPublication |
| S034 — Controlled restart preserves evidence. | V · restart |
| S035 — Concurrent projection preserves deduplication. | Native · reputationPublication |
| S036 — Accepted contribution establishes applicable professional evidence. | Native · reputationPublication |
| S037 — Accepted non-winner retains applicable professional recognition. | J–K · eligibility review |
| S038 — Winning does not independently establish technical quality. | J–K · eligibility review |
| S039 — Payment does not independently establish technical quality. | J–K · eligibility review |
| S040 — Financial authorization does not establish successful payment. | J–K · eligibility review |
| S041 — Rejected work does not automatically establish misconduct. | J–K · eligibility review |
| S042 — Changes Requested does not automatically establish unreliability. | J–K · eligibility review |
| S043 — Exceptional release does not automatically reduce reliability. | J–K · eligibility review |
| S044 — Provider unavailability does not automatically reduce reliability. | J–K · eligibility review |
| S045 — Repository restriction does not automatically establish misconduct. | J–K · eligibility review |
| S046 — Missing evidence remains unrated. | J–K · eligibility review |
| S047 — Unsupported dimensions do not receive fabricated zero scores. | J–K · eligibility review |
| S048 — Missing weights are not silently redistributed. | J–K · eligibility review |
| S049 — Approved minimum evidence requirements are enforced. | J–K · eligibility review |
| S050 — Approved dimension formulas remain deterministic. | J–K · eligibility review |
| S051 — Approved aggregate formulas remain deterministic. | Deferred · D1, D6, D8 |
| S052 — Evidence confidence is represented accurately. | J–K · eligibility review |
| S053 — Maintainer reliability remains role-specific. | J–K · eligibility review |
| S054 — Funder reliability remains role-specific. | J–K · eligibility review |
| S055 — Unresolved disputes do not automatically establish adverse reputation. | J–K · eligibility review |
| S056 — Unsupported community evidence remains unrated. | J–K · eligibility review |
| S057 — Browsing does not establish professional contribution. | J–K · eligibility review |
| S058 — Bookmarks do not establish professional contribution. | J–K · eligibility review |
| S059 — Queue participation does not establish professional contribution. | J–K · eligibility review |
| S060 — Administrative privilege does not establish professional quality. | J–K · eligibility review |
| S061 — Unrated participants retain approved entry entitlement. | L · B10 and B12 regression or unchanged policy |
| S062 — Unapproved scoring cannot increase commitment limits. | L · B10 and B12 regression or unchanged policy |
| S063 — Approved promotion follows authoritative evidence. | Deferred · D1, D6, D8 |
| S064 — Approved demotion follows authoritative evidence. | Deferred · D1, D6, D8 |
| S065 — Existing valid commitments follow approved demotion rules. | Deferred · D1, D6, D8 |
| S066 — Outstanding reservations follow approved eligibility rules. | L · B10 and B12 regression or unchanged policy |
| S067 — New commitments respect current entitlement. | L · B10 and B12 regression or unchanged policy |
| S068 — Concurrent claims preserve participant-wide limits. | L · B10 and B12 regression or unchanged policy |
| S069 — Concurrent reservation acceptance preserves entitlement. | L · B10 and B12 regression or unchanged policy |
| S070 — Evidence recalculation and commitment creation remain consistent. | L · B10 and B12 regression or unchanged policy |
| S071 — Exceptional release remains independent of competition occupancy. | L · B10 and B12 regression or unchanged policy |
| S072 — Exclusive Assignment protected capacity remains enforced. | L · B10 and B12 regression or unchanged policy |
| S073 — Limited Competition protected capacity remains enforced. | L · B10 and B12 regression or unchanged policy |
| S074 — Open Race retains zero-reserved-seat semantics. | L · B10 and B12 regression or unchanged policy |
| S075 — Strict FIFO remains preserved. | L · B10 and B12 regression or unchanged policy |
| S076 — Profile identity is stable. | L · B10 and B12 regression or unchanged policy |
| S077 — Profile belongs to the authoritative account. | L · B10 and B12 regression or unchanged policy |
| S078 — Slug uniqueness remains enforced. | L · B10 and B12 regression or unchanged policy |
| S079 — Reserved identifiers follow approved restrictions. | L · B10 and B12 regression or unchanged policy |
| S080 — Slug reuse cannot transfer professional reputation. | L · B10 and B12 regression or unchanged policy |
| S081 — Unpublished profiles remain inaccessible publicly. | M–O · consent review |
| S082 — Optional publication permissions default to false. | M–O · consent review |
| S083 — Publication requires affirmative consent. | M–O · consent review |
| S084 — Historical ambiguous preferences fail closed. | M–O · consent review |
| S085 — B02 and B13 consent ownership remains consistent. | M–O · consent review |
| S086 — Owner projection requires current owner authority. | M–O · consent review |
| S087 — Public projection requires active eligible subject. | M–O · consent review |
| S088 — Unknown publication fields are refused. | Native · reputationConsentValidation |
| S089 — Unsupported publication versions are refused. | Native · reputationConsentValidation |
| S090 — Conditional version prevents stale updates. | Native · reputationPublication |
| S091 — Publication command requires applicable CSRF protection. | M–O · consent review |
| S092 — Publication command remains semantically idempotent. | Native · reputationPublication |
| S093 — Concurrent publication updates preserve authoritative consent. | Native · reputationPublication |
| S094 — Revocation prevents subsequent unauthorized reads. | Native · reputationPublication |
| S095 — Failed publication transaction creates no successful public effect. | Native · reputationConsentValidation |
| S096 — Public profile excludes unauthorized fields. | M–O · consent review |
| S097 — Featured work cannot bypass history permission. | Native · reputationPublication |
| S098 — Public learning permission remains independently enforced. | P–S · projection review |
| S099 — Passport learning permission remains independently enforced. | Native · reputationPublication |
| S100 — Public Passport requires profile publication. | P–S · projection review |
| S101 — Public Passport requires explicit Passport visibility. | Native · reputationConsentValidation |
| S102 — Passport sections respect individual permissions. | P–S · projection review |
| S103 — Owner preview does not establish public consent. | P–S · projection review |
| S104 — Passport metadata identifies applicable policy. | P–S · projection review |
| S105 — Passport generation respects current evidence. | Native · reputationPublication |
| S106 — Invalidated evidence follows approved projection rules. | Fixture · reputationSyntheticSupport |
| S107 — Repository restriction prevents prohibited disclosure. | Native · reputationPublication |
| S108 — Historical professional evidence follows approved preservation rules. | Native · reputationPublication |
| S109 — Private repository references are not leaked. | P–S · projection review |
| S110 — Confidential technical review evidence is excluded. | P–S · projection review |
| S111 — Confidential identity evidence is excluded. | P–S · projection review |
| S112 — Confidential financial evidence is excluded. | P–S · projection review |
| S113 — Financial summaries require applicable authorization. | P–S · projection review |
| S114 — Simulated settlement is not represented as real earnings. | P–S · projection review |
| S115 — Passport revocation prevents subsequent controlled access. | P–S · projection review |
| S116 — Educational completion remains distinct from professional contribution. | P–S · projection review |
| S117 — Practice completion does not establish paid contribution quality. | P–S · projection review |
| S118 — Educational achievements respect publication consent. | P–S · projection review |
| S119 — Self-reported skills remain distinguishable. | P–S · projection review |
| S120 — Evidence invalidation preserves historical provenance. | Fixture · reputationSyntheticSupport |
| S121 — Duplicate invalidation creates no duplicate effect. | Fixture · reputationSyntheticSupport |
| S122 — Temporary disclosure restriction is not silently treated as permanent invalidation. | I, T · provenance review |
| S123 — Policy rebuild preserves previous version evidence. | Deferred · D1, D6, D8 |
| S124 — Policy comparison follows approved activation rules. | Deferred · D1, D6, D8 |
| S125 — Unauthorized policy activation is refused. | Deferred · D1, D6, D8 |
| S126 — Audit attribution remains authoritative. | I, T · provenance review |
| S127 — Evidence events remain transactionally consistent. | I, T · provenance review |
| S128 — Publication events remain transactionally consistent. | Native · reputationPublication |
| S129 — Failed transactions emit no successful business event. | Native · reputationPublication |
| S130 — Fresh PostgreSQL migration succeeds. | V · migration and restart |
| S131 — Populated V0022 upgrade preserves historical data. | V · migration and restart |
| S132 — Repeat migration verification succeeds. | V · migration and restart |
| S133 — Runtime database privileges remain appropriate. | V · migration and restart |
| S134 — Controlled restart preserves publication consent. | V · migration and restart |
| S135 — Controlled restart preserves invalidation evidence. | V · migration and restart |
| S136 — All ten F14 integration scenarios remain preserved. | W · regression |
| S137 — Complete backend regression passes. | W · regression |
| S138 — Complete frontend regression passes. | W · regression |
| S139 — Public publication does not establish recruitment consent. | Y–Z · scope review |
| S140 — Final implementation inventory contains only approved B13 work. | Y–Z · scope review |
| I1 — No professional evidence without authoritative provenance. | Design review · D, G–Y |
| I2 — No professional attribution based solely on mutable handles. | Design review · D, G–Y |
| I3 — No duplicate credit from repeated revisions. | Design review · D, G–Y |
| I4 — No automatic technical credit from payment. | Design review · D, G–Y |
| I5 — No automatic professional penalty from non-winning status. | Design review · D, G–Y |
| I6 — No automatic adverse reliability effect from exceptional personal release. | Design review · D, G–Y |
| I7 — No fabricated zero score for missing evidence. | Design review · D, G–Y |
| I8 — No unauthorized redistribution of missing weights. | Design review · D, G–Y |
| I9 — No unapproved numerical scoring policy. | Design review · D, G–Y |
| I10 — No unapproved commitment expansion. | Design review · D, G–Y |
| I11 — No violation of B12 protected competition capacity. | Design review · D, G–Y |
| I12 — No unauthorized public profile publication. | Design review · D, G–Y |
| I13 — No unauthorized Passport disclosure. | Design review · D, G–Y |
| I14 — No featured-work privacy bypass. | Design review · D, G–Y |
| I15 — No learning-to-professional evidence substitution. | Design review · D, G–Y |
| I16 — No simulated earnings represented as real earnings. | Design review · D, G–Y |
| I17 — No confidential identity evidence disclosure. | Design review · D, G–Y |
| I18 — No confidential financial evidence disclosure. | Design review · D, G–Y |
| I19 — No historical evidence destruction through ordinary recalculation. | Design review · D, G–Y |
| I20 — No automatic recruitment consent. | Design review · D, G–Y |
| I21 — No unrestricted manual score modification. | Design review · D, G–Y |
| I22 — No unauthorized policy activation. | Design review · D, G–Y |
| I23 — No duplicate evidence effects from replay. | Design review · D, G–Y |
| I24 — No successful publication effect from a failed transaction. | Design review · D, G–Y |
| I25 — No stale projection bypass of current revocation. | Design review · D, G–Y |
| SG01 — Evidence sufficiency semantics | Design review · D, G–Y |
| SG02 — Semantic evidence deduplication | Design review · D, G–Y |
| SG03 — Repository experience reconciliation | Design review · D, G–Y |
| SG04 — Reliability fact separation | Design review · D, G–Y |
| SG05 — Role-specific evidence classification | Design review · D, G–Y |
| SG06 — Independent projector progress | Design review · D, G–Y |
| SG07 — Projection freshness | Design review · D, G–Y |
| SG08 — Consistent public projection | Design review · D, G–Y |
| SG09 — B02 publication compatibility | Design review · D, G–Y |
| SG10 — Profile identity privacy | Design review · D, G–Y |
| SG11 — Public identity field minimization | Design review · D, G–Y |
| SG12 — Educational permission composition | Design review · D, G–Y |
| SG13 — Simulation provenance | Design review · D, G–Y |
| SG14 — Compatible contract extensions | Design review · D, G–Y |
| SG15 — Terminal invalidation integrity | Design review · D, G–Y |
| SG16 — Professional fairness | Design review · D, G–Y |
| SG17 — Retention and deletion governance | Design review · D, G–Y |
| SG18 — Explicit product deferrals | Design review · D, G–Y |
| D1301 — Evidence quantity cannot be interpreted as a numerical reputation score. | G–K · eligibility review |
| D1302 — Multiple policy versions cannot multiply current contribution credit. | G–K · eligibility review |
| D1303 — Multiple revisions cannot multiply accepted contribution counts. | G–K · eligibility review |
| D1304 — Accepted non-winning work retains eligible recognition. | G–K · eligibility review |
| D1305 — Exceptional personal release does not remove professional eligibility. | G–K · eligibility review |
| D1306 — Repository experience remains supported by other valid contributions after one source is invalidated. | Synthetic B · reputationSyntheticSupport |
| D1307 — Neutral withdrawal and expiration facts cannot inflate positive reliability counts. | G–K · eligibility review |
| D1308 — Contributor and role-specific evidence remain semantically independent. | G–K · eligibility review |
| D1309 — Audit dispatcher completion cannot prevent required reputation reconciliation. | G–K · eligibility review |
| D1310 — Reputation events cannot create an unbounded projection loop. | G–K · eligibility review |
| D1311 — Failed projection creates no successful consumer receipt. | Native A · reputationPublication |
| D1312 — Delayed projection cannot bypass current evidence invalidation. | G–K · eligibility review |
| D1313 — Delayed projection cannot bypass current repository restrictions. | G–K · eligibility review |
| D1314 — Public evidence totals exclude all restricted records. | Native A · reputationPublication |
| D1315 — Public sufficiency labels cannot reveal restricted evidence volume. | M–T · contract review |
| D1316 — Requests beginning after committed publication revocation cannot disclose revoked fields. | Native A · reputationPublication |
| D1317 — Stale validators cannot restore public access. | M–T · contract review |
| D1318 — Legacy B02 preference writes cannot authorize B13 publication. | M–T · contract review |
| D1319 — Public responses do not disclose internal account or person identifiers. | M–T · contract review |
| D1320 — Baseline public identity fields do not expose unauthorized private identity data. | M–T · contract review |
| D1321 — Passport education cannot bypass underlying educational disclosure restrictions. | Native A · reputationPublication |
| D1322 — Simulated financial evidence remains explicitly labelled or omitted. | M–T · contract review |
| D1323 — Simulated Funder workflow counts cannot establish real sponsorship credibility. | M–T · contract review |
| D1324 — Terminal invalidation cannot be bypassed through ordinary policy rebuild. | M–T · contract review |
| D1325 — Approved additive metadata preserves canonical API compatibility. | M–T · contract review |
| D1326 — Evidence concentration does not establish an automatic penalty. | L, Y · deferral review |
| D1327 — B13 publication cannot establish recruitment consent. | L, Y · deferral review |
| D1328 — Professional evidence cannot increase the current paid commitment limit. | L, Y · deferral review |
| D1329 — Historical evidence retention limitations remain documented. | L, Y · deferral review |
| D1330 — All explicitly deferred product capabilities remain accurately tracked. | L, Y · deferral review |
| D1331 — A single eligible contribution establishes one repository experience unit. | Native A · reputationPublication |
| D1332 — Multiple eligible contributions in one repository establish one experience unit. | Synthetic B · reputationSyntheticSupport |
| D1333 — Eligible contributions across distinct repositories establish distinct experience units. | J, S · distinct support review |
| D1334 — Repository renaming does not increase experience. | J, S · distinct support review |
| D1335 — Multiple revisions do not increase experience. | J, S · distinct support review |
| D1336 — Invalidating one of multiple supporting contributions preserves experience. | Synthetic B · reputationSyntheticSupport |
| D1337 — Invalidating the final eligible supporting contribution removes current experience. | Synthetic B · reputationSyntheticSupport |
| D1338 — A new independently eligible contribution restores derived experience without restoring invalidated evidence. | Synthetic B · reputationSyntheticSupport |
| D1339 — Previously invalidated contributions remain terminal after derived experience restoration. | Synthetic B · reputationSyntheticSupport |
| D1340 — Duplicate event processing cannot increase experience. | J, S · distinct support review |
| D1341 — Out-of-order events cannot resurrect invalidated contribution evidence. | Synthetic B · reputationSyntheticSupport |
| D1342 — Historical backfill produces the same experience assessment from equivalent authoritative evidence. | J, S · distinct support review |
| D1343 — Multiple evidence policy versions cannot inflate current experience. | J, S · distinct support review |
| D1344 — Repository restrictions suppress applicable public experience without destroying valid historical evidence. | Native A · reputationPublication |
| D1345 — Fresh repository disclosure authorization restores eligible public experience without duplication. | J, S · distinct support review |
| D1346 — Public experience and sufficiency metadata cannot disclose restricted repository activity. | Native A · reputationPublication |
| D1347 — Concurrent contribution creation and invalidation preserve deterministic repository deduplication. | U · ordering review only |
| D1348 — Concurrent repository restriction and public projection preserve approved disclosure guarantees. | U · ordering review only |
| D1349 — Public profile and Passport experience remain consistent with their applicable authorized contribution representations. | Native A · reputationPublication |
| D1350 — Derived experience cannot activate numerical reputation scoring or expand paid commitment entitlement. | J, S · distinct support review |
| D1351 — Permanent invalidation requires a demonstrable approved authoritative contradiction. | C · D19 deferred authority |
| D1352 — Unsupported correction requests cannot establish permanent invalidation. | C · D19 deferred authority |
| D1353 — Arbitrary administrator instructions cannot invalidate professional evidence. | C · D19 deferred authority |
| D1354 — Arbitrary free-text reasons cannot establish correction authority. | C · D19 deferred authority |
| D1355 — Runtime database roles cannot directly perform discretionary invalidation. | I · D19 boundary review |
| D1356 — Generic operator privileges cannot establish correction authority. | C · D19 deferred authority |
| D1357 — B11 historical submissions remain immutable. | I · D19 boundary review |
| D1358 — B11 historical attempts and accepted revisions remain immutable. | I · D19 boundary review |
| D1359 — B11 historical technical reviews remain immutable. | I · D19 boundary review |
| D1360 — Provider unavailability does not establish permanent invalidation. | I · D19 boundary review |
| D1361 — Missing authoritative information does not independently establish a contradiction. | I · D19 boundary review |
| D1362 — Repository restrictions do not automatically invalidate legitimate historical evidence. | I · D19 boundary review |
| D1363 — Financial discrepancies do not independently invalidate professional contribution evidence. | I · D19 boundary review |
| D1364 — Approved invalidation preserves original source provenance. | Synthetic B · reputationSyntheticSupport |
| D1365 — Approved invalidation preserves structured contradiction evidence and attribution. | Synthetic B · reputationSyntheticSupport |
| D1366 — Duplicate contradiction processing remains idempotent. | Synthetic B · reputationSyntheticSupport |
| D1367 — Delayed upstream events cannot restore terminally invalidated evidence. | Synthetic B · reputationSyntheticSupport |
| D1368 — Failed invalidation transactions produce no partial business effects. | Synthetic B · reputationSyntheticSupport |
| D1369 — Evidence invalidation and applicable audit and outbox effects remain atomic. | Synthetic B · reputationSyntheticSupport |
| D1370 — Controlled fixtures verify D18 experience removal and restoration. | Synthetic B · reputationSyntheticSupport |
| D1371 — Newly eligible contributions cannot restore previously invalidated evidence. | Synthetic B · reputationSyntheticSupport |
| D1372 — Public projections exclude applicable invalidated evidence without leaking confidential correction details. | Synthetic B · reputationSyntheticSupport |
| D1373 — Synthetic correction fixtures remain isolated from production business operations. | I · D19 boundary review |
| D1374 — No production-accessible arbitrary correction pathway is introduced. | I · D19 boundary review |
| D1375 — Deferred correction authority and appeals remain explicitly documented. | C · D19 deferred authority |
| D1 — Reputation scoring authority | Decision record · G–K |
| D2 — Contributor dimension formulas | Decision record · G–K |
| D3 — Professional contribution recognition | Decision record · G–K |
| D4 — Contributor reliability | Decision record · G–K |
| D5 — Maintainer and Funder reliability | Decision record · G–K |
| D6 — Paid commitment entitlement | Decision record · L |
| D7 — Authoritative evidence projector | Decision record · H–I |
| D8 — Invalidation and policy versioning | Decision record · H–I |
| D9 — Sole publication authority | Decision record · M–P |
| D10 — Stable developer identity | Decision record · M–P |
| D11 — Field-level publication privacy | Decision record · M–P |
| D12 — Developer Passport | Decision record · M–P |
| D13 — Financial credibility | Decision record · Q–R |
| D14 — Educational evidence | Decision record · Q–R |
| D15 — Historical repository evidence | Decision record · S–Y |
| D16 — Recruitment boundary | Decision record · S–Y |
| D17 — Correction and appeals | Decision record · G–I |
| D18 — Derived repository experience | Decision record · G–I |
| D19 — Authority for correction and invalidation | Decision record · G–I |
