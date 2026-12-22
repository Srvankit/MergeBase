# B09 implementation report · Marketplace discovery

## A. Executive summary

This document preserves the original implementation checkpoint. See the [final audit](B09_FINAL_AUDIT.md) for the subsequent corrections, expanded verification, final inventory and local acceptance.

Five backend operations project four distinct opportunity kinds. Responses use live PostgreSQL domain evidence. B09 stores requests and account collections only. B08 remains a payment simulation. No frontend cutover or competition workflows.

## B. Repository integrity

Branch feature/b09-marketplace-discovery. Starting HEAD 9d6404400dc18a1fa31d6686636a21fabf589f82 matched its upstream and the locally recorded origin/main and origin/develop. Clean start, empty index. No synchronization of local main. Checked 27 ancestors with merge-base. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d.

```text
F00 4032b89ca4269c59405917e68470349f81481437
F01 2554113f015cb9138161f130106c4cea81d0a8ec
F02 4e30beaaa82106a4fb2e1efb09a34a37b697f245
F03 bd406145c2a9ece32b95e14abf3f87d61f67785a
F04 19efbcff3978e1d9a992c77bc818bad73ab64641
F05 19415ab6b89ee08937db09c34b1c3a1d2fe93064
F06 2a590dbbb929502ba93f27d105599ca3f3c245a1
F07 27b88372623778957e2471993ea022007bd01040
F08 4a72f67711eacf6aaf9ee7c338da7785c93078e3
F09 34696d59402f3397dc8213146fbeb2c063161173
F10 c88caab18b850207475458a3f531eccf64978b10
F11 1dc815101c3877f565b63427f5f820e63caf9b0c
F12 e6723e591f1b090a049ea78f4696ca87a15bd034
F13 2b406444915846e642eb56f273e18560e19f910d
F14 57a574267e1dc042641df9ec58b5aa0cff43547c
F15 157e98d532edea6340a2908dc6b164c39e7a7e0a
F16 30b021a427463b9ebf83e5c9154d57f8d87e8bd6
F17 ba2e89e583986687d94a7044eacaa7eb0056f607
B00 ac9c63aa6fda39b0cfa41d33f7b12c596fbbf3b0
B01 db8343877d3be4e512166acc5f024524df5eb596
B02 a504acd4ebd9355ab4fd08bd88504a5ad69f4b9a
B03 4333df7854821276af449999e63407ec8f1e57ac
B04 1405dc3a4ba1cff3207d89d77ebe9507fcbe4f6f
B05 5cf5d9bf19f735b0500e9b6c6088f12464565b6a
B06 96ca6316f3208f22ebb8e89feaa08ea9ea8771b1
B07 6db29ff70feae8bef8fdcd95a9be4a640fe5d42b
B08 9fd0db39f8c20f14118b7691964d708ffb423d04
```

## C. Canonical reconciliation

| Source | B09 application | Guard |
| --- | --- | --- |
| F17 database draft and ownership | issue_request and library_item plus account preference and revision | 34/53 canonical tables, 19 migrations |
| OpenAPI browse | GET /opportunities → Results | Public current listings, own saved/recent |
| OpenAPI opportunity | GET /opportunities/{key} → Opportunity | Public allowlist with current source gates |
| OpenAPI requestIssue | POST /issues/{id}/requests, Request → Receipt | Member, CSRF, idempotency, locked issue |
| OpenAPI library | GET /me/library → Library | Member, owner ETag |
| OpenAPI saveLibrary | POST /me/library, Library → Library | Member, CSRF, idempotency, If-Match |
| B00–B04 | Native role separation, transactional commands, active identity, operator isolation and tenant restrictions | No staff or company bypass |
| B05 and B06 | github_public, uncertainty exclusion, education_visible | No remote lookup or private learning data |
| B07 and B08 | Proposal and consent evidence, confirmed funding, activation, holds and disputes | No write to governance or finance |
| Events | Two internal marketplace envelopes | 30 event types, no publisher |
| F03, F14, B10–B17 | Preserve simulated frontend and cross-role regression | See Y and the adapter field inventory |

Paths are relative to /api/v1. Cumulative mapping is 44/73 with 41 success paths, two restricted B02 and one partial B03 operation.

## D. Approved architecture decisions

The [marketplace reference](MARKETPLACE_DISCOVERY_ARCHITECTURE.md) records D1 exclusive identities, D2 immutable interest and separate conversion, D3 evidence provenance, D4 conservative availability, D5 native search, D6 private collections, D7 internal evidence and D8 historical closure. It inventories storage fields, each OpenAPI amendment and B16 fallback. No new public operation or unapproved lifecycle.

## E. Module register

The tables trace local criteria to implementation and verification groups. Test references are IdentityIT method names unless a tool or inspection is specified. Pass covers the stated B09 boundary, including exclusions confirmed by code or contract inspection. Related regression tests exercise upstream guards. Individual criteria do not imply individual automated cases or implemented future workflows.

| ID | Rule | Expected | Observed | Implementation | Evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MD01 | D1–D8 | Repository integrity verification. | Inventory and ownership reconciled | B–D | Git ancestry, F17 verifier and ArchitectureTest | Pass | Local refs |
| MD02 | D1–D8 | Canonical marketplace reconciliation. | Inventory and ownership reconciled | B–D | Git ancestry, F17 verifier and ArchitectureTest | Pass | Local refs |
| MD03 | D1 | Opportunity identity architecture. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD04 | D1 | Marketplace domain boundaries. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD05 | D1 | Authoritative projection architecture. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD06 | D1–D8 | Canonical persistence reconciliation. | Inventory and ownership reconciled | B–D | Git ancestry, F17 verifier and ArchitectureTest | Pass | Local refs |
| MD07 | D1 | Category eligibility policies. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD08 | D1 | Cross-domain evidence ownership. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD09 | D4 | Authoritative bounty projection. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD10 | D4 | Confirmed funding distinction. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD11 | D4 | Active bounty eligibility. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD12 | D4 | Paused bounty visibility. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD13 | D4 | Closed bounty visibility. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD14 | D4 | Reward and fee projection. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD15 | D4 | Financial operational hold awareness. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| MD16 | D4/D8 | Financial quarantine awareness. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| MD17 | D1/D3 | Synchronized repository integration. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD18 | D1/D3 | Immutable GitHub issue identity. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD19 | D1/D3 | Current issue eligibility. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD20 | D1/D3 | Repository visibility enforcement. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD21 | D1/D3 | Installation authorization awareness. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD22 | D1/D3 | Repository transfer quarantine awareness. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD23 | D1/D3 | Existing paid bounty coordination. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD24 | D3 | Repository trust projection. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| MD25 | D2 | Canonical request model reconciliation. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD26 | D2 | Request ownership. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD27 | D2 | Request creation eligibility. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD28 | D2 | Request duplication policy. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD29 | D2 | Request lifecycle. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD30 | D2 | Request visibility. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD31 | D2/D8 | Request conversion eligibility. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| MD32 | D2/D8 | Request-to-governance integration. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| MD33 | D1/D3 | Published educational content integration. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD34 | D1/D3 | Published edition identity. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD35 | D1/D3 | Practice challenge eligibility. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD36 | D1/D3 | Repository-linked practice visibility. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD37 | D1/D3 | Retired content exclusion. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD38 | D1/D3 | Educational and financial isolation. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| MD39 | D5 | Canonical search contract. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD40 | D5 | Search input validation. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD41 | D5 | Category filtering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD42 | D5 | Technology and language filtering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD43 | D5 | Reward filtering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD44 | D5 | Repository trust filtering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD45 | D5 | Applicable difficulty and status filtering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| MD46 | D5 | Deterministic sorting. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| MD47 | D5 | Stable pagination. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| MD48 | D5 | Query resource bounds. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| MD49 | D1 | Public opportunity projection. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD50 | D1 | Opportunity detail projection. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| MD51 | D6 | Participant-specific authorization. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| MD52 | D4/D8 | Confidential financial evidence isolation. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| MD53 | D1/D3 | Private repository information isolation. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| MD54 | D2 | Request ownership and privacy. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| MD55 | D6 | Conditional response semantics. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| MD56 | D7 | Transaction and idempotency integration. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| MD57 | D1–D8 | Native PostgreSQL verification. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |
| MD58 | D1–D8 | Complete regression verification. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |
| MD59 | D1–D8 | Architecture documentation and B10 handoff. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |
| MD60 | D1–D8 | Final implementation qualification. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |

## F. Scenario register

| ID | Rule | Expected | Observed | Implementation | Evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | D1–D8 | Canonical marketplace operations are mapped. | Inventory and ownership reconciled | B–D | Git ancestry, F17 verifier and ArchitectureTest | Pass | Local refs |
| S02 | D1 | All four approved categories are represented. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S03 | D1 | Stable opportunity identities are preserved. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S04 | D1 | Mutable repository names do not create duplicate identities. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S05 | D1 | Marketplace projections do not independently authorize protected commands. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S06 | D1 | Category membership follows approved rules. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S07 | D1 | Category overlap follows approved precedence. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S08 | D1 | Historical records remain distinguishable from current opportunities. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S09 | D1 | Marketplace reads do not create financial effects. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S10 | D5 | Unsupported category values follow canonical rejection behavior. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S11 | D4 | Eligible activated bounty appears in the approved Funded projection. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S12 | D4 | Approved proposal without funding is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S13 | D4 | Pending funding is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S14 | D4 | Unknown funding is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S15 | D4 | Failed funding is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S16 | D4 | Confirmed funding without activation is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S17 | D4 | Confirmed funding under operational hold is not an active paid bounty. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S18 | D4 | Paused bounty follows approved visibility behavior. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S19 | D4 | Closed bounty follows approved visibility behavior. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S20 | D4 | Public reward matches authoritative bounty evidence. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S21 | D4 | Financial projection does not fabricate actual custody. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S22 | D4 | Duplicate funding records do not create duplicate active opportunities. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| S23 | D1/D3 | Eligible synchronized public issue appears in Discover. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S24 | D1/D3 | Closed issue follows approved eligibility rules. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S25 | D1/D3 | Private repository is excluded from unauthorized projections. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S26 | D1/D3 | Restricted repository follows approved visibility rules. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S27 | D1/D3 | Installation authorization loss follows approved eligibility rules. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S28 | D1/D3 | Repository transfer quarantine prevents unauthorized discovery. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S29 | D1/D3 | Repository rename preserves stable opportunity identity. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S30 | D1/D3 | Existing paid bounty follows approved category coordination. | Visibility gates applied before projection | github_public and accessible | marketplaceRequestCoordination, transferBlocksReview, repositoryPractice | Pass | Last observed provider evidence |
| S31 | D3 | Repository trust follows authoritative evidence. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| S32 | D1 | Discover opportunity is not misrepresented as funded. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| S33 | D2 | Eligible participant creates an approved request. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S34 | D2 | Unauthorized request creation is denied. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S35 | D2 | Ineligible repository or issue cannot establish a new request. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S36 | D2 | Request ownership is authoritative. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S37 | D2 | Duplicate requests follow approved policy. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S38 | D2 | Concurrent requests preserve approved uniqueness. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S39 | D2 | Request visibility follows approved lifecycle. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S40 | D2 | Unauthorized request modification is denied. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S41 | D2/D8 | Request conversion preserves authoritative issue identity. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| S42 | D2/D8 | Request conversion does not automatically approve a proposal. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| S43 | D2/D8 | Request conversion does not establish funding authorization. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| S44 | D2 | Repeated request commands preserve idempotency. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| S45 | D2/D8 | Historical request evidence remains consistent after conversion. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| S46 | D1/D3 | Published practice opportunity appears in the approved projection. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S47 | D1/D3 | Unpublished content is excluded. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S48 | D1/D3 | Retired content is excluded from new participation. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S49 | D1/D3 | Published edition identity is preserved. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S50 | D1/D3 | Standalone fictional practice opportunity remains supported. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S51 | D1/D3 | Restricted repository-linked practice follows B06 visibility rules. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S52 | D1/D3 | Private educational progress is not exposed. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S53 | D1/D3 | Assessment answer keys are not exposed. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S54 | D1/D3 | Practice opportunity does not create a financial obligation. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S55 | D1/D3 | Practice opportunity does not create professional reputation effects. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| S56 | D5 | Approved title search returns applicable opportunities. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S57 | D5 | Repository search follows canonical semantics. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S58 | D5 | Category filtering returns only applicable records. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S59 | D5 | Technology filtering follows approved metadata semantics. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S60 | D5 | Language filtering follows approved metadata semantics. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S61 | D5 | Reward filtering uses authoritative minor-unit values. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S62 | D5 | Repository trust filtering follows approved classifications. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S63 | D5 | Difficulty filtering follows approved definitions. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S64 | D5 | Bounty mode filtering follows approved definitions. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S65 | D5 | Combined filters preserve visibility restrictions. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S66 | D5 | Empty search follows canonical behavior. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S67 | D5 | No matching results produce the approved empty projection. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S68 | D5 | Invalid filter values follow canonical rejection behavior. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S69 | D5 | Search input and query execution remain bounded. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| S70 | D5 | Default ordering follows approved architecture. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S71 | D5 | Explicit sorting follows canonical options. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S72 | D5 | Equal sort values use deterministic tie-breaking. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S73 | D5 | Pagination preserves approved continuation semantics. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S74 | D5 | Page-size bounds are enforced. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S75 | D5 | Invalid continuation follows canonical rejection behavior. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S76 | D5 | Filter and sort changes follow approved pagination behavior. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S77 | D5 | Restricted records cannot leak through pagination metadata. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S78 | D5 | Changing records follow documented pagination consistency semantics. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| S79 | D4/D8 | Financial quarantine prevents unrestricted funding eligibility projection. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S80 | D4/D8 | Quarantine applies across affected competing proposals. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S81 | D4/D8 | Existing activated bounty identity remains preserved. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S82 | D4/D8 | Existing bounty lifecycle is not automatically modified. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S83 | D4/D8 | Unrelated issues remain unaffected. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S84 | D4/D8 | Confidential discrepancy evidence remains private. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S85 | D4/D8 | Marketplace operations cannot release financial quarantine. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| S86 | D7 | Approved marketplace commands preserve transaction atomicity. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| S87 | D7 | Audit and outbox records correspond to committed effects. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| S88 | D1–D8 | Controlled restart preserves applicable marketplace evidence. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |
| S89 | D1–D8 | Complete previous backend regression passes. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |
| S90 | D1–D8 | Complete frontend regression and all F14 scenarios pass. | Qualification recorded | T–Z | Native launcher, Node and contract checks | Pass | Local only |

### Additional architecture verification

| ID | Rule | Expected | Observed | Implementation | Evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D901 | D1 | Funded opportunity keys remain stable. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D902 | D1 | Discover opportunity keys remain stable. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D903 | D1 | Requested opportunity keys remain stable. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D904 | D1 | Practice opportunity keys remain stable. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D905 | D1 | Current issue-based category precedence is enforced. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D906 | D1 | Historical keys do not silently redirect. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D907 | D1 | Repository renames preserve opportunity identities. | Keys and kind boundaries matched | market_catalog | marketplaceClosureAndSuccessor, marketplaceBrowse | Pass | Superseded unpaid keys return 404 |
| D908 | D8 | Paused paid bounties cannot create unrestricted fallback listings. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D909 | D4/D8 | Financial quarantine cannot create unrestricted fallback listings. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D910 | D1/D3 | Practice classification remains independent. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |
| D911 | D2 | Eligible participants can create requests. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D912 | D2 | Participant-and-issue uniqueness is enforced. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D913 | D2 | Concurrent duplicate requests cannot inflate interest. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D914 | D2 | Multiple participants aggregate into one Requested listing. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D915 | D2 | Individual requester identities remain private. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D916 | D2 | Individual request rationale remains private. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D917 | D2/D8 | Proposal conversion preserves authoritative issue identity. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D918 | D2/D8 | Conversion cannot bypass governance. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D919 | D2/D8 | Historical requests survive activation. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D920 | D2 | Unsupported voting, cancellation and expiration behavior is absent. | Scoped single effect and aggregate count | market_request, issue_request | marketplaceRequestCoordination, marketplaceRequestDuringActivation | Pass | No edits or voting |
| D921 | D3 | Verified trust requires sufficient authoritative evidence. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D922 | D3 | Installation alone cannot establish verified trust. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D923 | D3 | Unavailable metadata remains unknown or omitted. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D924 | D3 | Declared metadata is not misrepresented as verified. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D925 | D3 | Unestablished maintainer reliability remains Unrated. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D926 | D3 | Restricted repository metadata remains inaccessible. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D927 | D3 | Trust changes follow authoritative evidence. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D928 | D3 | Private maintainer identities remain protected. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D929 | D3 | Projection schema amendments are documented and validated. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D930 | D3 | No unauthorized reputation scoring is introduced. | Unsupported evidence omitted or unknown | accessible and Opportunity schema | marketplaceRequestCoordination, OpenAPI review | Pass | No trust attestation |
| D931 | D4 | Confirmed funding without activation is not Funded. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D932 | D4 | Confirmed funding under operational hold is not Funded. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D933 | D4 | Eligible activated bounties qualify for normal discovery. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D934 | D4 | Paused bounties follow historical visibility rules. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D935 | D4 | Closed bounties follow historical visibility rules. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D936 | D4/D8 | Financially quarantined opportunities remain restricted. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D937 | D4 | Unavailable competition capacity remains Unknown. | Activation required, historical status preserved | paid CTE and paid_issue | marketplaceClosureAndSuccessor, fundingRaceAndRecovery | Pass | Lifecycle changes use fixtures |
| D938 | D4/D8 | Confidential financial evidence remains private. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D939 | D4/D8 | Existing bounty lifecycle remains unchanged. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D940 | D4/D8 | Marketplace operations cannot release financial quarantine. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D941 | D5 | Search normalization follows approved semantics. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D942 | D5 | All-term matching is enforced. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D943 | D5 | Relevance ordering is deterministic. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D944 | D5 | Equal-ranked records use stable opportunity-key ordering. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D945 | D5 | Filter grammar is bounded and validated. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D946 | D5 | OR and AND filter semantics are correct. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D947 | D5 | Monetary filters use authoritative minor units. | Search and filtering respected source and bounds | MarketplaceController and market_read | marketplaceBrowse, marketplaceBoundedPages, marketplaceClosureAndSuccessor | Pass | Local synthetic observations |
| D948 | D5 | Missing metadata follows documented filtering and sorting behavior. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| D949 | D5 | Unauthorized records do not affect exposed totals or facets. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| D950 | D5 | Pagination drift and execution bounds are documented and verified. | Bounded ordered page computed on current rows | ranked and buckets | marketplaceBrowse, marketplaceBoundedPages | Pass | Between-page drift possible |
| D951 | D6 | Empty-library preference persistence works. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D952 | D6 | Saved opportunity limits are enforced. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D953 | D6 | Recent-history limits and ordering are enforced. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D954 | D6 | Cross-account library access is denied. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D955 | D6 | Stale conditional updates are rejected. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D956 | D6 | Concurrent updates preserve aggregate consistency. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D957 | D6 | Restricted saved opportunities do not disclose private metadata. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D958 | D6 | Inaccessible saved records can be removed safely. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D959 | D6 | Public browsing does not implicitly create history. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D960 | D6 | Library state and preferences survive controlled restart. | Private collection and revision checks held | market_library and market_save | marketplaceLibrary, marketplaceBoundedPages | Pass | Opaque keys retained |
| D961 | D7 | Both approved marketplace events are registered. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D962 | D7 | Request creation produces appropriate transactional evidence. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D963 | D7 | Library changes produce appropriate transactional evidence. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D964 | D7 | Idempotent replay cannot duplicate event effects. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D965 | D7 | Transaction rollback preserves atomicity. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D966 | D7 | Private rationale is excluded from event payloads. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D967 | D7 | Private library contents and history are excluded from event payloads. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D968 | D7 | No unauthorized external publishing exists. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D969 | D7 | Audit and outbox evidence survives controlled restart. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D970 | D7 | B15 handoff preserves event authorization and confidentiality boundaries. | Audited local effects with rollback and replay | PostgresMarketplace, verify_audit_reference | marketplaceRequestCoordination, marketplaceLibrary, test_market_snapshot | Pass | Internal events only |
| D971 | D8 | Closed bounty identity remains preserved. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D972 | D8 | Closed bounty accounting history remains unchanged. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D973 | D8 | Closed bounty remains excluded from normal active discovery. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D974 | D8 | Historical detail access follows current visibility restrictions. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D975 | D8 | Historical opportunity keys do not redirect to another opportunity kind. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D976 | D8 | An open GitHub issue with a closed bounty does not automatically return to Discover. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D977 | D8 | Historical requests do not automatically restore Requested classification. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D978 | D8 | Repository renaming does not bypass historical closure restrictions. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D979 | D8 | Routine repository synchronization does not bypass closure restrictions. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D980 | D8 | Reopening the underlying GitHub issue does not automatically reopen marketplace eligibility. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D981 | D8 | New marketplace requests against previously closed bounty issues are rejected. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D982 | D8 | Rejected requests do not inflate public interest. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D983 | D8 | Rejected requests do not produce successful request creation events. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D984 | D8 | Applicable concurrent request and lifecycle observations preserve authoritative eligibility. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D985 | D8 | Historical idempotent command replay does not create new requests or reactivate marketplace classification. | Paid history prevented fallback and rejected new requests | market_open and market_request | marketplaceClosureAndSuccessor, marketplaceRequestDuringActivation | Pass | Controlled closure fixture |
| D986 | D4/D8 | Financial quarantine remains independently enforceable. | Restricted detail retained without financial mutation | market_open and paid | marketplaceQuarantine, delayedConfirmationQuarantine | Pass | No release policy |
| D987 | D2/D8 | Existing B07 governance contracts remain unchanged. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D988 | D2/D8 | Existing B08 funding and activation contracts remain unchanged. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D989 | D2/D8 | A subsequently established authoritative active bounty follows normal Funded eligibility without reviving historical identities. | Original issue retained through separate approval and activation | market_open and B07 submission | marketplaceClosureAndSuccessor | Pass | No conversion endpoint |
| D990 | D1/D3 | Independently eligible Practice opportunities remain unaffected by historical paid bounty closure. | Published content allowlist applied | education_visible and market_catalog | marketplaceBrowse, repositoryPractice | Pass | No private progress |

## G. Domain boundaries

MarketplaceController validates the HTTP contract. Marketplace defines the port. PostgresMarketplace binds B02 sessions and B01 commands. V0019 owns the allowlist, classification and query. Narrow security-definer entry points keep raw tables out of runtime privileges. No second inventory, live provider request or cache.

## H. Identity and classification

market_catalog constructs funded-{bountyUUID}, discover-{issueUUID}, requested-{issueUUID} and practice-{contentUUID}. Current issue precedence is Funded, Requested, Discover after eligibility. An unavailable paid listing cannot leak through a lower kind. Collections never substitute keys. Current metadata can change without key mutation.

## I. Funded

Only a confirmed operation linked through activation to the frozen specification and grant produces a paid detail. Expose reward cents and terms. Expired, restricted, paused or closed details cannot enter normal paid lists. Controlled fixture changes exercise paused and closed projections without implementing transitions. A subsequent authorized bounty has its own key. Original postings stay intact.

## J. Discover

Open eligible synchronized issues without eligible requests, financial coordination restrictions or paid history are discoverable. An issue rename cannot change identity. Closed, inaccessible or restricted sources cannot leak through counts.

## K. Requested

One row per member and issue. A unique constraint, locked issue and scoped receipt handle duplicate and concurrent commands. Active owner interest is aggregated per eligible issue. Why, impact, suggestedMinor and requester IDs stay private. A replay can return the original receipt after closure without restoring public interest.

## L. Practice

The published edition and B06 linked-source visibility decide inclusion. Only public exercise text and difficulty leave the service. No new attempt, result, award, financial entitlement or reputation effect. The practice branch of the query has no bounty history predicate.

## M. Trust

The mirror gate establishes current visibility. No independent trust attestation exists. Expose unknown and Unrated, omit unsupported participant and technology data. See D3 for evidence and the exact schema delta.

## N. Governance

The test follows a request with independently authorized B07 submission, review and approval for the same issue. No automatic sponsorship, edits or command on another person's behalf. Existing sponsor and independent Maintainer gates remain in force.

## O. Financial quarantine

market_open excludes existing bounty history and disputed issues independently. market_request checks again after locking. Confirmed but unactivated obligations do not authorize a paid listing. A quarantined active detail reports Restricted without exposing reasons or changing lifecycle. Closed history remains excluded after reopening the source issue. Finance and governance alone can establish a distinct successor.

## P. Search

Normalized terms use literal substring matching across title, repository and skills. Count matching title terms for relevance. No popularity weight or external index. PostgreSQL computes results in one call. Java bounds the query and transaction.

## Q. Filtering and sorting

See [D5](MARKETPLACE_DISCOVERY_ARCHITECTURE.md#d5--query-contract) for the grammar, dynamic metadata, amount bounds, eight sort keys and self-excluding facets. Missing amounts never satisfy a numeric bound. Public results contain no unverified slot counts.

## R. Pagination

Every order ends in the canonical key. Authorized count, facets and items use the same read statement. Pages 1–500 have a maximum size of 100. Refresh after changes. The 250-issue fixture exercises three pages, owner collections and removal from search after access loss.

## S. Confidentiality

Public reads use explicit fields. Saved and recent queries require the owner. The owner can remove opaque inaccessible keys without learning current metadata. Reads never publish participant activity. The unchanged frontend must adapt optional fields, availability and guest library reconciliation in B16.

## T. Storage and migration

V0019 alone adds two tables and two defaulted account columns. Existing migrations remain unchanged. The native launcher validates fresh installation, a staged upgrade through V0018, V0019 and zero on repeat. Runtime checks deny direct table privileges. Active evidence remains in authoritative domains. No additional database or dependency.

## U. Transactions and recovery

B01 scopes receipts to action, resource, actor, key and semantic digest. Library changes serialize on the owner's aggregate and recheck If-Match. A no-op retains the revision. Fault injection on both new event types tests rollback. Duplicate commands preserve references. Restart snapshots include requests, library rows, account metadata, audit and outbox. Only disposable databases were used.

## V. Findings, remediation and limitations

The initial package and baseline integration run passed. During the first expanded run one test failed because a valid 240-key replacement exceeded the 2,048-character B01 fingerprint field bound and returned 500. PostgresMarketplace now signs canonical input under a distinct purpose before fingerprinting, preserving B01 limits. The same test exercised 240 saved and ten recent keys successfully and rejected 241 and eleven. Source row locking was strengthened for refresh coordination. Detail reads now pass the requested identity into market_catalog.

The historical B03 intermittent operator 401 remains unexplained. All 19 OperatorIT tests passed on this run. Hosted Maven distribution download reliability remains unverified. No hosted CI, speculative wrapper version change or authentication exception. No production or external service qualification.

## W. Complete automated verification

| Gate | Final local observation |
| --- | --- |
| Java 21 clean Maven package | Passed, 18.421 s, dependency convergence enforced |
| Unit and component | 43 passed |
| Architecture | 13 passed |
| Native PostgreSQL | 136 passed (23 AuditIT, 8 NativeIT, 86 IdentityIT, 19 OperatorIT) |
| Backend | 192 unique tests, seven above B08 |
| Frontend | 603 Node tests in 12.712 s including F14 A–J |
| Combined | 795 passed, zero failed, errored, cancelled or skipped |
| Database | Fresh 19 then zero, upgrade to 18 then one then zero, restart snapshot matched |
| F17 | 14 domains, 53 draft tables, 73 API operations, 32 policies, 30 events, 24 diagrams, 11 invalid cases rejected |
| OpenAPI | Both canonical and operational descriptions passed Redocly minimal |

Commands used the backend Maven wrapper with clean package, scripts/backend.ps1 integration, scripts/web.ps1 test, architecture/verify.mjs, architecture/check-drafts.mjs and Redocly. Repeat package tests are counted once. Registers cover 60 modules, 90 scenarios and 90 supplemental checks, including 20 D8 checks. Overlapping checks and the ten F14 groups add no separate tests. Code inspection contributes evidence, particularly for negative scope, projection allowlists, independent Practice classification and prior-domain visibility gates. No standalone test for every cross-product of access and lifecycle conditions.

## X. Resources and inventory

marketplaceBoundedPages inserted 250 open synthetic issues. An HTTP request for Discover page 2, limit 100, two search terms, trust unknown, reliability Unrated and updated ordering took 52.471 ms. One detail took 11.006 ms. EXPLAIN ANALYZE with buffers on the category/title/key slice of market_catalog returned 20 after offset 100 in 16.528 ms. The function scan matched 250 and filtered 17 other rows. Top-N heapsort used 220 kB with 2,553 shared buffer hits. This plan covers the catalog slice, excluding HTTP and full facet computation. A single database call serves browse. PostgreSQL still evaluates eligible sets for counts, sorts and self-excluding facets. Page size bounds response data, not internal scan cost. B17 needs larger distributions, concurrent load, nested plan inspection and latency percentiles.

Heavy checks ran sequentially. Free RAM and disk sampled after native verification were 641232896 and 19777392640 bytes. These are host samples. Retained disposable clusters were stopped, ports idle, with no postmaster PID or bootstrap file.

| Run | Cluster suffix | Bytes | Port |
| --- | --- | ---: | ---: |
| first | dff5038b-1500-4759-a786-a386c51e036b | 86292492 | 54835 |
| full | e2f61fa6-14e6-42de-a2aa-d0b70b5fd1ba | 87108753 | 61155 |
| verify | 7399da5d-133b-442b-9db9-4fb027ce3ceb | 87145813 | 58739 |

26 intended paths (20 modified, six new). No new dependency, frontend change, historical migration edit or generated file. No staging or commit. Whitespace checks passed. The three credential scan matches in the existing CI workflow use runtime variable references. No credential literals identified.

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
backend/src/test/resources/fixture.sql
contracts/events.schema.json
contracts/openapi/mergebase.json
docs/API_ENDPOINT_CATALOG.md
docs/ARCHITECTURE_DECISIONS.md
docs/B09_IMPLEMENTATION_REPORT.md
docs/DOMAIN_OWNERSHIP_MATRIX.md
docs/MARKETPLACE_DISCOVERY_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Y. B10 prerequisites

The [handoff](MARKETPLACE_DISCOVERY_ARCHITECTURE.md#d8--closure-and-subsequent-activation) preserves active paid identity, current repository and finance checks, independent participant authorization, locked capacity and participant limits, expiry and FIFO requirements. Unknown never grants a place. Recheck quarantine before new commitments while protecting history. Claims, reservations, queues, submissions and reopening remain outside B09. No automatic reopening assignment to a future milestone.

## Z. Implementation disposition

READY FOR SEPARATE FINAL ENGINEERING AUDIT

Local implementation checkpoint only. No final acceptance, merge, push, branch change or B10 work.
