# B09 independent engineering audit

## A. Executive summary

The local marketplace integrates authorized discovery, requests and private collections across existing backend records. Five new audit methods supplement the original seven marketplace integration tests. Final counts and resource observations appear in V–X. The simulated frontend and financial boundaries remain in place.

## B. Repository and ancestry

feature/b09-marketplace-discovery started at 9d6404400dc18a1fa31d6686636a21fabf589f82, equal to its tracked upstream, develop, origin/develop and origin/main as recorded locally. Preserved stale local main a794a1dad277a00d46a20993d374904cb012b155. Verified all 27 [full milestone hashes](B09_IMPLEMENTATION_REPORT.md#b-repository-integrity) with merge-base, including B08 9fd0db39f8c20f14118b7691964d708ffb423d04. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. The opening index was empty with exactly 20 modifications and six additions.

## C. Canonical reconciliation

Compared the database draft, OpenAPI and policy documents with the controller mappings, V0019 and application guards. The marketplace owns issue_request and library_item. Library version and preference are the only account additions. V0019 is the new, previously uncommitted migration. No finalized history was edited. The five existing operations use the public and member policies. The [implementation matrix](B09_IMPLEMENTATION_REPORT.md#c-canonical-reconciliation) records method, route, schema and authorization. D7 expands the envelope type enumeration only. No new policy, gateway, provider or search dependency.

## D. Decisions

The [approved reference](MARKETPLACE_DISCOVERY_ARCHITECTURE.md) records D1 exclusive classification, D2 interest, D3 evidence and every amended field, D4 availability, D5 normalized search, D6 collection ownership, D7 transactional evidence and D8 historical closure. Rechecked the same boundaries through J–S. Approval covers neither actual payments nor participation.

### Reading the registers

Each row pairs the supplied criterion with its observed local outcome, implementation and evidence group. Short test names beginning with capitals refer to IdentityIT methods with the marketplace prefix, for example Library means marketplaceLibrary. Lowercase names are literal methods. Git, contract and SQL review are static checks. HTTP tests share controlled PostgreSQL and provider fixtures. Each evidence group supports several assertions. The coverage qualifications in U apply throughout. Future work is assessed only for boundary preservation.

## E. MA01–MA90 audit

| ID | Expected criterion | Decision | Observed | Implementation | Verification | Limit | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MA01 | Repository checkpoint integrity. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA02 | Previous milestone ancestry. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA03 | Recovery checkpoint preservation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA04 | Intended changed-file reconciliation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA05 | Canonical architecture consistency. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA06 | Approved architecture decision reconciliation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA07 | Domain ownership preservation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA08 | Unauthorized scope expansion inspection. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA09 | Dependency inventory. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA10 | Historical migration integrity. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MA11 | Stable Funded opportunity identity. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA12 | Stable Discover opportunity identity. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA13 | Stable Requested opportunity identity. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA14 | Stable Practice opportunity identity. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA15 | Current category precedence. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA16 | Duplicate opportunity prevention. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA17 | Historical opportunity identity preservation. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA18 | Repository rename consistency. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA19 | Category fallback restrictions. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA20 | Cross-category consistency. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MA21 | Public repository eligibility. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA22 | Private repository confidentiality. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA23 | Restricted repository confidentiality. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA24 | Installation authorization awareness. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA25 | Repository transfer quarantine. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA26 | Current issue eligibility. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MA27 | Repository trust evidence. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| MA28 | Metadata provenance. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| MA29 | Unknown metadata semantics. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| MA30 | Maintainer reliability isolation. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| MA31 | Authoritative bounty projection. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA32 | Confirmed funding distinction. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA33 | Active bounty eligibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA34 | Paused bounty visibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA35 | Closed bounty historical visibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA36 | Operational hold awareness. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MA37 | Financial quarantine enforcement. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| MA38 | Confidential financial evidence isolation. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| MA39 | Financial lifecycle preservation. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| MA40 | Existing accounting preservation. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| MA41 | Request creation authorization. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA42 | Authoritative issue eligibility. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA43 | Participant-and-issue uniqueness. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA44 | Concurrent request integrity. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA45 | Public interest aggregation. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA46 | Requester privacy. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA47 | Request rationale confidentiality. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MA48 | Governance conversion boundaries. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| MA49 | Historical request preservation. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| MA50 | Closed-bounty request suppression. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| MA51 | Published content eligibility. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA52 | Published edition identity. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA53 | Retired content exclusion. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA54 | Repository-linked visibility. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA55 | Educational confidentiality. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA56 | Financial and reputation isolation. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MA57 | Search normalization. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA58 | All-term matching semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA59 | Relevance ordering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA60 | Canonical sorting options. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA61 | Stable ordering tie-breakers. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA62 | Filter grammar validation. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA63 | Combined filter semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA64 | Monetary filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA65 | Unknown metadata filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA66 | Numbered pagination. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA67 | Authorized totals and facets. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA68 | Query execution bounds. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MA69 | Account-scoped library ownership. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA70 | Saved opportunity persistence. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA71 | Recently viewed persistence. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA72 | View preference persistence. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA73 | Collection size limits. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA74 | Conditional update enforcement. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA75 | Concurrent aggregate consistency. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA76 | Inaccessible opportunity removal. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA77 | Historical key preservation. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA78 | Private browsing history protection. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MA79 | Transaction atomicity. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| MA80 | Semantic idempotency. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| MA81 | Audit attribution. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| MA82 | Transactional outbox consistency. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| MA83 | Migration qualification. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA84 | Restart durability. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA85 | Runtime database privileges. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA86 | Complete backend regression. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA87 | Complete frontend regression. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA88 | Marketplace performance qualification. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MA89 | Documentation and future milestone handoff. | D1–D8 | Boundary documented | Y | Contract and handoff inspection | Future work excluded | Pass |
| MA90 | Final repository and acceptance integrity. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |

## F. MD01–MD60 implementation

| ID | Expected criterion | Decision | Observed | Implementation | Verification | Limit | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MD01 | Repository integrity verification. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD02 | Canonical marketplace reconciliation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD03 | Opportunity identity architecture. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD04 | Marketplace domain boundaries. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD05 | Authoritative projection architecture. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD06 | Canonical persistence reconciliation. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD07 | Category eligibility policies. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD08 | Cross-domain evidence ownership. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| MD09 | Authoritative bounty projection. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD10 | Confirmed funding distinction. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD11 | Active bounty eligibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD12 | Paused bounty visibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD13 | Closed bounty visibility. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD14 | Reward and fee projection. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD15 | Financial operational hold awareness. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| MD16 | Financial quarantine awareness. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| MD17 | Synchronized repository integration. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD18 | Immutable GitHub issue identity. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD19 | Current issue eligibility. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD20 | Repository visibility enforcement. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD21 | Installation authorization awareness. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD22 | Repository transfer quarantine awareness. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD23 | Existing paid bounty coordination. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD24 | Repository trust projection. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| MD25 | Canonical request model reconciliation. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD26 | Request ownership. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD27 | Request creation eligibility. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD28 | Request duplication policy. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD29 | Request lifecycle. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD30 | Request visibility. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD31 | Request conversion eligibility. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| MD32 | Request-to-governance integration. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| MD33 | Published educational content integration. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD34 | Published edition identity. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD35 | Practice challenge eligibility. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD36 | Repository-linked practice visibility. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD37 | Retired content exclusion. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD38 | Educational and financial isolation. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| MD39 | Canonical search contract. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD40 | Search input validation. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD41 | Category filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD42 | Technology and language filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD43 | Reward filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD44 | Repository trust filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD45 | Applicable difficulty and status filtering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD46 | Deterministic sorting. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD47 | Stable pagination. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD48 | Query resource bounds. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| MD49 | Public opportunity projection. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MD50 | Opportunity detail projection. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| MD51 | Participant-specific authorization. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MD52 | Confidential financial evidence isolation. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD53 | Private repository information isolation. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| MD54 | Request ownership and privacy. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| MD55 | Conditional response semantics. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| MD56 | Transaction and idempotency integration. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| MD57 | Native PostgreSQL verification. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MD58 | Complete regression verification. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| MD59 | Architecture documentation and B10 handoff. | D1–D8 | Boundary documented | Y | Contract and handoff inspection | Future work excluded | Pass |
| MD60 | Final implementation qualification. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |

## G. S01–S90 scenarios

| ID | Expected criterion | Decision | Observed | Implementation | Verification | Limit | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | Canonical marketplace operations are mapped. | D1–D8 | Inventory matches | B–D, X | Git and canonical checks | Local refs | Pass |
| S02 | All four approved categories are represented. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S03 | Stable opportunity identities are preserved. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S04 | Mutable repository names do not create duplicate identities. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S05 | Marketplace projections do not independently authorize protected commands. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S06 | Category membership follows approved rules. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S07 | Category overlap follows approved precedence. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S08 | Historical records remain distinguishable from current opportunities. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S09 | Marketplace reads do not create financial effects. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| S10 | Unsupported category values follow canonical rejection behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S11 | Eligible activated bounty appears in the approved Funded projection. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S12 | Approved proposal without funding is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S13 | Pending funding is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S14 | Unknown funding is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S15 | Failed funding is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S16 | Confirmed funding without activation is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S17 | Confirmed funding under operational hold is not an active paid bounty. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S18 | Paused bounty follows approved visibility behavior. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S19 | Closed bounty follows approved visibility behavior. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S20 | Public reward matches authoritative bounty evidence. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S21 | Financial projection does not fabricate actual custody. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S22 | Duplicate funding records do not create duplicate active opportunities. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| S23 | Eligible synchronized public issue appears in Discover. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S24 | Closed issue follows approved eligibility rules. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S25 | Private repository is excluded from unauthorized projections. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S26 | Restricted repository follows approved visibility rules. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S27 | Installation authorization loss follows approved eligibility rules. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S28 | Repository transfer quarantine prevents unauthorized discovery. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S29 | Repository rename preserves stable opportunity identity. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S30 | Existing paid bounty follows approved category coordination. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| S31 | Repository trust follows authoritative evidence. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| S32 | Discover opportunity is not misrepresented as funded. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| S33 | Eligible participant creates an approved request. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S34 | Unauthorized request creation is denied. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S35 | Ineligible repository or issue cannot establish a new request. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S36 | Request ownership is authoritative. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S37 | Duplicate requests follow approved policy. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S38 | Concurrent requests preserve approved uniqueness. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S39 | Request visibility follows approved lifecycle. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S40 | Unauthorized request modification is denied. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| S41 | Request conversion preserves authoritative issue identity. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| S42 | Request conversion does not automatically approve a proposal. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| S43 | Request conversion does not establish funding authorization. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| S44 | Repeated request commands preserve idempotency. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| S45 | Historical request evidence remains consistent after conversion. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| S46 | Published practice opportunity appears in the approved projection. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S47 | Unpublished content is excluded. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S48 | Retired content is excluded from new participation. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S49 | Published edition identity is preserved. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S50 | Standalone fictional practice opportunity remains supported. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S51 | Restricted repository-linked practice follows B06 visibility rules. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S52 | Private educational progress is not exposed. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S53 | Assessment answer keys are not exposed. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S54 | Practice opportunity does not create a financial obligation. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S55 | Practice opportunity does not create professional reputation effects. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| S56 | Approved title search returns applicable opportunities. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S57 | Repository search follows canonical semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S58 | Category filtering returns only applicable records. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S59 | Technology filtering follows approved metadata semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S60 | Language filtering follows approved metadata semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S61 | Reward filtering uses authoritative minor-unit values. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S62 | Repository trust filtering follows approved classifications. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S63 | Difficulty filtering follows approved definitions. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S64 | Bounty mode filtering follows approved definitions. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S65 | Combined filters preserve visibility restrictions. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S66 | Empty search follows canonical behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S67 | No matching results produce the approved empty projection. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S68 | Invalid filter values follow canonical rejection behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S69 | Search input and query execution remain bounded. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S70 | Default ordering follows approved architecture. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S71 | Explicit sorting follows canonical options. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S72 | Equal sort values use deterministic tie-breaking. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S73 | Pagination preserves approved continuation semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S74 | Page-size bounds are enforced. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S75 | Invalid continuation follows canonical rejection behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S76 | Filter and sort changes follow approved pagination behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S77 | Restricted records cannot leak through pagination metadata. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S78 | Changing records follow documented pagination consistency semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| S79 | Financial quarantine prevents unrestricted funding eligibility projection. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S80 | Quarantine applies across affected competing proposals. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S81 | Existing activated bounty identity remains preserved. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S82 | Existing bounty lifecycle is not automatically modified. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S83 | Unrelated issues remain unaffected. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S84 | Confidential discrepancy evidence remains private. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S85 | Marketplace operations cannot release financial quarantine. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| S86 | Approved marketplace commands preserve transaction atomicity. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| S87 | Audit and outbox records correspond to committed effects. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| S88 | Controlled restart preserves applicable marketplace evidence. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| S89 | Complete previous backend regression passes. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |
| S90 | Complete frontend regression and all F14 scenarios pass. | D1–D8 | Local qualification recorded | R–Y | Wrapper, native launcher, Node and contract checks | No hosted run | Pass |

## H. D901–D990 architecture

| ID | Expected criterion | Decision | Observed | Implementation | Verification | Limit | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D901 | Funded opportunity keys remain stable. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D902 | Discover opportunity keys remain stable. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D903 | Requested opportunity keys remain stable. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D904 | Practice opportunity keys remain stable. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D905 | Current issue-based category precedence is enforced. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D906 | Historical keys do not silently redirect. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D907 | Repository renames preserve opportunity identities. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| D908 | Paused paid bounties cannot create unrestricted fallback listings. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D909 | Financial quarantine cannot create unrestricted fallback listings. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D910 | Practice classification remains independent. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| D911 | Eligible participants can create requests. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D912 | Participant-and-issue uniqueness is enforced. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D913 | Concurrent duplicate requests cannot inflate interest. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D914 | Multiple participants aggregate into one Requested listing. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D915 | Individual requester identities remain private. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D916 | Individual request rationale remains private. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D917 | Proposal conversion preserves authoritative issue identity. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D918 | Conversion cannot bypass governance. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D919 | Historical requests survive activation. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D920 | Unsupported voting, cancellation and expiration behavior is absent. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| D921 | Verified trust requires sufficient authoritative evidence. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D922 | Installation alone cannot establish verified trust. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D923 | Unavailable metadata remains unknown or omitted. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D924 | Declared metadata is not misrepresented as verified. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D925 | Unestablished maintainer reliability remains Unrated. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D926 | Restricted repository metadata remains inaccessible. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D927 | Trust changes follow authoritative evidence. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D928 | Private maintainer identities remain protected. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D929 | Projection schema amendments are documented and validated. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D930 | No unauthorized reputation scoring is introduced. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| D931 | Confirmed funding without activation is not Funded. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D932 | Confirmed funding under operational hold is not Funded. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D933 | Eligible activated bounties qualify for normal discovery. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D934 | Paused bounties follow historical visibility rules. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D935 | Closed bounties follow historical visibility rules. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D936 | Financially quarantined opportunities remain restricted. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D937 | Unavailable competition capacity remains Unknown. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| D938 | Confidential financial evidence remains private. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D939 | Existing bounty lifecycle remains unchanged. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D940 | Marketplace operations cannot release financial quarantine. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D941 | Search normalization follows approved semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D942 | All-term matching is enforced. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D943 | Relevance ordering is deterministic. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D944 | Equal-ranked records use stable opportunity-key ordering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D945 | Filter grammar is bounded and validated. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D946 | OR and AND filter semantics are correct. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D947 | Monetary filters use authoritative minor units. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D948 | Missing metadata follows documented filtering and sorting behavior. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D949 | Unauthorized records do not affect exposed totals or facets. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D950 | Pagination drift and execution bounds are documented and verified. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| D951 | Empty-library preference persistence works. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D952 | Saved opportunity limits are enforced. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D953 | Recent-history limits and ordering are enforced. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D954 | Cross-account library access is denied. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D955 | Stale conditional updates are rejected. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D956 | Concurrent updates preserve aggregate consistency. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D957 | Restricted saved opportunities do not disclose private metadata. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D958 | Inaccessible saved records can be removed safely. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D959 | Public browsing does not implicitly create history. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D960 | Library state and preferences survive controlled restart. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| D961 | Both approved marketplace events are registered. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D962 | Request creation produces appropriate transactional evidence. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D963 | Library changes produce appropriate transactional evidence. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D964 | Idempotent replay cannot duplicate event effects. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D965 | Transaction rollback preserves atomicity. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D966 | Private rationale is excluded from event payloads. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D967 | Private library contents and history are excluded from event payloads. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D968 | No unauthorized external publishing exists. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D969 | Audit and outbox evidence survives controlled restart. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| D970 | B15 handoff preserves event authorization and confidentiality boundaries. | D1–D8 | Boundary documented | Y | Contract and handoff inspection | Future work excluded | Pass |
| D971 | Closed bounty identity remains preserved. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D972 | Closed bounty accounting history remains unchanged. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D973 | Closed bounty remains excluded from normal active discovery. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D974 | Historical detail access follows current visibility restrictions. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D975 | Historical opportunity keys do not redirect to another opportunity kind. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D976 | An open GitHub issue with a closed bounty does not automatically return to Discover. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D977 | Historical requests do not automatically restore Requested classification. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D978 | Repository renaming does not bypass historical closure restrictions. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D979 | Routine repository synchronization does not bypass closure restrictions. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D980 | Reopening the underlying GitHub issue does not automatically reopen marketplace eligibility. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D981 | New marketplace requests against previously closed bounty issues are rejected. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D982 | Rejected requests do not inflate public interest. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D983 | Rejected requests do not produce successful request creation events. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D984 | Applicable concurrent request and lifecycle observations preserve authoritative eligibility. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D985 | Historical idempotent command replay does not create new requests or reactivate marketplace classification. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| D986 | Financial quarantine remains independently enforceable. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| D987 | Existing B07 governance contracts remain unchanged. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D988 | Existing B08 funding and activation contracts remain unchanged. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D989 | A subsequently established authoritative active bounty follows normal Funded eligibility without reviving historical identities. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| D990 | Independently eligible Practice opportunities remain unaffected by historical paid bounty closure. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |

## I. AV01–AV60 independent checks

| ID | Expected criterion | Decision | Observed | Implementation | Verification | Limit | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AV01 | Current Funded precedence suppresses duplicate issue listings. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV02 | Requested aggregation suppresses duplicate Discover listings. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV03 | Historical keys remain independently identifiable. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV04 | Historical keys do not redirect across opportunity kinds. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV05 | Listing and detail eligibility remain consistent. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV06 | Search and direct listing eligibility remain consistent. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV07 | Library projection respects current visibility. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV08 | Repository renaming preserves stable identities. | D1 | Kind and key preserved | market_catalog | ClosureAndSuccessor, RequestCoordination | Current access required | Pass |
| AV09 | Independent Practice classification remains intact. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| AV10 | Marketplace reads do not create protected domain effects. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| AV11 | Private repository records remain absent from unauthorized projections. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| AV12 | Restricted records remain absent from unauthorized totals. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| AV13 | Restricted records remain absent from unauthorized facets. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| AV14 | Installation revocation affects applicable visibility. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| AV15 | Repository transfer quarantine affects applicable visibility. | D1/3 | Restricted source absent | github_public, accessible | auditEventReplayAndPrivacy, repositoryPractice, auditHiddenCollection | Last sync | Pass |
| AV16 | Repository installation does not establish verified trust. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| AV17 | Unavailable metadata remains unknown. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| AV18 | Declared metadata retains its provenance. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| AV19 | Maintainer reliability remains Unrated without evidence. | D3 | No invented evidence | Opportunity and accessible | Schema review, RequestCoordination | Unknown trust | Pass |
| AV20 | Private educational and participant information remains protected. | D1/3 | Only current published content | education_visible | Browse, retirement, repositoryPractice, auditHeldAndIndependentPractice | No private fields | Pass |
| AV21 | Confirmed unactivated funding is not Funded. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| AV22 | Operational holds prevent unrestricted financial availability. | D4 | Activation and deadline gate applied | paid CTE | auditHeldAndIndependentPractice, ClosureAndSuccessor | Simulated funds | Pass |
| AV23 | Financial quarantine prevents unrestricted discovery. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| AV24 | Financial quarantine prevents new marketplace requests. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| AV25 | Financial quarantine does not modify existing accounting. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| AV26 | Paused bounties cannot create unrestricted fallback listings. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| AV27 | Closed bounties cannot automatically return to Discover. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| AV28 | Historical requests cannot automatically restore Requested classification. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| AV29 | Subsequent independently authorized active bounties follow normal eligibility. | D8 | No paid-history fallback | market_open, market_request | ClosureAndSuccessor, RequestDuringActivation | Fixture closure | Pass |
| AV30 | Confidential financial evidence remains absent from marketplace responses. | D4/8 | Restricted without ledger changes | market_open, paid | Quarantine, ClosureAndSuccessor | Controlled lifecycle | Pass |
| AV31 | Unauthorized participants cannot create requests. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV32 | Ineligible issues cannot receive new requests. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV33 | Repeated identical commands do not inflate interest. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV34 | Different command keys cannot bypass request uniqueness. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV35 | Concurrent duplicate requests preserve uniqueness. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV36 | Independent eligible participants aggregate correctly. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV37 | Requester identities remain private. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV38 | Individual rationale remains private. | D2 | One eligible record per actor | market_request | RequestCoordination, auditRequesterEligibility | No voting | Pass |
| AV39 | Request conversion cannot bypass B07 governance. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| AV40 | Rejected requests produce no successful creation event. | D2/8 | Separate governance retained | B07 submission, market_open | ClosureAndSuccessor, RequestDuringActivation | No automatic conversion | Pass |
| AV41 | Account-scoped ownership is enforced. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV42 | Saved opportunity limits remain authoritative. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV43 | Recent-history limits remain authoritative. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV44 | Duplicate entries cannot bypass collection limits. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV45 | Stale conditional updates are rejected. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV46 | Concurrent updates cannot silently overwrite committed state. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV47 | Preference-only updates preserve unrelated library state. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV48 | Inaccessible items can be removed without metadata disclosure. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV49 | Public browsing does not implicitly mutate history. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV50 | Private library evidence survives controlled restart. | D6 | Current owner and ETag enforced | market_save, market_library | Library, auditHiddenCollection, BoundedPages | Owner keys only | Pass |
| AV51 | Search normalization follows approved semantics. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV52 | Combined filter semantics remain correct. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV53 | Missing monetary metadata is not treated as zero. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV54 | Equal-ranked results retain deterministic ordering. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV55 | Page and page-size bounds remain enforced. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV56 | Unauthorized records cannot affect exposed pagination metadata. | D5 | Filter and order gates applied | MarketplaceController, market_read | Browse, BoundedPages, auditSearchAndPrivacy | No snapshot across pages | Pass |
| AV57 | Marketplace command rollback preserves atomicity. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| AV58 | Idempotent replay does not duplicate audit or outbox effects. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| AV59 | Private rationale and library collections remain absent from events. | D7 | Atomic effects and replay checked | Commands, V0019 verifier | auditEventReplayAndPrivacy, Library, RequestCoordination | Internal outbox | Pass |
| AV60 | All approved B10–B17 handoff boundaries remain documented and preserved. | D1–D8 | Boundary documented | Y | Contract and handoff inspection | Future work excluded | Pass |

## J. Identity and precedence

Immutable UUID prefixes distinguish the four kinds. Source names and titles are mutable display data. The paid query uses exact activated bounty evidence. The unpaid gate rejects every paid history, unresolved funding and conflict. Eligible request interest replaces Discover. Public list, owner collections, search and facets share listed rows. Keyed detail may return a restricted paid record and never substitutes another key. The Practice branch is independent.

## K. Repository authority and trust

The public mirror requires an active installation, eligible organization, active owner and current company role, fresh independent administrator evidence, verified synchronized repository and no opt-out. Uncertainty suppresses linked data. Private synchronization, transfer and installation suspension are controlled test cases. Removed sources cannot contribute fields, counts, facets, actionable saved results or new requests. Current visibility means the last observed B05 state subject to freshness checks. Changes between observations are unknowable. Marketplace trust remains unknown, repository authorization alone cannot confer verified status. Unrated conveys missing history. B07 technology tags, language and difficulty are declarations. B06 difficulty is authored. No inferred public maintainer.

## L. Funded and financial integrity

A submitted or approved proposal, Pending, Unknown, Failed and confirmed-but-unallocated operation cannot produce a paid row. The controlled activation rollback retained one gross journal and an allocation hold. Replay after the fault permitted activation under B08 rules. The public amount is the reward, excluding deferred fees, ledger entries and provider evidence. Capacity expresses terms only. Unknown carries no B10 authorization. Expired deadlines and restricted states cannot be mistaken for live availability.

## M. Requests

The current member and source are rechecked. Locked issue coordination serializes a request with activation. The issue/requester constraint prevents duplicates across keys. Interest counts active owners with a live role. auditRequesterEligibility removes public interest while preserving the request and event, then verifies rejection of the revoked credential. The commands can return only the scoped receipt. B07 submission follows separately and supplies no payment authority.

## N. Practice

Published editions use immutable content IDs. A controlled linked exercise remained visible across paid closure and became inaccessible after repository opt-out. repositoryPractice also verifies transfer removal at the marketplace endpoint. B06 retirement tests exercise edition replacement. The projection only includes public education fields and has no progress, assessment or reputation write.

## O. History and quarantine

D8 suppression holds after rename, simulated issue closure and reopening, and equivalent synchronization. Neither historical requests nor lack of a live competitor restores discovery. An independent B07/B08 successor still qualifies. The historical funded key remains distinct. Disputed receipts independently prevent fallback and new requests. Quarantine survives closure without changing accounting, granting release or creating an automatic resolution. Paused and closed states use owner-only fixtures in the disposable test database.

## P. Query behavior

The [query contract](MARKETPLACE_DISCOVERY_ARCHITECTURE.md#d5--query-contract) defines normalization, OR within each dimension, AND across dimensions, inclusive cents and missing values. Literal matching checks every term. The controller enforces the query, page and limit bounds. All eight sort paths use a final C-collated key. Inspecting the SQL confirms title-term ranking, missing reward and deadline placement, chronological ordering and declared difficulty order. The expanded tests check repository terms, skill tags, combined filters, unknown trust, maximum zero against absent rewards, empty pages, distinct identities across three pages and hidden totals. Each statement computes counts on the authorized set. Inserts, removals or changed access can shift later offsets. Restart pagination after a refresh.

## Q. Library privacy

The private Library contract represents a complete set of opaque owner keys, including inaccessible keys, plus an ordered recent array and view. The separate saved/recent browse projections suppress inaccessible content. B16 must read the private aggregate and echo all unchanged keys during replacement, never derive replacement from a filtered page. Omission from the full collection is intentional removal under this contract. An ETag detects stale revisions. It cannot infer a client's intent if the client submits an incomplete replacement. auditHiddenCollection checks preference changes, visible additions, retention of inaccessible keys and explicit deletion. New inaccessible references are rejected. A preference-only update preserves prior last_seen and row version. Public browsing never updates server history.

## R. Migration qualification

The disposable native launcher installs all 19 migrations and repeats with zero. The staged sequence reaches V0018 through 3, 5, 8, 12, 13, 14, 15, 16 and 17, applies V0019 and repeats with zero. In addition, finance-upgrade.sql runs the V0018 and V0019 SQL against populated legacy data and rolls back. It compares account, repository, issue and financial snapshots, checks account defaults and verifies that no library or request rows are synthesized. The public role receives no table rights. The app executes only guarded security-definer marketplace routines. Startup and verify.sql check runtime separation. Existing checksums are unchanged.

## S. Atomicity and events

The B01 receipt includes actor, command target, key and canonical input digest. Authorization precedes replay. Request and library faults test rollback at event insertion. auditEventReplayAndPrivacy compares the combined snapshot across duplicate commands and reads. The SQL reference verifier checks the aggregate and version. The outbox constraint permits only the six envelope fields. Only the request or account UUID identifies the aggregate. Neither collections nor rationale, provider or search data belong in the envelope. The library event is internal. A valid no-op retains the revision and produces no marketplace change event. A new command may have its own B01 audit and receipt.

## T. Findings and remediation

| ID and severity | Requirement and finding | Consequence and correction | Evidence and residual limit |
| --- | --- | --- | --- |
| M1 Medium | D6, AV47. The original upsert assigned now-based recent positions and incremented every existing item version even on view changes. | False activity timestamps and unnecessary writes. Preserve unchanged order and skip unaffected rows. | auditHiddenCollection hashes the stored row before and after. Actual reordering still represents owner-supplied order. Resolved. |
| M2 Medium | D5, MA68. The initial query numbered and materialized the entire sorted result before selecting a page. | Unnecessary ranked intermediate. Use ordered LIMIT/OFFSET with total computed independently over the same eligible CTE. | BoundedPages checks distinct keys and deep pages. Full-set filtering, facets and counts still scale with inventory. Resolved for local scope. |
| M3 Medium | D6. First audit package returned 503 on four collection writes after adding JSON containment checks. | Explicitly parenthesized both JSON operands before containment in the final package. No client or security changes. | Full-size and hidden-key tests. The HTTP error itself does not identify the database root cause. |
| M4 Low | AV31, AV50. One assertion expected 401 instead of the earlier CSRF rejection 403. The new practice fixture published before shared curriculum setup, which attempted to republish immutable content. | Corrected expected denial and initialized the curriculum before the linked exercise. | First native run had five failures including M3 and fourteen setup errors among 140 tests. No authentication or immutable-content rule changed. |
| M5 Medium | MA86. The next native run passed all marketplace tests but fundingRaceAndRecovery received 429 at the tagged review GET. One failure of 141, zero errors or skips. | Consistent with cumulative throttling across six multi-actor tests sharing loopback. The response cannot identify the exact bucket. Reduced only the test application batch from six to three cases. | Rerun the full suite. No response retry, rate adjustment, security lifetime or test assertion change for this finding. |

## U. Coverage assessment

The original seven B09 cases did not directly prove hidden-row stability, private source withdrawal on replay, loss of requester eligibility, linked practice across closure or repository-only term matching. Added auditHiddenCollection, auditEventReplayAndPrivacy, auditRequesterEligibility, auditHeldAndIndependentPractice and auditSearchAndPrivacy. Extended shared transfer and performance fixtures. MA, MD, S, D9 and AV registers map 390 overlapping criteria. They are not additional tests.

Static evidence includes field and lifecycle exclusions, ownership, SQL join and lock review, enum ordering, event allowlist and operation mapping. Controlled history tests do not qualify a production closure mechanism. The existing B05–B08 suites supply shared transfer, withdrawal, settlement exclusion and authorization evidence. B10–B17 prerequisites are documentary checks. No live GitHub, financial, browser cutover or external notification run is implied.

## V. Final regression results

Clean Maven package passed in 18.895 s with dependency convergence. Unit and component 43, architecture 13, native PostgreSQL 141 (AuditIT 23, NativeIT 8, IdentityIT 91, OperatorIT 19). Total backend 197. Node 603 in 6.756 s including all F14 A–J groups. Combined 800 unique tests with zero failures, errors or skips on the final run. M3–M5 resolved in this run. PostgreSQL restart snapshot matched. The architecture verifier reported 14 modules, 18 gates, 73 operations and 30 events. Draft validation included 24 diagrams and 11 invalid cases rejected. Both OpenAPI documents passed Redocly minimal. No hosted execution.

## W. Performance and resource qualification

Native PostgreSQL 17.10 and Java 21 on loopback, sequential bounded execution. Timings are single observations. Synthetic open issue titles contain Synthetic search followed by a number. The HTTP Discover query required both terms, unknown trust and Unrated history, ordered by updated, limit 100, page 2 then 10. Detail used a visible key. Saved used an owner with 240 keys. These responses include current visibility, financial checks and authorized totals and facets where applicable.

| Issues | HTTP page | HTTP detail | HTTP saved | SQL slice |
| ---: | ---: | ---: | ---: | ---: |
| 250 | 61.216 ms | 11.596 ms | — | 26.209 ms |
| 1000 | 121.337 ms | 10.444 ms | 112.186 ms | 62.979 ms |

The preliminary 250-row measurements were 52.471, 11.006 and 16.528 ms for page, detail and SQL respectively. The local observations do not establish a speedup. EXPLAIN ANALYZE with buffers for the Discover title slice ordered by key, offset 100 limit 20, used a function scan and top-N heapsort (230 and 232 kB, 13,590 and 47,609 shared hits). The outer plan does not prove inner index selection. Relevant indexes include marketplace_issue_history, marketplace_proposals, financial_quarantine and the unique issue/requester and user/key pairs. Full eligible set computation remains necessary for exact counts and self-excluding facets. The application fetches a bounded page without per-row SQL calls. Further qualification needs larger and concurrent workloads. Given about 649 MiB free at entry, stopped at 1,000 synthetic issues.

Available memory in bytes at entry 680460288 and after native verification 1027485696. Available disk in bytes 19721371648 and 18518036480 respectively. Host snapshots do not measure peaks. Three new retained clusters, all stopped with idle ports and no PID or bootstrap files. Earlier implementation clusters remain documented separately.

| Run | Cluster suffix | Port | Bytes |
| --- | --- | ---: | ---: |
| audit | 7fed18be-3513-40bc-b50f-9586af60100a | 59991 | 86726560 |
| accept | 57821421-6710-470c-b458-23805547b795 | 51317 | 87746368 |
| final | d70e9403-5c6f-415e-92af-a680d302cbc9 | 57665 | 87604906 |

## X. Exact change and architecture inventory

28 paths, 2184 insertions and 28 deletions. The audit adds the final audit document and extends the test-only finance upgrade rehearsal beyond the original 26 paths. No dependencies, frontend files, generated assets, secrets or historical migration edits. The three credential pattern hits in the existing CI workflow expand runtime password variables. The workflow change updates only the expected fresh migration count.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
architecture/verify.mjs
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/main/java/com/mergebase/marketplace/api/MarketplaceController.java
backend/src/main/java/com/mergebase/marketplace/application/Marketplace.java
backend/src/main/java/com/mergebase/marketplace/infrastructure/PostgresMarketplace.java
backend/src/main/resources/db/migration/V0019__marketplace.sql
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/resources/finance-upgrade.sql
backend/src/test/resources/fixture.sql
contracts/events.schema.json
contracts/openapi/mergebase.json
docs/API_ENDPOINT_CATALOG.md
docs/ARCHITECTURE_DECISIONS.md
docs/B09_FINAL_AUDIT.md
docs/B09_IMPLEMENTATION_REPORT.md
docs/DOMAIN_OWNERSHIP_MATRIX.md
docs/MARKETPLACE_DISCOVERY_ARCHITECTURE.md
scripts/verify-native.ps1
```

Migrations V0001–V0018 unchanged plus V0019__marketplace.sql. Canonical tables 34/53 including command_receipt, audit_event, webhook_receipt, outbox, consumer_receipt, account, external_identity, user_role, browser_session, oauth_flow, operator, operator_session, organization, membership, installation, repository, repository_grant, issue, content, progress, assessment_attempt, practice_attempt, achievement, draft, proposal, specification, maintainer_consent, funding, bounty, ledger_account, journal, posting, issue_request, library_item.

Matched controller methods and paths against OpenAPI. 44/73 mappings, with B02 link and unlink restricted and B03 report partial. The 41 operations with success paths are assess, authorize, browse, callback, catalogue, challenge, company, complete, consent, decideConsent, discard, drafts, editCompany, exit, fund, githubEvent, history, installation, learn, library, logout, onboarding, operator, opportunity, paymentEvent, portfolio, practice, progress, proposals, propose, receipt, repositories, requestIssue, saveDraft, saveLibrary, saveSettings, seats, selectRole, session, settings, verify.

The canonical event catalogue has 30 distinct entries after marketplace.request.created.v1 and marketplace.library.changed.v1. No external publication infrastructure.

## Y. B10–B17 handoff

B10 must resolve the stable marketplace key to the exact bounty and issue. Independently lock and recheck current participant role, repository eligibility, active lifecycle, deadline, funding and hold evidence, quarantine, mode, authoritative capacity, reputation-based limits and existing commitments. A visible listing, availability label, payment state, claim eligibility, reservation and FIFO queue membership are distinct facts. Reauthorize queue admission, promotion and expiry, serialize the last slot, enforce idempotency and preserve existing participation on restriction. No such workflow ships in B09.

B11 must preserve contribution and review evidence and independently evaluate restricted work. B12 must reconcile disputes and prior obligations before winner resolution or settlement. D8 reopening requires explicit future authorization including historical request and closure treatment, new independent consent and sponsorship, a distinct bounty key and audit evidence. B13 owns reputation and evidence provenance. B14 must enforce recruitment consent independently. B15 must reauthorize recipients and deep links. Library events are never public activity. B16 must handle all D3 optional fields and new availability values, preserve original keys, use full owner replacements and separately reconcile guest collections. B17 must qualify production load, security, privacy, synchronization delays, backup restoration and hosted CI. Historical B03 operator intermittency and the hosted Maven distribution failure remain open observations. No hosted execution is claimed.

## Z. Acceptance and Git checkpoint

PASSED WITH DOCUMENTED LIMITATIONS

Local B09 scope only. No live finance, production clearance, automatic reopening or B10. The delivery response records the resulting commit, parent, tree comparison, ancestry, index, status and upstream divergence.
