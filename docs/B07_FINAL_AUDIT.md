# B07 final engineering audit · 22 December 2026

## A. Executive summary

The original implementation tied consent validity to routine synchronization. V0016 corrects that coupling under D7 and D7.1. Approval is technical evidence only. This report covers local implementation and controlled regressions. The frontend stays simulated.

## B. Repository integrity

feature/b07-bounty-proposal-governance started at a6c6100c76d7ad48cd1baf76052a2e872f137550, even with its upstream. Initial implementation had 17 modified and eight new files, empty index. Verified 25 prior milestone commits with merge-base and preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No branch operation, remote mutation, dependency or frontend change.

## C. Architecture reconciliation

Sources are F17 draft.sql, policies.json, OpenAPI, BUSINESS_RULES, B01–B06 records and the approved [governance decisions](BOUNTY_GOVERNANCE_ARCHITECTURE.md). GovernanceController delegates through Governance to PostgresGovernance. Writes run inside B01 Commands, protected reads and post-command projections in fresh authorized transactions.

| Rule | Route and application | Database enforcement | Evidence and boundary |
| --- | --- | --- | --- |
| D1 sponsor | ParticipantFilter, Identity and Funder on drafts and proposals | governance_role locks user/session/role, owner predicates | immutableReview, no organization |
| D2 independent authority | Consent GET and POST check actor | governance locks B04 owner, B05 source and personal admin, excludes sponsor | approvalRequiresPersonalGrant, only verified installer |
| D3 immutable submission | Policy separates save from submit | snapshot and frozen triggers | immutableReview, no submitted revision |
| D4 competition | POST proposal and conflict mapping | partial sponsor/issue uniqueness | competingSubmissions, paid exclusion later |
| D5 Discover | Policy rejects category input | open issue and verified repo | proposalIsolation, no verified stack |
| D6 informed review | signed ConsentReview and edition | specification joined to proposal, decision FK | immutableReview, no inbox or comprehension guarantee |
| D7 continuity | Mirror applies fenced snapshots | V16 triggers, consent period, locked grant | interruptedEvidence, legacy period unknown |
| D7.1 freshness | Mirror flags temporary failures | checked_at cutoff and uncertain hold | equivalentEvidence, external gaps unobservable |

## D. BA01–BA80

All 80 assessed. Each row identifies the verification or implementation finding. Scope exclusions and residual risks apply as recorded in F, V and Y.

| ID | Audit area | Evidence or disposition |
| --- | --- | --- |
| BA01 | Repository integrity | Git refs and ancestry in B |
| BA02 | Approved change inventory | Explicit file manifest X |
| BA03 | Six-decision reconciliation | D1–6 routes and policies in C |
| BA04 | Canonical business rules | BUSINESS_RULES and F17 in C/T |
| BA05 | Original module reconciliation | BG inventory E |
| BA06 | Original scenario reconciliation | S matrix F |
| BA07 | Milestone scope isolation | ArchUnit and V15/V16 write sets |
| BA08 | Dependency and frontend preservation | Git path and manifest comparison |
| BA09 | Canonical table inventory | Migration inventory I |
| BA10 | Migration correctness | V15 freeze and V16 period triggers |
| BA11 | Migration upgrade verification | verify-native and populated upgrade rehearsal |
| BA12 | Referential integrity | V15 foreign keys from actor through spec |
| BA13 | Lifecycle constraints | frozen_governance and one_review |
| BA14 | Historical evidence integrity | immutableReview and interruptedEvidence |
| BA15 | Database privilege boundaries | database/verify.sql and Database guard |
| BA16 | Database concurrency guarantees | competingSubmissions and concurrentDecision |
| BA17 | Draft ownership | Owner predicate and immutableReview |
| BA18 | Draft creation | Draft step and owner cap in governance |
| BA19 | Draft editing | Version and signed collection tag |
| BA20 | Draft discard | Confirmed soft discard |
| BA21 | Draft preservation after submission | Independent submit payload |
| BA22 | Specification snapshot integrity | ImmutableReview GET equality |
| BA23 | Specification completeness | requiredSpecification exact keys |
| BA24 | Text and resource bounds | UTF-8, visible title and body caps |
| BA25 | Mode and duration constraints | modeCapacityAndDuration |
| BA26 | Specification immutability | Frozen specification trigger |
| BA27 | Sponsor identity | Session subject only |
| BA28 | Funder eligibility | governance_role plus participant filter |
| BA29 | Organization sponsorship exclusion | noClientAuthority |
| BA30 | Participant isolation | proposalIsolation |
| BA31 | Session and account lifecycle | HistoricalDecisionDoesNotConferAccess and B02 |
| BA32 | Administrative separation | OperatorIT and ArchUnit |
| BA33 | Repository identity | B05 UUID through rename |
| BA34 | Issue identity | issue FK and locked open row |
| BA35 | Repository and issue eligibility | equivalentEvidence closure check |
| BA36 | Repository lifecycle integration | governanceProviderLifecycle and interruptedEvidence |
| BA37 | Maintainer role eligibility | governance_role |
| BA38 | Personal repository authority | approvalRequiresPersonalGrant |
| BA39 | Repository grant validity | D7F matrix |
| BA40 | Installation authority distinction | B05 denied admin fixture |
| BA41 | Independent consent | Dual-role self approval refused |
| BA42 | Governance lifecycle | V15 frozen_terms |
| BA43 | Consent approval | immutableReview Granted |
| BA44 | Consent denial | competingSubmissions Denied |
| BA45 | Consent revocation | interruptedEvidence Revoked |
| BA46 | Historical versus current authority | Historical hash and currentGrant |
| BA47 | Grant-version change behavior | Equivalent refresh and rename |
| BA48 | Governance authority consistency | Delayed snapshot fence and material loss |
| BA49 | ConsentReview contract | ConsentReview schema and projection |
| BA50 | Sponsor review access | immutableReview sponsor GET |
| BA51 | Independent Maintainer review access | immutableReview reviewer GET |
| BA52 | Protected projection confidentiality | Explicit allowlist and no-store |
| BA53 | Review snapshot accuracy | ProposalView equality |
| BA54 | Conditional-request consistency | Signed tag, stale edition and sync |
| BA55 | Authorization revalidation | Live replay checks |
| BA56 | Contract compatibility | Decision unchanged, GET upgrade required |
| BA57 | Proposal lifecycle integrity | V15 transition trigger |
| BA58 | Unsupported workflow exclusion | No cancellation or edit route |
| BA59 | Competing sponsor proposals | Two distinct Funders |
| BA60 | Sponsor-level outstanding uniqueness | sponsor_outstanding |
| BA61 | Concurrent submission consistency | 200 and 409 race |
| BA62 | Activation-level exclusivity boundary | Paid exclusivity reserved for B08 |
| BA63 | Reward and currency validation | Policy.quote and override rejection |
| BA64 | Platform fee calculation | Additional fee in projection |
| BA65 | Rounding and precision | BigDecimal independent oracle |
| BA66 | Monetary snapshot consistency | Policy version 1 and fixed cents |
| BA67 | Financial domain isolation | No money writer |
| BA68 | Educational and contribution isolation | proposalIsolation and ArchitectureTest |
| BA69 | Transaction boundaries | Commands.execute |
| BA70 | Idempotency and authorized replay | Signed digest and same-key replay |
| BA71 | Audit attribution | USER audit and trace |
| BA72 | Transactional outbox | Versioned events and guard |
| BA73 | Rollback and recovery | governanceAtomicity and grant rollback |
| BA74 | Restart durability | Application and PostgreSQL snapshots |
| BA75 | Historical authentication and fixture review | Learner role switch, B03 risk retained |
| BA76 | Complete backend regression | Maven native-it |
| BA77 | Complete frontend regression | Web test and F14 |
| BA78 | Build, dependency and contract verification | Enforcer, architecture, Redocly and Git |
| BA79 | Resource and database safety | Isolated launcher and listener checks |
| BA80 | Documentation and acceptance | Audit and release records |

## E. BG01–BG52

52 reviewed. The original report section references below are retained. V0016 supplements BG04–07, BG21–26, BG38 and BG44–52. Final counts and qualification are in W–Z.

| ID | Module | Reconciliation |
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

## F. Original scenarios

71 pass, nine approved deferrals, zero failed or inapplicable. S02 and S31 need a future organization sponsorship and tenant policy contract. S16, S44, S47, S48 and S72 need versioned revision and re-consent contracts. S54 and S55 require explicit withdrawal and cancellation transitions. Until then the sponsor cannot edit or release an outstanding approved proposal. B08 must respect these limits. S09, S32–34 and S58–60 count only the local boundaries tested.

| ID | Expected | Evidence | Actual or limitation | Result |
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

## G. Architecture and D6 checks

The first 20 checks apply D1–5 and the next 20 apply D6. All expected outcomes below matched within the local scope. Evidence names identify actual native tests, unit checks or contract inspections. See Q for compatibility limits.

| ID | Rule and observed result | Evidence |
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

## H. Final verification

50 AV, 30 D7 and 20 D7F requirements. Each row is a pass against the stated expectation. IdentityIT uses controlled HTTP and native PostgreSQL. PolicyTest is independent of HTTP. Contract and source comparisons are inspections. Rows overlap and add no tests to W. AV01–10 apply D1/D3, AV11–20 D1/D2/D5/D7, AV21–30 D2–4, AV31–40 D6, AV41–50 D4 and cross-domain rules. D7 covers period integrity, D7F the freshness amendment. All are limited to the local fixtures and exclusions in V. Protected denials indicate false eligibility without disclosing a resource.

| ID | Expected and observed outcome | Evidence |
| --- | --- | --- |
| AV01 | Authorized draft creation preserves authoritative sponsor identity. | immutableReview |
| AV02 | Draft editing follows approved validation and concurrency semantics. | immutableReview |
| AV03 | Draft discard preserves unrelated historical submitted evidence. | immutableReview |
| AV04 | Proposal submission preserves the saved draft. | immutableReview |
| AV05 | Submitted specification remains independent of later draft edits. | immutableReview |
| AV06 | Submitted specification remains immutable after governance approval. | immutableReview |
| AV07 | Historical specification remains preserved after denial or revocation. | immutableReview + competingSubmissions |
| AV08 | Required specification fields and relationships are consistently enforced. | requiredSpecification |
| AV09 | Title and text validation match approved Unicode and whitespace semantics. | requiredSpecification |
| AV10 | Mode, slot and duration boundary behavior matches canonical requirements. | modeCapacityAndDuration |
| AV11 | Active eligible Funder can submit an authorized proposal. | immutableReview |
| AV12 | Ineligible participant cannot establish sponsorship authority. | proposalIsolation |
| AV13 | Organization membership does not grant unauthorized sponsorship authority. | proposalIsolation |
| AV14 | Participant and operator security boundaries remain separate. | proposalIsolation + OperatorIT |
| AV15 | Repository and issue identity remain authoritative. | governanceProviderLifecycle |
| AV16 | Repository rename preserves valid stable identity. | equivalentEvidence |
| AV17 | Repository restriction prevents unauthorized current eligibility. | independentDraftsAndOrganizationRestriction |
| AV18 | Repository transfer quarantine remains effective. | interruptedEvidence |
| AV19 | Revoked repository grant cannot authorize new governance decisions. | approvalRequiresPersonalGrant |
| AV20 | Routine repository synchronization follows the approved consent-validity policy. | equivalentEvidence |
| AV21 | Active Maintainer role and personal repository authority are jointly required. | approvalRequiresPersonalGrant |
| AV22 | Installation access alone does not establish personal governance authority. | interruptedEvidence |
| AV23 | Sponsor independence is enforced even for participants holding multiple roles. | approvalRequiresPersonalGrant |
| AV24 | Valid consent is bound to the correct immutable specification. | immutableReview |
| AV25 | Valid denial preserves approved historical governance evidence. | competingSubmissions |
| AV26 | Consent revocation produces the approved lifecycle result. | interruptedEvidence |
| AV27 | Historical consent cannot authorize a replacement proposal. | interruptedEvidence |
| AV28 | Material authority loss prevents unauthorized current eligibility. | interruptedEvidence |
| AV29 | Concurrent governance decisions preserve authoritative lifecycle consistency. | competingSubmissions |
| AV30 | Governance approval does not establish financial authorization. | proposalIsolation + SQL writes |
| AV31 | Authorized independent Maintainer receives the approved complete review projection. | immutableReview |
| AV32 | Sponsor receives the appropriate authorized projection. | immutableReview |
| AV33 | Unrelated participant is denied protected review access. | immutableReview |
| AV34 | Repository authority restrictions apply to review access. | governanceProviderLifecycle |
| AV35 | Review projection matches the exact immutable submitted specification. | immutableReview |
| AV36 | Review projection monetary terms match independently calculated expected values. | immutableReview |
| AV37 | Conditional governance requests preserve version consistency. | immutableReview |
| AV38 | Authority changes between review and decision submission are correctly enforced. | transferBlocksReview |
| AV39 | Protected projections exclude unnecessary sensitive information. | immutableReview |
| AV40 | Unrelated Decision schema consumers remain compatible. | OpenAPI diff and controller |
| AV41 | Different eligible sponsors can submit competing proposals for one issue. | competingSubmissions |
| AV42 | Same-sponsor outstanding proposal uniqueness remains correct under concurrency. | competingSubmissions |
| AV43 | Denied and blocked historical proposals follow approved replacement eligibility. | competingSubmissions |
| AV44 | Reward, currency, fee and rounding boundary results match approved rules. | quoteBoundariesAndRounding |
| AV45 | No proposal or consent operation creates financial activation. | proposalIsolation + SQL writes |
| AV46 | No unauthorized contribution, educational or reputation effects occur. | proposalIsolation + SQL writes |
| AV47 | Authorized repeated commands preserve idempotency and current authorization. | historicalDecisionDoesNotConferAccess |
| AV48 | Transaction rollback preserves governance, audit, receipt and outbox consistency. | governanceAtomicity |
| AV49 | Controlled application and database restart preserve authoritative evidence. | governanceAtomicity + verify-native snapshots |
| AV50 | Complete backend, frontend and F14 regression remains successful. | Regression W |
| D701 | Initial valid consent associates with the correct authority continuity period. | immutableReview |
| D702 | Routine successful repository synchronization preserves continuity. | equivalentEvidence |
| D703 | Routine synchronization preserves valid current governance eligibility. | equivalentEvidence |
| D704 | Repository rename preserves authoritative identity and valid continuity. | equivalentEvidence |
| D705 | Non-material metadata changes preserve continuity. | equivalentEvidence |
| D706 | Confirmed personal administration revocation invalidates current eligibility. | interruptedEvidence |
| D707 | Repository grant revocation invalidates current eligibility. | approvalRequiresPersonalGrant + interruptedEvidence |
| D708 | Repository transfer invalidates current eligibility. | interruptedEvidence |
| D709 | Repository quarantine invalidates current eligibility. | interruptedEvidence |
| D710 | Installation authorization loss invalidates current eligibility. | interruptedEvidence |
| D711 | Material repository eligibility loss invalidates current eligibility. | interruptedEvidence |
| D712 | Authority restoration establishes a new continuity period. | interruptedEvidence |
| D713 | Historical consent does not automatically regain eligibility following authority restoration. | interruptedEvidence |
| D714 | Historical grant identity and grant version evidence remain preserved. | interruptedEvidence |
| D715 | Historical consent remains associated with its original continuity period. | interruptedEvidence |
| D716 | Immutable submitted specification evidence remains unchanged. | interruptedEvidence |
| D717 | Current eligibility requires more than a matching continuity identifier. | equivalentEvidence |
| D718 | Temporary provider uncertainty follows the existing approved authority policy. | equivalentEvidence |
| D719 | Concurrent routine synchronization preserves consistent continuity. | decisionDuringRefresh |
| D720 | Concurrent authority changes and governance decisions preserve approved consistency. | decisionDuringRefresh |
| D721 | Transaction rollback preserves authoritative continuity state. | equivalentEvidence |
| D722 | Controlled application and PostgreSQL restart preserve continuity evidence. | verify-native snapshots |
| D723 | Existing B05 repository authorization behavior remains compatible. | governanceProviderLifecycle + Regression W |
| D724 | Existing V0015 data upgrades safely under the new migration. | V16 upgrade rehearsal |
| D725 | Replacement-proposal eligibility and outstanding uniqueness are reconciled. | interruptedEvidence |
| D726 | Material authority interruption does not introduce unsupported lifecycle transitions. | interruptedEvidence |
| D727 | No financial authorization or activation is created. | proposalIsolation + SQL writes |
| D728 | No additional public API operation is introduced. | OpenAPI diff and controller |
| D729 | No additional canonical business table is introduced. | V16 upgrade rehearsal |
| D730 | Complete existing backend, frontend and F14 regression remains successful. | Regression W |
| D7F01 | Fresh valid evidence permits current eligibility when all other conditions are satisfied. | equivalentEvidence |
| D7F02 | Evidence expiry makes current governance eligibility false. | equivalentEvidence |
| D7F03 | Stale evidence prevents new protected governance decisions. | equivalentEvidence |
| D7F04 | Stale evidence prevents protected review access where current authority is required. | equivalentEvidence |
| D7F05 | Evidence expiry alone preserves the existing continuity association. | equivalentEvidence |
| D7F06 | Successful equivalent evidence refresh restores eligibility where no material interruption has occurred. | equivalentEvidence |
| D7F07 | Temporary provider unavailability does not establish current authority. | equivalentEvidence |
| D7F08 | Inconclusive provider responses do not restore eligibility. | equivalentEvidence |
| D7F09 | Confirmed material authority loss permanently interrupts the previous continuity period. | interruptedEvidence |
| D7F10 | Authority restoration after confirmed interruption establishes a new continuity period. | interruptedEvidence |
| D7F11 | Historical consent remains ineligible after confirmed interruption and subsequent authority restoration. | interruptedEvidence |
| D7F12 | Existing repository transfer and quarantine restrictions remain authoritative. | transferBlocksReview |
| D7F13 | Evidence freshness behavior is correct at the existing 15-minute boundary. | equivalentEvidence |
| D7F14 | Concurrent evidence refresh and governance decisions preserve authoritative consistency. | decisionDuringRefresh |
| D7F15 | Controlled restart preserves continuity evidence without treating expired evidence as fresh. | verify-native snapshots |
| D7F16 | Explicit authorized revocation permits the approved replacement-proposal workflow. | interruptedEvidence |
| D7F17 | Replacement proposals require fresh independent consent. | interruptedEvidence |
| D7F18 | Historical consent and immutable specification evidence remain preserved. | interruptedEvidence |
| D7F19 | No unauthorized lifecycle transition or financial activation occurs. | interruptedEvidence |
| D7F20 | Complete existing backend, frontend and F14 regression remains successful. | Regression W |

## I. Database schema and migrations

27 of 53 canonical tables. V0015 introduces draft, proposal, specification and maintainer_consent. V0016 adds columns and functions only. V0001–15 preserved. Fresh 16 then 0. Separate test upgrade applied 3, 2, 3, 4, 1, 1, 1, 1, 0. Flyway validated existing history. governance-upgrade.sql applies V0016 to a populated V15 fixture inside a rolled-back rehearsal before the actual migration. Full legacy row comparisons exclude only new columns. Each grant starts a UUID period, each legacy consent retains null. No retroactive qualification.

## J. Privilege and persistence

Runtime cannot read or write aggregate tables directly. Database startup guards and verify.sql check owner, function access, schema and migration state. Security-definer entry points use a fixed search path. github_uncertain requires the identity capability and matching active installation version. Internal trigger functions have no public execution. Owner-only rehearsals and test helpers stay outside the production JAR.

## K. Draft lifecycle

Funder-owned partial drafts have seven steps, owner cap 20, conditional edits and confirmed discard. Submission accepts a full payload independently, with no draft reference. B08 must define consumption linkage.

## L. Immutable specification

Policy checks 15 keys, nonblank visible content, 10–150 code point title after edge checks, 2000 per text, 12 per list, Unicode encoding, difficulty and numeric bounds. Controller caps writes at 262144 bytes. Specification edition 1 and economic policy 1 remain frozen. Decision and replacement hashes verify preservation.

## M. Sponsor authorization

Active Funder required. B02 supplies identity, session and granted role. Organization, staff and learning status confer no funding or approval rights. Replays resolve the current principal.

## N. Repository and issue

Stable UUIDs and provider IDs survive rename. Open issue must belong to the same verified public repository. B04 restrictions and B05 installation, seat, Company role and personal grant checks remain authoritative. Closed issues deny access. Sponsor-supplied stack fields are declarations.

## O. Independent governance

A different participant must be using Maintainer with personal admin evidence. Installation possession alone fails. The decision locks the grant and exact proposal, rechecks edition and tag, and stores the current grant version, observation time, installation and period. No delegation or operator override.

## P. Evidence and lifecycle

| Evidence | Source, lifecycle and retention | Validity and consumer |
| --- | --- | --- |
| Draft | Owner draft, editable then discarded | Funder only, never approval |
| Submission | Frozen proposal and specification FK | Sponsor and eligible reviewer, exact edition |
| Sponsor | B02 account stored on proposal | Active Funder, revalidate B08 |
| Historical authority | Consent reviewer and grant snapshot | Append-only, no independent permission |
| Live authority | B04 and B05 grant, installation and role | Fresh personal proof for protected governance |
| Historical decision | Append-only consent rows | Preserve denial, grant and revocation |
| Current decision | Pending by absence, latest decision with revocation precedence | Submitted to approved or denied, approved to blocked only |
| Eligibility | Recomputed in governance | Requires current checks in R, never a financial credential |
| Funding authorization | Future B08 intent | Separate payer authorization required |
| Payment confirmation | Future provider evidence | Independent confirmation required |
| Activation | Future paid bounty | Revalidate atomically in B08 |
| Contribution acceptance | Future revision and reviewer evidence | Independent contribution review |
| Settlement | Future financial records and obligations | Independent authorization, no B07 writer |

## Q. ConsentReview and API compatibility

34 of 73 mapped, 31 success paths, two restricted B02 and one partial B03. Seven B07 routes under /api/v1 cover GET and POST me/drafts, POST discard, POST proposals, GET me/proposals and GET and POST proposal consent. Only consent GET changes its response. Strict clients must adopt ConsentReview. Decision fields remain top-level with exact ProposalView, repositoryId, USD, feeMinor, totalMinor and currentGrant. No raw binding or private findings. ETag binds actor, response, grant identity, sync version and period. Stale requests fail 412 even when a refreshed approval remains valid. POST still returns Decision. Three health operations remain separate.

## R. Version and current eligibility

V15 coupled a grant counter to eligibility. V16 requires approved state, latest Granted for the exact specification, eligible sponsor, different current Maintainer, matching grant, installation and period and live source predicates. Provider failure blocks current reliance through an uncertainty hold. checked_at must be strictly newer than now minus 15 minutes. Expiry preserves period. Equivalent fresh admin proof can lift the hold. Confirmed loss revokes the grant and rotates the period transactionally. Reacquisition starts another period. ConcurrentDecision races a paused worker with a decision and both equivalent and loss snapshots. Older writes fail the installation fence. Rollback retains the old period.

## S. Competing proposals

sponsor_outstanding covers submitted and approved even if currentGrant is false. Another sponsor may submit. The original eligible reviewer can explicitly revoke after reacquisition. Blocked or denied frees the slot. Replacement uses a new specification and independent consent. Without that reviewer an approved slot may remain unavailable indefinitely.

## T. Monetary integrity

USD integer cents. Policy.quote uses integer division of (reward + 5) by 10. Independent decimal HALF_UP expectations below. Tests reject non-integral representations, overflow, range errors and supplied currency, fee or total.

| Reward | Additional fee | Total |
| ---: | ---: | ---: |
| 2500 | 250 | 2750 |
| 2504 | 250 | 2754 |
| 2505 | 251 | 2756 |
| 2506 | 251 | 2757 |
| 9999 | 1000 | 10999 |
| 500000 | 50000 | 550000 |

No ledger, escrow, payment, activation, claim, contribution, education or reputation side effect.

## U. Transactions and recovery

B01 actor, target, operation and key scope the receipt. Canonical input and conditional tag enter its digest. Changed intent conflicts, authorized replay reprojects. USER audit and versioned proposal, consent and audit events commit with state. Fault injection at receipt and event stages leaves no partial writes. Application restart replays persisted commands and denies stale review. Disposable PostgreSQL restart compares governance and mirror hashes including periods, stale evidence exclusion, receipts, audit and outbox.

## V. Findings and limitations

- High, D7. V15 version equality could strand legitimate approvals on every refresh. V16 separates periods and synchronization versions. EquivalentEvidence and interruptedEvidence cover recovery and non-revival. Closed locally.
- High, D7.1. A failed read could leave recent evidence usable. Mirror now fences an uncertainty hold and protected lists and commands exclude it. Outage, refresh and expiry fixtures cover the correction. Closed locally.
- Medium, test isolation. First audit run passed 117/118 native tests. Repository 9007199254741118 in the concurrent fixture retained the shared rename label and triggered durableDeliveryAndReconciliation. Changed that race to equivalent refresh, retained dedicated rename tests and the original B05 assertion.
- Informational. Earlier proposalIsolation attempted duplicate Learner setup. The test now switches the existing role through B02. Historical intermittent B03 operator login 401 remains unexplained and tracked for B17. No retry or control relaxation.
- D7.1 cannot observe changes between provider reads. A period is neither cryptographic proof nor real-time monitoring. Reliable delivery and reconciliation remain essential. Permanent reviewer loss can strand approvals. Owner revision scans, offsets, locks and maximum payloads need load testing.
- Organization sponsorship, broader delegation, revisions, cancellation, withdrawal, B11 inbox, B09 Requested conversion, activation exclusivity, verified technology metadata, production curriculum and complete attempt history remain outside delivery. No live GitHub, production authentication, hosted CI proof, persistent infrastructure, performance or independent security qualification, automated retention or frontend adapter cutover.

## W. Automated verification

Clean Maven package 28.118 s, dependency convergence passed. Final native verification Maven phase 80 s within approximately 134.61 s launcher time. 41 unit/component + 13 architecture + 118 native (23 AuditIT, 8 NativeIT, 68 IdentityIT, 19 OperatorIT) = 172 backend. Original 169 plus three D7 methods. Web command 15.24 s including 13.54 s Node suite. 603 passed including ten F14 groups A–J. Total 775, zero failures, errors or skips in final runs. No browser or hosted run claimed. Architecture verifier checked 14 modules, 18 gates and 73 operations. Draft verification checked 53 proposed tables, 11 invalid cases and 24 diagrams. Both OpenAPI documents passed Redocly minimal.

## X. Resources and intended file inventory

Initial free RAM/disk 513830912 / 25082552320 bytes. Post-validation 685912064 / 17422524416 bytes. Host samples only. One heavy job at a time, controlled two-way races. Two JVM processors, 384 MiB Maven and fork heaps, 256 MiB migration. Pools 2 test and 3 local. Isolated PostgreSQL with 32 MiB shared buffers and 20 connections.

Two audit clusters retained, stopped with no PID or bootstrap file. Audit 9d3ff072 on 50861 used 83496385 bytes. Final a4464eb7 on 63639 used 83500562 bytes. Three older paths listed in implementation X were absent at reinspection. Their historical sizes are not current measurements. All five ports including 55513, 63559 and 51782 idle. No disposable process identified. No persistent database accessed or retained directory removed by this audit.

31 files, 20 modified and 11 added. No dependency or frontend modifications. Generated artifacts, logs, credentials and database files excluded.

- .github/workflows/backend.yml
- CHANGELOG.md
- DEVELOPMENT_STATUS.md
- README.md
- architecture/verify.mjs
- backend/README.md
- backend/database/verify.sql
- backend/src/main/java/com/mergebase/bounties/api/GovernanceController.java
- backend/src/main/java/com/mergebase/bounties/application/Governance.java
- backend/src/main/java/com/mergebase/bounties/domain/Policy.java
- backend/src/main/java/com/mergebase/bounties/infrastructure/PostgresGovernance.java
- backend/src/main/java/com/mergebase/foundation/Database.java
- backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
- backend/src/main/java/com/mergebase/foundation/Problems.java
- backend/src/main/java/com/mergebase/repositories/infrastructure/Mirror.java
- backend/src/main/resources/db/migration/V0015__proposal_governance.sql
- backend/src/main/resources/db/migration/V0016__authority_continuity.sql
- backend/src/test/java/com/mergebase/bounties/domain/PolicyTest.java
- backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
- backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
- backend/src/test/java/com/mergebase/repositories/infrastructure/AppFixture.java
- backend/src/test/resources/fixture.sql
- backend/src/test/resources/governance-upgrade.sql
- contracts/openapi/mergebase.json
- docs/API_ENDPOINT_CATALOG.md
- docs/ARCHITECTURE_DECISIONS.md
- docs/B07_FINAL_AUDIT.md
- docs/B07_IMPLEMENTATION_REPORT.md
- docs/BOUNTY_GOVERNANCE_ARCHITECTURE.md
- docs/GITHUB_INTEGRATION_ARCHITECTURE.md
- scripts/verify-native.ps1

## Y. B08 prerequisites

| Required evidence | Independent transaction check before funding and again before activation |
| --- | --- |
| B02 account and sponsor_id | Authenticate payer independently and require current Funder eligibility |
| Proposal and specification | Lock approved aggregate and match immutable ID, edition and policy |
| Repository and issue | Lock stable IDs, verify open issue, current installation, eligible source and no quarantine |
| Consent and Maintainer | Match latest grant decision, independent active reviewer role, personal admin, fresh grant, installation and uninterrupted observed period |
| Current eligibility | Reject staleness, uncertainty or interruption. Never rely on historical or current version alone, cached GET, matching UUID or prior provider proof |
| Economics | Recompute USD reward, fee and total from frozen cents. Match duration, exclusive one, limited two to five or open zero slots |
| Draft | Preserve until an authorized consumption linkage is defined |
| Competition | Serialize issue and enforce one active or paused paid bounty atomically across sponsors |
| Payment and obligations | Independently verify confirmed funding and handle uncertain outcomes, revocation and existing obligations |
| Command and handoff | Recheck after external I/O, fence stale responses, write idempotent state, actor audit and domain outbox together |

Design inputs only. No authorization to start B08.

## Z. Local acceptance

PASSED WITH DOCUMENTED LIMITATIONS

Local engineering scope only. Commit subject is `feat: establish authoritative bounty proposal governance infrastructure (B07)`. The final delivery response records the resulting commit ID, tree comparison, diff totals and post-commit repository state. Git integration requires separate authorization.
