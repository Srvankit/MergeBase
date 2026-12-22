# B07 · Bounty proposal governance implementation · 22 December 2026

## A. Executive summary

B07 implements individual sponsorship and independent technical consent in the existing Java 21 modular monolith. Authorized reviewers can inspect a known proposal's immutable terms through the consent GET. No payment, activation, contribution, publication or frontend cutover is enabled. Sections W–Z record the initial checkpoint. The [final audit](B07_FINAL_AUDIT.md) supersedes those counts and records D7 and D7.1.

## B. Repository integrity

Initial HEAD a6c6100c76d7ad48cd1baf76052a2e872f137550 on feature/b07-bounty-proposal-governance matched develop, origin/develop and the tracking branch with 0/0 divergence. The initial tree and index were clean. Verified 25 finalized ancestors including F17 ba2e89e and B00–B06 ac9c63a, db83438, a504acd, 4333df7, 1405dc3, 5cf5d9b and 96ca631. The B06 tree matched the integrated baseline. The independent F15 recovery reference remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No branch or history changes.

## C. Canonical architecture reconciliation

| # | Authority | B07 resolution |
| --- | --- | --- |
| 1 | F17 database draft and ownership | draft, proposal, specification, maintainer_consent |
| 2 | OpenAPI and D6 | Seven operations listed below, one dedicated GET response |
| 3 | D1 | B02 actor is individual sponsor |
| 4 | funder policy | Active account and selected granted Funder |
| 5 | D1 | Organization sponsorship deferred |
| 6 | B05 and D2 | Current public projection and personal admin evidence for reviewer |
| 7 | B05 | Open issue UUID joined to repository UUID |
| 8 | D5 | Discover only. Preserve Funded, Requested and Practice boundaries |
| 9 | F17 Terms | Exclusive assignment, limited competition, open race |
| 10 | Spec and F04 | Fifteen required fields, server-assigned edition |
| 11 | Beta policy | USD 2,500–500,000 cents |
| 12 | Business rules | Integer half-up 10% additional fee |
| 13 | F17 lifecycles | Draft to submitted, approved or denied, approved to blocked |
| 14 | D2 | Different current personal administrator with Maintainer role |
| 15 | D3 | Reasoned denial or revocation, retained evidence |
| 16 | D3 | Fresh proposal after denial or blocking |
| 17 | D3 | All submitted terms immutable. No editing exception |
| 18 | D4 | Sponsor and issue unique while submitted or approved |
| 19 | B05 | Visibility loss denies access, historical rows remain |
| 20 | D4 | Governance prerequisite only, financial checks in B08 |
| 21 | B01 | Correlated USER audit and scoped receipt |
| 22 | Events contract | proposal.changed.v1 and maintainer_consent.changed.v1 |
| 23 | D2, D3 and D6 | Immutable spec, provider evidence, reviewer, decision and time |
| 24 | Roadmap | B08 activation, B09 discovery, B10 competition, B11 governance inbox and review, B12 resolution, B13 reputation, B14 recruitment, B15 inbox, B16 adapters, B17 release |

| Operation | Route under /api/v1 | Policy | Output |
| --- | --- | --- | --- |
| drafts | GET /me/drafts | funder | DraftPage |
| saveDraft | POST /me/drafts | funder | Draft |
| discard | POST /me/drafts/{id}/discard | sponsor | Receipt |
| propose | POST /proposals | funder | Receipt |
| proposals | GET /me/proposals | funder | ProposalViewPage |
| consent | GET /proposals/{id}/consent | party | ConsentReview |
| decideConsent | POST /proposals/{id}/consent | maintainer | Decision |

## D. Approved architecture decisions

The owner approved option 1 for D1–D5 and option 2 for D6. The [architecture record](BOUNTY_GOVERNANCE_ARCHITECTURE.md) covers ownership, personal authority, frozen submissions, competing sponsors, service boundaries and informed review. Decision alone could not show requirements. ConsentReview therefore preserves id, state, version and optional reason at top level and adds submission (ProposalView), repositoryId, currency, feeMinor, totalMinor and currentGrant. ETag stays in the header. Composition reuses Proposal, Terms and Spec through ProposalView. The original closed Decision schema and unrelated responses stay unchanged. A strict consent GET decoder must adopt ConsentReview. Retrieval establishes no evidence of human understanding.

## E. BG01–BG52 engineering module matrix

All 52 assessed. Deferred components are identified explicitly.

| ID | Module | Implementation or boundary |
| --- | --- | --- |
| BG01 | Architecture and contract reconciliation | F17 inventory and D1–6 in C |
| BG02 | Bounty proposal domain architecture | Controller, application port, Policy and PostgreSQL adapter |
| BG03 | Governance domain model | Four aggregates and guarded transitions |
| BG04 | Database schema reconciliation | F and V0015 |
| BG05 | Forward-only database migrations | Fresh, stepped, repeat verification |
| BG06 | Governance persistence integrity | Frozen triggers, grant evidence |
| BG07 | Database privilege enforcement | verify.sql and proposalIsolation |
| BG08 | Proposal creation | submit and immutableReview |
| BG09 | Proposal ownership | B02 individual only |
| BG10 | Structured specification | Policy.spec |
| BG11 | Bounty title and description validation | Unicode title bounds and required text |
| BG12 | Bounty category classification | Discover only, other kinds excluded |
| BG13 | Bounty mode classification | Policy.terms and SQL capacities |
| BG14 | Deliverables and scope | Mandatory lists, scope and constraints |
| BG15 | Acceptance and verification criteria | Criteria, tests and documentation |
| BG16 | Proposal revision and version integrity | Immutable edition, editing deferred D3 |
| BG17 | Participant proposer eligibility | Funder role and owner predicates |
| BG18 | Organization proposer eligibility | Deferred D1, organization input rejected |
| BG19 | Repository identity | Repository UUID from B05 |
| BG20 | Issue identity | Stable issue UUID and open status |
| BG21 | Repository eligibility | github_public and live grant lock |
| BG22 | Maintainer authority | Personal admin plus Maintainer |
| BG23 | Tenant isolation | No organization sponsorship, B04 isolation preserved |
| BG24 | Authority lifecycle integration | Current session, grant and organization |
| BG25 | Governance review eligibility | ConsentReview, no inbox |
| BG26 | Independent maintainer consent | Different participant with current grant |
| BG27 | Maintainer rejection | Denied with confirmed reason |
| BG28 | Revision request | Deferred D3, no revision request |
| BG29 | Consent withdrawal | Granted to Revoked, proposal blocked |
| BG30 | Material revision reapproval | Fresh submission only, edits deferred D3 |
| BG31 | Conflict-of-interest controls | Same identity refused across roles |
| BG32 | Governance decision history | Append-only decisions with grant reference |
| BG33 | Proposal lifecycle | Submitted, approved, denied, blocked |
| BG34 | Transition authorization | Conditional writes under live role |
| BG35 | Proposal withdrawal and cancellation | Deferred D3, no submitted withdrawal or cancellation |
| BG36 | Duplicate proposal prevention | Partial unique sponsor index |
| BG37 | Issue exclusivity | Competing proposals allowed, paid exclusivity deferred D4 |
| BG38 | Funding eligibility | Prerequisites only, activation deferred D4 |
| BG39 | Repository lifecycle effects | Protected reads, writes and replays rechecked |
| BG40 | Reward amount validation | Integer cents with bounds |
| BG41 | Currency validation | Implicit USD, overrides rejected |
| BG42 | Platform fee and total calculation | Integer half-up and total |
| BG43 | Financial domain isolation | No financial writers or records |
| BG44 | Transaction boundaries | B01 outer command transaction |
| BG45 | Concurrency control | Row locks, unique constraints and races |
| BG46 | Idempotency | Canonical request digest and live replay |
| BG47 | Audit attribution | Authenticated actor and correlation |
| BG48 | Transactional outbox | Validated aggregate events |
| BG49 | Canonical API and defensive verification | Seven routes, dedicated review schema |
| BG50 | Complete regression | W regression record |
| BG51 | Documentation and architecture reconciliation | Architecture record and runbook |
| BG52 | Final implementation qualification | Z qualification |

## F. Database schema

V0015 adds exactly four canonical tables for 27 of 53. Draft owns a partial specification and optional terms. Owner-scoped discard retains the row. Proposal freezes sponsor, issue, repository and economic terms. Specification has a separate UUID and unique proposal-edition pair. Edition and policy are fixed at 1. Consent stores immutable decision rows referencing the specification, reviewer, installation, grant ID, grant version and observation time. Foreign keys preserve evidence. The first review and any subsequent revocation each have distinct records. Triggers protect submitted terms, specification and decisions even during owner-level test updates.

## G. Migration and privilege verification

15 migrations. The Windows launcher checks fresh 15 then 0 and stepped 3, 2, 3, 4, 1, 1, 1 then 0 including the finalized V0014 boundary. Flyway validates historical checksums. Hosted fresh counts were updated, with no hosted execution claimed. Runtime startup checks deny direct table access. verify.sql checks fixed search paths, function ownership, execution grants and private helpers. Only two restricted database entry points handle B07 operations. Test controls exist only in disposable fixtures.

## H. Proposal creation and ownership

The authenticated Funder can maintain independent drafts or submit a complete payload. A saved draft is optional. The server uses the B01 result UUID for new resource identity. A saved draft requires its id, version and current owner collection tag for editing. Discard requires confirmation. Submission contains no draft ID and cannot consume or mutate one. A later draft edit or discard leaves the submitted snapshot unchanged. B08 must reconcile any draft consumption with the future funding chain.

## I. Structured specification

Policy validates title (10–150 Unicode code points on submit), problem, background, solution, deliverables, criteria, tests, constraints, exclusions, skills, contribution, docs, tech, language and difficulty. Nonblank checks exclude whitespace, controls and formatting-only input. Text is capped at 2,000 code points, lists at 12 entries per F04, input at 256 KiB. Drafts allow incomplete text and lists. Supplied monetary terms must be complete. The strict JSON reader rejects duplicate properties, trailing values and unexpected keys. Identity, category, edition, fee and total cannot be set on submission.

## J. Bounty categories and modes

Only a B05 Discover issue can serve as the source. The server accepts no category field. Funded requires B08, Requested conversion B09 and Practice stays in B06. The wire values exclusive-assignment, limited-competition and open-race map to database exclusive, limited and open with exactly one, two to five and zero slots respectively. Neither capacity nor duration starts execution.

## K. Repository and issue identity

The submitted issue UUID resolves the authoritative repository. The B05 mirror preserves provider IDs and refuses ambiguous relationships. Renames do not change either UUID. Closed, opted-out, inaccessible, stale, private, archived or quarantined sources cannot authorize a protected operation. The controlled GitHub fixture exercises changes without external calls. Language and technology are sponsor declarations.

## L. Participant and organization authorization

Current B02 account, browser session, active role and unrevoked role grant are required. Staff credentials, Company membership and educational progress supply no sponsorship rights. Owner lists and draft operations are account scoped. B04 organization eligibility still gates the underlying repository. No organizational sponsor, delegated sponsorship or organizational financial authority is implemented.

## M. Maintainer authority and independence

The reviewer must differ from the sponsor even across role changes. The personal grant must belong to the reviewer, match the installation owner and repository, carry admin capability, be unrevoked and satisfy B05 freshness. The role alone and the installation alone are insufficient. The transaction locks current authority rows before mutation. Replays reauthorize. No delegation or staff override exists. An otherwise valid proposal may lack an eligible independent reviewer.

## N. Consent, rejection and governance decisions

The sponsor and eligible reviewer can inspect the submitted projection. Unrelated actors cannot. The response excludes sponsor identity, private findings, raw authority data and credentials. The reviewer sends the matching GET ETag, edition, decision, confirmed true, summary and findings. The tag covers the whole response, actor, proposal and specification identity, version and grant binding. A mismatched edition or stale tag fails with 412. The POST returns only Decision. Pending derives from the submitted proposal ID before a decision exists. Subsequent decision IDs identify immutable rows.

## O. Proposal revisions and consent invalidation

An incompatible submission cannot inherit approval. Denial and revocation permit a fresh proposal with a distinct specification and fresh independent consent. No material or non-material edits to submitted terms, revision requests, cancellation, reopening or sponsor withdrawal are added. Authority loss denies access without fabricating a lifecycle transition. V0016 separates the synchronization version from the authority period. Stale or uncertain evidence blocks governance. Equivalent refresh can restore eligibility only without observed interruption. Unobserved changes remain possible. Permanent loss of the original reviewer can prevent replacement. A new grant cannot silently approve old terms.

## P. Lifecycle transitions and historical evidence

Draft and required are logical precursors. Submission creates submitted and pending together. Granted produces approved, Denied produces denied and the original authorized reviewer can change granted to Revoked, producing blocked. No activation transition is executed. Append-only evidence and the current proposal version describe the history. Decision summary is the public-to-parties reason. Findings remain internal.

## Q. Duplicate protection and issue exclusivity

Distinct idempotency keys cannot evade the partial unique index on sponsor and issue for submitted and approved states. Distinct sponsors can compete. Denied and blocked history is retained. There is no reservation, paid bounty table or activation race in B07. The earlier browser simulation rejects competing sponsors more strictly.

## R. Reward validation and monetary calculation

Implicit USD cents only. The bounded integer fee is (reward + 5) divided by 10 with integer truncation. The maximum sum is 550,000 cents, safely within signed integer range. Tests use an independent decimal half-up oracle and boundary examples. Rewards 2,500 and 500,000 yield totals 2,750 and 550,000. Reward 2,505 yields 251 fee and 2,756 total. The server derives the quote from frozen policy-v1 terms. Fractional, string, zero, negative, overflow and unsupported currency inputs are rejected. Duration is 3–90 whole days.

## S. Funding eligibility and financial isolation

currentGrant means that a Granted row still matches the current personal grant, authority period and installation under present repository authority. It is one governance prerequisite only. B08 must revalidate sponsor, specification, reviewer, grant and repository independently. There are no funding intents, payment, escrow, ledger, payout, refund, activation, claim or contribution effects.

## T. Idempotency, audit and transactional outbox

B01 keys include the actor, operation, resource and idempotency key. The digest binds the sorted semantic payload and precondition. Identical authorized retries return the current permitted projection. Conflicts give 409. Each successful command records the acting USER. The proposal event tracks each aggregate version. Each consent row emits one consent event. The event guard checks resource IDs and versions, while the existing envelope enforces correlation and excludes proposal text. Resolve specification association through the protected aggregate. No draft event was invented.

## U. Concurrency, transaction integrity and domain isolation

B01 owns the write transaction. Live session, issue, repository authority and affected records are locked and checked before commitment. The tests race two PostgreSQL clients and inject receipt, proposal event, consent event and audit failures. Successful replay after application restart and the database restart comparison cover durability. No provider call is made while holding governance locks. The learning snapshot is compared across consent and the existing ArchUnit boundary rejects unapproved cross-domain access.

### Independent governance rule checks

The oracle is the approved policy, F17 schemas and business invariants, with F04 validation hints. Read projections run in a transaction. Mutations use the B01 transaction including receipt, authorization and event emission. Each applicable limit is local to controlled fixtures. Deferred items have no write path.

| Rule and expectation | Domain and API boundary | SQL or transaction guard | Evidence and limit |
| --- | --- | --- | --- |
| D1 individual only | Funder on save and submit | governance_role, sponsor_id | immutableReview |
| D1 organization excluded | No organization field | No tenant financial grant | proposalIsolation, commercial contract deferred |
| D2 personal authority | Maintainer on review and decision | Locked B05 grant and live installation | approvalRequiresPersonalGrant, no delegation |
| D5 issue identity | Submit by issueId | Open issue to repository join | governanceProviderLifecycle |
| D5 four categories | Reject category input | Discover source only | noClientAuthority, other kinds excluded |
| Terms three modes | Policy.terms on save and submit | Proposal capacity check | modeCapacityAndDuration |
| Spec required fields | Policy.spec on submit | Immutable requirements | requiredSpecification |
| F04 title 10–150 | Policy.spec counts Unicode | Title check | requiredSpecification |
| Beta reward bounds | Policy.quote | Reward check | quoteBoundariesAndRounding |
| USD only | Terms allowlist | Implicit policy 1 | noClientAuthority |
| Fee and total | Derived at review | Frozen proposal reward | immutableReview |
| Half up | Integer cents | No client quote stored | Independent decimal oracle |
| D2 independence | Active reviewer distinct from sponsor | governance checks UID | approvalRequiresPersonalGrant |
| D6 version binding | Signed review tag and edition | Locked proposal and spec FK | immutableReview |
| D3 changed terms | No edit operation | Frozen triggers | Replacement requires fresh review |
| D3 revocation | Original reviewer only | Append decision and block | immutableReview, future obligations need B08 |
| D3 cancellation | No route | No transition | Deferred contract |
| D4 issue exclusivity | Competing sponsors | Outstanding sponsor index | competingSubmissions, paid race deferred B08 |
| D4 financial boundary | currentGrant only | No finance writes | historicalDecisionDoesNotConferAccess |
| B05 quarantine | Review, submit and replay | Current visibility and grants | transferBlocksReview |
| D3 history | No client edits | Immutable evidence and FK | immutableReview and restart |

## V. S01–S80 scenario dispositions

71 applicable passed, 9 deferred, 0 failed, 0 not applicable. The requirement column gives the expected outcome. Evidence refers to native HTTP and PostgreSQL methods in IdentityIT, unit checks in PolicyTest, or the identified inspection. All passes are local. S09, S32–34 and S58–60 cover only the B07 boundary. No organization sponsorship, marketplace conversion, activation or financial eligibility workflow is counted as implemented.

| ID | Requirement | Verification or decision | Observation or dependency | Result |
| --- | --- | --- | --- | --- |
| S01 | Eligible individual proposer creates a valid proposal. | immutableReview | Receipt and submitted snapshot | Pass |
| S02 | Authorized organization representative creates a valid organization-owned proposal. | D1 | Organization sponsorship needs a future commercial contract | Deferred |
| S03 | Ineligible participant cannot create a protected proposal. | immutableReview and proposalIsolation | Company, Hunter and Learner refused | Pass |
| S04 | Invalid organization context is rejected. | proposalIsolation | Organization field rejected | Pass |
| S05 | Valid structured specification is persisted. | immutableReview | Complete nested specification returned | Pass |
| S06 | Missing mandatory specification fields are rejected. | requiredSpecification | Every missing key rejected | Pass |
| S07 | Title length below the approved minimum is rejected. | requiredSpecification | Nine code points rejected | Pass |
| S08 | Title length above the approved maximum is rejected. | requiredSpecification | 151 rejected | Pass |
| S09 | Each canonical bounty category follows its approved rules. | noClientAuthority and proposalIsolation | Only B05 issues accepted, no category input. Requested conversion and activation deferred D5 | Pass |
| S10 | Unsupported bounty category is rejected. | noClientAuthority | Unknown category rejected | Pass |
| S11 | Each canonical bounty mode follows its approved specification rules. | modeCapacityAndDuration | Three valid capacity sets accepted | Pass |
| S12 | Unsupported bounty mode is rejected. | modeCapacityAndDuration | Invented mode rejected | Pass |
| S13 | Required deliverables are validated. | requiredSpecification | Empty and blank entries rejected | Pass |
| S14 | Required acceptance criteria are validated. | requiredSpecification | Empty and blank entries rejected | Pass |
| S15 | Invalid specification relationships are rejected. | immutableReview | No alternate edition or draft overwrite | Pass |
| S16 | Approved proposal revision preserves historical specification evidence. | D3 | In-place revision requires new lifecycle and API | Deferred |
| S17 | Valid authoritative repository reference is accepted. | immutableReview | Repository UUID derived from issue | Pass |
| S18 | Valid authoritative issue reference is accepted. | immutableReview | Synced open issue accepted | Pass |
| S19 | Invalid repository reference is rejected. | proposalIsolation | Repository override rejected | Pass |
| S20 | Invalid issue reference is rejected. | proposalIsolation | Unknown UUID 404 | Pass |
| S21 | Repository and issue relationship must be consistent. | B05 github_apply and governance join | Stable issue to repository relationship enforced | Pass |
| S22 | Repository rename preserves stable identity. | governanceProviderLifecycle | Repository ID and submission unchanged | Pass |
| S23 | Restricted repository eligibility follows canonical policy. | independentDraftsAndOrganizationRestriction | Restricted organization stopped access | Pass |
| S24 | Inaccessible repository cannot establish unauthorized governance eligibility. | governanceProviderLifecycle | Private repository hidden | Pass |
| S25 | Archived repository follows approved eligibility rules. | governanceProviderLifecycle | Archived repository hidden | Pass |
| S26 | Repository transfer quarantine remains effective. | transferBlocksReview | Quarantine blocked read, write and replay | Pass |
| S27 | Revoked repository authority cannot establish new consent. | approvalRequiresPersonalGrant | Revoked grant denied | Pass |
| S28 | Historical proposal evidence survives repository lifecycle changes. | governanceProviderLifecycle | Stored proposal and event remained | Pass |
| S29 | Authenticated proposer can access their approved proposal projection. | immutableReview | Owner snapshot matched | Pass |
| S30 | Unauthorized participant cannot modify another participant's proposal. | immutableReview | Foreign read and draft edit denied, submitted rows frozen | Pass |
| S31 | Organization proposal access follows current membership permissions. | D1 | Organization proposal access requires tenant sponsorship policy | Deferred |
| S32 | Cross-tenant proposal access is rejected. | proposalIsolation and immutableReview | Tenant selector rejected and another Funder denied. Organization-owned model deferred D1 | Pass |
| S33 | Membership revocation prevents unauthorized protected mutations. | historicalDecisionDoesNotConferAccess and B04 regression | Loss of owner Company grant blocked replay. Organization sponsorship revocation deferred D1 | Pass |
| S34 | Restricted organization follows approved proposal eligibility policy. | independentDraftsAndOrganizationRestriction | B04 restriction blocked review and hid drafts | Pass |
| S35 | Revoked participant session cannot perform protected mutations. | proposalIsolation | After logout POST rejected | Pass |
| S36 | Operator authentication does not implicitly establish participant authority. | proposalIsolation | Operator-only GET and POST rejected | Pass |
| S37 | Authorized maintainer can review an eligible proposal. | immutableReview | Authorized reviewer received projection | Pass |
| S38 | Unauthorized reviewer cannot record maintainer consent. | approvalRequiresPersonalGrant | Unassigned Maintainer refused | Pass |
| S39 | Independent maintainer consent records the correct specification identity. | immutableReview | Specification ID stable after grant | Pass |
| S40 | Prohibited self-approval is rejected. | approvalRequiresPersonalGrant | Dual role self-approval denied | Pass |
| S41 | Approved conflict-of-interest requirements are enforced. | approvalRequiresPersonalGrant | Independent personal grant required | Pass |
| S42 | Valid rejection follows the canonical lifecycle. | competingSubmissions | Denied persisted once | Pass |
| S43 | Rejection reason follows approved validation requirements. | decisionRequiresReasonAndConfirmation and proposalIsolation | Blank and excessive reason rejected | Pass |
| S44 | Approved revision request preserves historical governance evidence. | D3 | No revision request transition or operation | Deferred |
| S45 | Approved consent withdrawal preserves historical consent evidence. | immutableReview | Both grant and revocation retained | Pass |
| S46 | Withdrawn consent cannot establish current funding eligibility. | immutableReview | Blocked with currentGrant false | Pass |
| S47 | Material specification revision triggers approved consent revalidation. | D3 | No submitted edits, new proposal requires independent approval | Deferred |
| S48 | Non-material revision follows the approved consent policy. | D3 | No non-material edit exception | Deferred |
| S49 | Renewed valid consent references the current specification. | immutableReview | Fresh review required for new ID | Pass |
| S50 | Historical consent cannot authorize an incompatible specification version. | immutableReview | Old tag rejected on replacement | Pass |
| S51 | Valid proposal lifecycle transition succeeds. | immutableReview | Grant and revocation updated proposal | Pass |
| S52 | Invalid proposal lifecycle transition is rejected. | competingSubmissions | Denied to granted refused | Pass |
| S53 | Unauthorized actor cannot perform a protected lifecycle transition. | approvalRequiresPersonalGrant | Invalid reviewer rejected | Pass |
| S54 | Approved proposal withdrawal follows canonical behavior. | D3 | Submitted withdrawal lacks contract | Deferred |
| S55 | Approved cancellation preserves historical evidence. | D3 | Cancellation lacks contract | Deferred |
| S56 | Repeated proposal creation command produces one approved effect. | competingSubmissions | Repeated key returned same receipt | Pass |
| S57 | Legitimate independent drafts follow approved duplicate policy. | independentDraftsAndOrganizationRestriction | Separate draft UUIDs | Pass |
| S58 | Issue exclusivity follows the canonical lifecycle boundary. | competingSubmissions | Two proposals allowed. Paid activation race deferred to B08 | Pass |
| S59 | Valid governance state establishes approved funding eligibility. | immutableReview | Approval and matching grant established governance prerequisite only | Pass |
| S60 | Missing or invalid consent prevents funding eligibility. | immutableReview and historicalDecisionDoesNotConferAccess | Pending or revoked lacks current consent, authority loss denies access | Pass |
| S61 | Minimum approved reward amount is accepted. | quoteBoundariesAndRounding | 2500 accepted | Pass |
| S62 | Maximum approved reward amount is accepted. | quoteBoundariesAndRounding | 500000 accepted | Pass |
| S63 | Reward below the approved minimum is rejected. | quoteBoundariesAndRounding | 2499 rejected | Pass |
| S64 | Reward above the approved maximum is rejected. | quoteBoundariesAndRounding | 500001 rejected | Pass |
| S65 | Unsupported currency is rejected. | noClientAuthority | Currency overrides rejected | Pass |
| S66 | Platform fee calculation matches the approved 10% rule. | quoteBoundariesAndRounding | 2500 yielded fee 250 | Pass |
| S67 | Fractional-cent fee calculations follow approved half-up rounding. | quoteBoundariesAndRounding | 2505 yielded 251 against decimal oracle | Pass |
| S68 | Total required amount equals reward plus authoritative platform fee. | immutableReview | 2505 plus 251 yielded 2756 | Pass |
| S69 | Repeated authorized command preserves durable idempotency. | governanceAtomicity | Receipt survived application restart | Pass |
| S70 | Conflicting semantic fingerprint is rejected. | competingSubmissions | Changed terms with same key conflicted | Pass |
| S71 | Protected command replay requires current authorization. | transferBlocksReview and historicalDecisionDoesNotConferAccess | Stale access refused | Pass |
| S72 | Concurrent proposal revisions preserve authoritative specification state. | D3 | Concurrent revisions unavailable, frozen snapshot enforced | Deferred |
| S73 | Concurrent governance decisions preserve approved lifecycle consistency. | competingSubmissions | One 200 and one stale 412 | Pass |
| S74 | Authority changes during protected operations follow approved transaction semantics. | approvalRequiresPersonalGrant | Grant loss after GET refused at POST | Pass |
| S75 | Transaction rollback preserves proposal, governance, audit, receipt and outbox consistency. | governanceAtomicity | Faults left snapshots and counts intact | Pass |
| S76 | Required governance events are emitted only for committed state changes. | immutableReview and governanceAtomicity | Version event counts and attribution matched | Pass |
| S77 | Governance consent does not create funding or activate a paid bounty. | immutableReview and V0015 inspection | Only governance rows and infrastructure changed | Pass |
| S78 | Proposal governance does not create claims, contribution acceptance, reputation or settlement effects. | proposalIsolation and ArchUnit | Education unchanged and no downstream writes | Pass |
| S79 | Application and PostgreSQL restart preserve authoritative governance evidence. | governanceAtomicity and verify-native | Application replay and database comparison matched | Pass |
| S80 | Complete B00–B06 and frontend regression remains successful. | W | Regression suites completed | Pass |

### Approval-specific checks

The following 20 D6 checks and 20 earlier approval checks passed within the evidence above or the structural checks in W. They overlap the original scenarios and are not additional test counts.

| ID | Check | Evidence |
| --- | --- | --- |
| D601 | An authorized independent Maintainer receives the complete approved review projection. | immutableReview |
| D602 | The sponsor can access their own authorized proposal projection. | immutableReview |
| D603 | An unrelated participant is denied protected specification access. | immutableReview |
| D604 | A Maintainer without applicable personal repository authority is denied access. | approvalRequiresPersonalGrant |
| D605 | Revoked repository authority prevents subsequent protected review access. | approvalRequiresPersonalGrant |
| D606 | Repository transfer quarantine remains authoritative. | transferBlocksReview |
| D607 | The delivered specification matches the immutable submitted snapshot. | immutableReview |
| D608 | Subsequent draft edits do not alter the review projection. | immutableReview |
| D609 | Monetary terms match authoritative server calculations. | immutableReview and quoteBoundariesAndRounding |
| D610 | Declared technology metadata is not represented as independently verified provider evidence. | immutableReview and ConsentReview description |
| D611 | Consent remains associated with the exact reviewed specification. | immutableReview |
| D612 | Stale conditional requests follow the canonical rejection behavior. | immutableReview and competingSubmissions |
| D613 | Authority changes between review retrieval and decision submission are correctly enforced. | approvalRequiresPersonalGrant and independentDraftsAndOrganizationRestriction |
| D614 | Protected responses exclude credentials and unnecessary sensitive information. | immutableReview and SQL projection allowlist |
| D615 | Existing Decision schema consumers remain compatible. | Contract comparison and POST assertions |
| D616 | OpenAPI validation passes after the approved response extension. | Redocly and architecture verification |
| D617 | No additional public API operation is introduced. | Controller inventory comparison |
| D618 | No additional canonical database table is introduced. | DDL inventory and Flyway history |
| D619 | Governance review and consent produce no financial activation or contribution effects. | V0015 write inspection and proposalIsolation |
| D620 | Complete existing regression remains successful. | W |
| A1 | An active Funder can create an authorized individual draft. | immutableReview |
| A2 | Organization membership does not independently establish sponsorship authority. | immutableReview |
| A3 | A Maintainer role without personal repository authority cannot authorize consent. | approvalRequiresPersonalGrant |
| A4 | Installation access alone does not establish personal consent authority. | immutableReview and B05 installation tests |
| A5 | A sponsor with both Funder and Maintainer roles cannot approve their own proposal. | approvalRequiresPersonalGrant |
| A6 | Current repository restrictions remain authoritative. | independentDraftsAndOrganizationRestriction |
| A7 | Repository transfer quarantine remains effective. | transferBlocksReview |
| A8 | Published submitted specifications remain immutable. | immutableReview |
| A9 | Historical consent cannot authorize a replacement specification. | immutableReview |
| A10 | Denied and revoked governance evidence remains preserved. | immutableReview and competingSubmissions |
| A11 | Independent sponsors can submit competing proposals. | competingSubmissions |
| A12 | Concurrent duplicate outstanding proposals from one sponsor are prevented. | competingSubmissions |
| A13 | Governance consent does not reserve or activate an issue financially. | competingSubmissions and V0015 |
| A14 | Client-declared technology metadata is not represented as verified repository evidence. | immutableReview |
| A15 | Practice content cannot be converted into a paid proposal through unauthorized category selection. | proposalIsolation and noClientAuthority |
| A16 | Every canonical mode enforces its reserved slot constraints. | modeCapacityAndDuration |
| A17 | Duration values below three days and above ninety days are rejected. | modeCapacityAndDuration |
| A18 | Monetary boundary and rounding behavior matches independently calculated expected results. | quoteBoundariesAndRounding |
| A19 | Governance approval creates no financial, contribution or reputation effects. | proposalIsolation and V0015 |
| A20 | Existing educational and administrative security boundaries remain unchanged. | W |

## W. Automated tests, build and contract verification

| Final local execution | Passed | Failed | Errors | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Unit and component | 41 | 0 | 0 | 0 |
| Architecture | 13 | 0 | 0 | 0 |
| Native PostgreSQL | 115 | 0 | 0 | 0 |
| Backend total | 169 | 0 | 0 | 0 |
| Node frontend | 603 | 0 | 0 | 0 |
| Combined | 772 | 0 | 0 | 0 |

Retained the 155 backend baseline and added five unit and nine native tests. Native breakdown is AuditIT 23, NativeIT 8, IdentityIT 65 and OperatorIT 19. The 603 include all ten F14 groups. Counts exclude duplicate runs during clean packaging. Maven Enforcer dependency convergence, Java 21 clean package, native verify, fresh and upgrade migration checks and restart comparison passed. Executable JAR contains V0015 and excludes test SQL and PolicyTest. Controlled Java provider fixtures only.

The architecture validator checks 14 modules, 53 planned tables, 73 operations and 32 policies. Draft checks rejected 11 invalid samples and parsed 24 diagrams. Redocly minimal lint passed on canonical and operational documents. Comparing every controller method and path against OpenAPI found 34 mappings. All seven additions exercised success paths, giving 31 cumulative success paths, two restricted B02 operations and one partial B03 mapping. 39 remain unmapped. A deep comparison to HEAD after removing ConsentReview and restoring the original GET reference found no other contract changes. Git whitespace validation and the scoped scan of all 25 files for credential patterns, generated artifacts and trailing whitespace returned zero flags. The component count is now 95. Shared Decision properties match the review fields. The separate three-probe document remains unchanged.

## X. Resource measurements and changed-file inventory

Available RAM initially 782,340,096 bytes and finally 686,211,072 bytes. Free disk initially 19,323,478,016 bytes and finally 18,785,656,832 bytes. Host snapshots only, no peak measurement. One verification job and disposable server at a time. Two competing HTTP requests per race. JVM limits 384 MiB Maven and test fork, 256 MiB migration, two processors. PostgreSQL 17.10 used 32 MiB shared buffers and at most 20 connections with pool sizes 2 test and 3 local. Clean package 18.597 s. Backend native Maven verify 82 s within a 115.58 s launcher interval estimated from log timestamps. Frontend 15.693 s.

Three B07 disposable clusters retained under Windows TEMP. All three lacked a PID file, bootstrap file and active listener at inspection. Earlier milestone clusters were untouched.

| Directory | Port | Bytes |
| --- | ---: | ---: |
| mergebase-216ce826-e052-4658-a27c-238c94409a95 | 55513 | 82,330,870 |
| mergebase-ed3e8b4c-77c1-465e-bcc6-d16174325a7d | 63559 | 82,865,197 |
| mergebase-4b635475-7758-4dd1-96c4-8632a517f014 | 51782 | 82,610,471 |

17 modified, 8 new, 0 staged. No dependencies added or frontend edits.

```text
 M .github/workflows/backend.yml
 M CHANGELOG.md
 M DEVELOPMENT_STATUS.md
 M README.md
 M architecture/verify.mjs
 M backend/README.md
 M backend/database/verify.sql
 M backend/src/main/java/com/mergebase/foundation/Database.java
 M backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
 M backend/src/main/java/com/mergebase/foundation/Problems.java
 M backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
 M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
 M backend/src/test/resources/fixture.sql
 M contracts/openapi/mergebase.json
 M docs/API_ENDPOINT_CATALOG.md
 M docs/ARCHITECTURE_DECISIONS.md
 M scripts/verify-native.ps1
?? backend/src/main/java/com/mergebase/bounties/api/GovernanceController.java
?? backend/src/main/java/com/mergebase/bounties/application/Governance.java
?? backend/src/main/java/com/mergebase/bounties/domain/Policy.java
?? backend/src/main/java/com/mergebase/bounties/infrastructure/PostgresGovernance.java
?? backend/src/main/resources/db/migration/V0015__proposal_governance.sql
?? backend/src/test/java/com/mergebase/bounties/domain/PolicyTest.java
?? docs/B07_IMPLEMENTATION_REPORT.md
?? docs/BOUNTY_GOVERNANCE_ARCHITECTURE.md
```

## Y. Findings, remediation and remaining limitations

The expanded native run had one setup error in proposalIsolation. Its synthetic helper attempted to provision a Learner role already present. The corrected test switches the existing role through B02 and verifies denial without weakening permissions. All 115 native tests subsequently passed. The historical B03 expected-200 actual-401 synthetic operator login did not recur. Its root cause is still unknown. Preserve the B17 investigation.

Review requires a known proposal ID. Complete inbox delivery awaits B11. B05 currently supports personal authority for the verified installation owner only. Historical approvals survive access loss but cannot override present restrictions. The original version coupling was superseded by D7 and D7.1. No automatic reopening or transition was added. Delegation and organization sponsorship require new approval. Submitted revisions and withdrawal remain excluded. Verify at scale the owner list revision scan, offset pagination, lock ordering under provider churn and large specification payloads.

Before B16 reconcile issue selection, unverified stack declarations, role and personal grant presentation, competing sponsor behavior, draft preservation, frozen submissions, private review decoding and the B11 inbox. The existing frontend still uses simulated providers. No live GitHub OAuth, App or webhook verification, production staff gateway or MFA activation, hosted CI, Docker run, persistent database provisioning, distributed rate limit qualification, production key custody, retention automation, performance certification or independent security assessment. Previous operational limitations, including B06 production curriculum and full educational history delivery, remain.

## Z. Final implementation qualification and B08 prerequisites

**IMPLEMENTATION COMPLETE — READY FOR SEPARATE FINAL ENGINEERING AUDIT**

B08 must load the authoritative proposal, immutable specification and policy version, sponsor, stable repository and issue, latest consent and current reviewer evidence. Recompute USD reward, additional fee and total, and check the duration, mode and reserved slots. Verify current authority, issue eligibility and independently confirmed funding inside an activation design that handles competing proposals, pending or uncertain obligations, duplicate confirmations, consent revocation and the active/paused paid-issue uniqueness invariant. Resolve draft linkage before consumption. No B08 operations, tables or financial effects were implemented. See the final audit for local acceptance.
