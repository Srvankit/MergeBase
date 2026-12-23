# B10 · Independent engineering audit

## A — Executive disposition

Local engineering passed with documented limitations. The final run passed 812 tests after isolating shared fixture retries. B10 controls participation and access to paid capacity. It confers no award, settlement right or contribution verification. The review covers the uncommitted implementation, corrections and local verification on 23 December 2026.

## B — Repository integrity

The initial branch feature/b10-competition-queues matched the expected 7882e73cd0fe8c5ed89eb7b917cc584b8314de62 and the recorded upstream, origin/main and origin/develop. Local main at a794a1d was 31 behind and was left alone. No remote refresh. The starting index was empty with 17 tracked edits and six additions. The recovery branch backup/f15-recovery points to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. All 28 supplied revisions resolved to these full IDs and passed git merge-base --is-ancestor against the starting parent.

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
B09 88dd4669c814071124a7a3957e6f2b40177a4cac
```

## C — Canonical architecture reconciliation

The F17 BP25 plan, architecture/database/draft.sql, policies, lifecycles, events and OpenAPI define the boundary. V0020 adds claim and queue_entry. Composite keys pin bounty/specification and offer ownership. Additional release references support B01 receipts. There are 36/53 canonical tables in 20 Flyway migrations. The canonical controller paths total 48/73 including aliases. Identity contributes 11, administration 5, organization 3, repository 3, learning 5, governance 7, finance 5, marketplace 5 and competition 4. Of these 45 have success paths, two identity routes remain restricted and operator reporting is partial. Operational probes are separate. The catalogue stays at 30 events, including claim.changed.v1 and queue_entry.changed.v1.

B00–B09 audit boundaries remain applicable. Keep native verification isolated, coordinate local commands via B01, derive participants via B02, separate B03 operators, preserve B04 tenant and B05 grant authority, exclude B06 practice credit, respect B07 independent consent, serialize against B08 disputes and retain B09 visibility. Frontend simulations and F14 flows are compatibility evidence only.

## D — Decisions

D1 selects active Hunters and one global paid claim. D2 excludes sponsor, funding owner and consenting reviewer by historical identity. D3 requires explicit Open Race enrollment. D4 preserves ticket order. D5 requires explicit offer acceptance. D6 uses database time and retains evidence. D7 uses bounded PostgreSQL work. D8 publishes aggregate availability subject to visibility. D9 makes a paid claim and valid offer mutually exclusive globally. The three approval documents and [architecture](COMPETITION_CONCURRENCY_ARCHITECTURE.md) govern. No new decision was required.

### How to read the registers

Each row links a requirement to an evidence key. The evidence table identifies the inspected implementation, method, outcome section, findings and limitations for every linked row. Sections J–X document observed results and corrections. SQL identifiers refer to V0020. Method suffixes refer to IdentityIT.CompanyTenancy methods prefixed competition. Review denotes architecture or source inspection, including related supporting tests, without asserting an independent automated case per row. Native denotes controlled integration evidence. No requirement row adds to the test count.

| Key | Source and result section | Verification | Limitation or finding |
|---|---|---|---|
| R | B, X, Z · Git refs, ancestry and changed paths | Local Git inspection | Local refs only |
| A | C, D · draft, policies, routes, events and V0020 | Contract and source comparison | B11+ excluded |
| H | J · hunter, competition_actor, ParticipantFilter | Principal checks and role review | Local sessions |
| I | J · competition_snapshot, B08 sponsor guard | ConflictAndRestriction, Quarantine | Synthetic identities |
| G | K · competition_busy, competition_lock | CrossBounty, ReservationExclusion, ClaimVersusPromotion | B13 tiers deferred |
| L | L · competition_seats, live_claim | LastSlot, ExclusiveBoundary, database occupancy check | Local contention |
| O | L · immutable proposal, capacity zero | CrossBounty and SQL mode review | No payout |
| F | M · competition_fifo, live_ticket and jobs | ReservationExclusion, LogicalExpiration, ReleaseRaces | Head may block indefinitely |
| E | N, O · deadline predicates and competition_page | ExclusiveBoundary, LogicalExpiration | F1 corrected, timer delivery excluded |
| T | N, S · competition_transition and B01 | ReservationExclusion, rollback digest and replay | No external delivery |
| P | P · competition_ready and issue lock | Quarantine, ConflictAndRestriction | Simulated funding |
| Q | Q · competition_lock, V0018 and Boundaries | Lock order inspection and racing commands | Local schedules |
| M | R · V0020, verify-native and finance-upgrade | Migration and privilege checks | F2 corrected, isolated database |
| W | T · competition_jobs, sweep and restart | ReleaseRaces, InterruptedPromotionAndRevocation, restart digest | F3 corrected, manual sweep |
| V | U · market_catalog and competition_seats | LastSlot and marketplaceClosureAndSuccessor | No frontend cutover |
| U | U · eligibility, competition_page | LastSlot, CrossBounty and field inspection | Offset drift possible |
| B | W, X · test logs and PostgreSQL plans | Regression and measurement | Local only |
| D | Y · future domain boundary | No implementation authorized | Approved deferral |
| J | V · B05 callback and B03 tracking | Historical failure and full retries | F4 remains open |
| Z | B, X, Z · final files, index and tree | Git comparison | No hosted qualification |

## E — Independent modules

| ID | Requirement | Evidence | Disposition |
|---|---|---|---|
| CA01 | Repository identity. | R | Git inspection |
| CA02 | Feature branch verification. | R | Git inspection |
| CA03 | Previous milestone ancestry. | R | Git inspection |
| CA04 | F15 recovery preservation. | R | Git inspection |
| CA05 | Changed-file scope. | R | Git inspection |
| CA06 | Canonical table inventory. | A | Review |
| CA07 | Canonical API inventory. | A | Review |
| CA08 | Canonical event inventory. | A | Review |
| CA09 | Approved architecture decision reconciliation. | A | Review |
| CA10 | Future milestone isolation. | A | Review |
| CA11 | Authenticated participant identity. | H | Review |
| CA12 | Current account eligibility. | H | Review |
| CA13 | Hunter role authorization. | H | Review |
| CA14 | Selected role requirements. | H | Review |
| CA15 | Onboarding requirements. | H | Review |
| CA16 | Operator isolation. | H | Review |
| CA17 | Sponsor conflict restrictions. | I | Review |
| CA18 | Funding participant conflict restrictions. | I | Review |
| CA19 | Consenting maintainer conflict restrictions. | I | Review |
| CA20 | Transaction-boundary eligibility revalidation. | Q | Review |
| CA21 | Provisional active claim allowance. | G | Review |
| CA22 | Effective active claim counting. | G | Review |
| CA23 | Global outstanding reservation allowance. | G | Review |
| CA24 | Mutual exclusion of claims and reservations. | G | Review |
| CA25 | Cross-bounty participant coordination. | G | Review |
| CA26 | Concurrent direct claim creation. | G | Review |
| CA27 | Concurrent reservation promotion. | G | Review |
| CA28 | Direct claim versus reservation promotion. | G | Review |
| CA29 | Reservation acceptance versus competing commitment. | G | Review |
| CA30 | Effective expiration and commitment restoration. | E | Review |
| CA31 | Exclusive Assignment capacity. | L | Review |
| CA32 | Limited Competition capacity. | L | Review |
| CA33 | Immutable competition mode. | L | Review |
| CA34 | Immutable approved capacity. | L | Review |
| CA35 | Open Race registration. | O | Review |
| CA36 | Open Race zero-reserved-slot semantics. | O | Review |
| CA37 | Duplicate live claim prevention. | L | Review |
| CA38 | Reserved offer capacity. | L | Review |
| CA39 | Accepted reservation capacity conversion. | L | Review |
| CA40 | Concurrent capacity allocation. | L | Review |
| CA41 | Queue enrollment authorization. | F | Review |
| CA42 | Queue membership uniqueness. | F | Review |
| CA43 | Authoritative ticket generation. | F | Review |
| CA44 | Deterministic FIFO ordering. | F | Review |
| CA45 | Direct claim bypass prevention. | F | Review |
| CA46 | Queue head eligibility. | F | Review |
| CA47 | Temporarily blocked head preservation. | F | Review |
| CA48 | Voluntary queue departure. | F | Review |
| CA49 | Re-entry and fresh ticket assignment. | F | Review |
| CA50 | Deadline-ended waiting history. | E | Review |
| CA51 | Reservation promotion. | F | Review |
| CA52 | Reservation ownership. | T | Review |
| CA53 | Reservation acceptance authorization. | T | Review |
| CA54 | Exact 24-hour expiration semantics. | E | Review |
| CA55 | Bounty deadline truncation. | E | Review |
| CA56 | Exact expiration boundary. | E | Review |
| CA57 | Atomic acceptance and claim creation. | T | Review |
| CA58 | Voluntary reservation departure. | T | Review |
| CA59 | Claim withdrawal and expiration. | E | Review |
| CA60 | Historical commitment preservation. | E | Review |
| CA61 | Authoritative bounty activation. | P | Review |
| CA62 | Repository eligibility. | P | Review |
| CA63 | Repository transfer restrictions. | P | Review |
| CA64 | Installation authorization loss. | P | Review |
| CA65 | Current issue eligibility. | P | Review |
| CA66 | Financial quarantine enforcement. | P | Review |
| CA67 | Financial quarantine concurrency. | P | Review |
| CA68 | Existing commitment preservation under restriction. | P | Review |
| CA69 | Bounty pause and closure. | P | Review |
| CA70 | Financial and contribution domain isolation. | A | Review |
| CA71 | Migration installation. | M | Review |
| CA72 | Populated database upgrade. | M | Review |
| CA73 | Historical migration checksums. | M | Review |
| CA74 | Database constraints and indexes. | M | Review |
| CA75 | Runtime database privileges. | M | Review |
| CA76 | Cross-domain lock ordering. | Q | Review |
| CA77 | Transaction rollback. | T | Review |
| CA78 | Semantic idempotency. | T | Review |
| CA79 | Audit and outbox atomicity. | T | Review |
| CA80 | Restart durability. | W | Review |
| CA81 | Bounded lifecycle processing. | W | Review |
| CA82 | Worker projection correctness. | W | Review |
| CA83 | Concurrent worker coordination. | W | Review |
| CA84 | Interrupted processing recovery. | W | Review |
| CA85 | Blocked queue processing behavior. | W | Review |
| CA86 | Marketplace availability precedence. | V | Review |
| CA87 | Participant count accuracy. | V | Review |
| CA88 | Private queue and work projections. | U | Review |
| CA89 | Conditional eligibility responses. | U | Review |
| CA90 | Representative query performance. | B | Measured |
| CA91 | Original engineering module reconciliation. | A | Review |
| CA92 | Original verification scenario reconciliation. | A | Review |
| CA93 | Supplemental architecture verification reconciliation. | A | Review |
| CA94 | Independent final verification scenarios. | A | Review |
| CA95 | Complete backend regression. | B | Measured |
| CA96 | Complete frontend regression. | B | Measured |
| CA97 | Historical intermittent test investigation. | J | Tracked |
| CA98 | Documentation and architecture handoff. | A | Review |
| CA99 | Final changed-file and credential inspection. | Z | Git inspection |
| CA100 | Final local commit qualification. | Z | Git inspection |

## F — Engineering modules

| ID | Requirement | Evidence | Disposition |
|---|---|---|---|
| CQ01 | Repository integrity verification. | R | Git inspection |
| CQ02 | Canonical architecture reconciliation. | A | Review |
| CQ03 | Competition domain ownership. | A | Review |
| CQ04 | Canonical persistence reconciliation. | A | Review |
| CQ05 | Claim identity architecture. | M | Review |
| CQ06 | Queue identity architecture. | M | Review |
| CQ07 | Reservation identity architecture. | M | Review |
| CQ08 | Lifecycle transition architecture. | M | Review |
| CQ09 | Participant authentication. | H | Review |
| CQ10 | Participant role authorization. | H | Review |
| CQ11 | Active account eligibility. | H | Review |
| CQ12 | Onboarding eligibility. | H | Review |
| CQ13 | Sponsor conflict restrictions. | I | Review |
| CQ14 | Maintainer conflict restrictions. | I | Review |
| CQ15 | Existing commitment verification. | G | Review |
| CQ16 | Reputation evidence integration. | G | Review |
| CQ17 | Claim-limit policy enforcement. | G | Review |
| CQ18 | Participant eligibility revalidation. | G | Review |
| CQ19 | Authoritative bounty identity. | P | Review |
| CQ20 | Active bounty lifecycle verification. | P | Review |
| CQ21 | Current repository eligibility. | P | Review |
| CQ22 | Current issue eligibility. | P | Review |
| CQ23 | Funding activation verification. | P | Review |
| CQ24 | Financial operational hold awareness. | P | Review |
| CQ25 | Financial quarantine enforcement. | P | Review |
| CQ26 | Bounty deadline verification. | P | Review |
| CQ27 | Exclusive Assignment policy. | L | Review |
| CQ28 | Exclusive slot allocation. | L | Review |
| CQ29 | Limited Competition policy. | L | Review |
| CQ30 | Limited slot allocation. | L | Review |
| CQ31 | Open Race policy. | O | Review |
| CQ32 | Open Race participation. | O | Review |
| CQ33 | Immutable competition mode enforcement. | L | Review |
| CQ34 | Authoritative capacity calculation. | L | Review |
| CQ35 | Duplicate commitment prevention. | L | Review |
| CQ36 | Concurrent capacity allocation. | L | Review |
| CQ37 | Queue enrollment authorization. | F | Review |
| CQ38 | Queue membership uniqueness. | F | Review |
| CQ39 | FIFO ordering. | F | Review |
| CQ40 | Deterministic queue tie-breaking. | F | Review |
| CQ41 | Queue position projection. | F | Review |
| CQ42 | Queue promotion eligibility. | F | Review |
| CQ43 | Atomic reservation promotion. | F | Review |
| CQ44 | Promoted reservation acceptance. | T | Review |
| CQ45 | Reservation expiration. | E | Review |
| CQ46 | Queue withdrawal. | F | Review |
| CQ47 | Queue re-entry policy. | F | Review |
| CQ48 | Queue consistency under concurrency. | F | Review |
| CQ49 | Claim lifecycle enforcement. | E | Review |
| CQ50 | Approved claim withdrawal. | E | Review |
| CQ51 | Approved claim expiration. | E | Review |
| CQ52 | Capacity release. | E | Review |
| CQ53 | Existing commitment preservation. | E | Review |
| CQ54 | Participant suspension handling. | P | Review |
| CQ55 | Repository authority loss handling. | P | Review |
| CQ56 | Bounty pause and closure handling. | P | Review |
| CQ57 | Deadline boundary handling. | E | Review |
| CQ58 | Background lifecycle processing. | W | Review |
| CQ59 | Authoritative marketplace availability. | V | Review |
| CQ60 | Competition participant counts. | V | Review |
| CQ61 | Reserved capacity projection. | V | Review |
| CQ62 | Queue availability projection. | V | Review |
| CQ63 | Participant-specific commitment projection. | U | Review |
| CQ64 | Private queue information protection. | U | Review |
| CQ65 | Transaction atomicity. | T | Review |
| CQ66 | Semantic idempotency. | T | Review |
| CQ67 | Audit attribution. | T | Review |
| CQ68 | Transactional outbox integration. | T | Review |
| CQ69 | Native PostgreSQL verification. | B | Measured |
| CQ70 | Complete regression verification. | B | Measured |
| CQ71 | Documentation and B11 handoff. | A | Review |
| CQ72 | Final implementation qualification. | Z | Git inspection |

## G — Original scenarios

| ID | Requirement | Evidence | Disposition |
|---|---|---|---|
| S01 | Canonical B10 operations are reconciled. | A | Review |
| S02 | Canonical B10 persistence ownership is preserved. | A | Review |
| S03 | Stable claim identities are preserved. | M | Review |
| S04 | Stable queue identities are preserved. | M | Review |
| S05 | Stable reservation identities are preserved. | M | Review |
| S06 | Unsupported lifecycle transitions are rejected. | T | Review |
| S07 | Marketplace visibility does not establish claim authorization. | A | Review |
| S08 | Claim creation does not establish technical acceptance. | A | Review |
| S09 | Claim creation does not establish financial entitlement. | A | Review |
| S10 | B10 does not introduce winner resolution or payouts. | A | Review |
| S11 | Eligible authenticated participant can establish an approved commitment. | H | Native |
| S12 | Unauthenticated participant is denied. | H | Review |
| S13 | Inactive participant is denied new commitments. | H | Review |
| S14 | Incomplete onboarding follows approved eligibility rules. | H | Review |
| S15 | Unsupported participant role is denied. | H | Review |
| S16 | Participant identity cannot be substituted through request data. | H | Review |
| S17 | Operator identity cannot establish participant claims. | H | Review |
| S18 | Sponsor participation follows approved conflict policy. | I | Native |
| S19 | Maintainer participation follows approved conflict policy. | I | Native |
| S20 | Participant eligibility is revalidated at the transaction boundary. | Q | Review |
| S21 | Unrated participant follows approved provisional limits. | G | Review |
| S22 | Authoritative commitment count is accurate. | G | Review |
| S23 | Participant claim limit is enforced. | G | Native |
| S24 | Concurrent claims across different bounties preserve participant limits. | G | Native |
| S25 | Waiting queue entries follow approved commitment-counting policy. | G | Native |
| S26 | Promoted reservations follow approved commitment-counting policy. | G | Native |
| S27 | Expired commitments follow approved counting policy. | G | Native |
| S28 | Withdrawn commitments follow approved counting policy. | G | Native |
| S29 | Practice achievements do not establish professional reputation. | G | Review |
| S30 | Missing reputation evidence is not fabricated. | G | Review |
| S31 | Eligible active bounty supports approved participation. | P | Native |
| S32 | Approved proposal without activation cannot establish a claim. | P | Review |
| S33 | Confirmed funding without activation cannot establish a claim. | P | Review |
| S34 | Paused bounty follows approved new-commitment restrictions. | P | Native |
| S35 | Closed bounty follows approved new-commitment restrictions. | P | Native |
| S36 | Expired bounty follows approved deadline restrictions. | P | Review |
| S37 | Restricted repository prevents unauthorized new commitments. | P | Review |
| S38 | Repository transfer restrictions remain enforceable. | P | Review |
| S39 | Installation authorization loss follows approved eligibility rules. | P | Review |
| S40 | Current financial restrictions are independently evaluated. | P | Review |
| S41 | First eligible participant receives the approved exclusive slot. | L | Native |
| S42 | Exclusive capacity cannot exceed one. | L | Review |
| S43 | Concurrent exclusive allocation preserves capacity. | L | Native |
| S44 | Duplicate participant claim follows approved rejection behavior. | L | Review |
| S45 | Full exclusive capacity follows approved queue policy. | L | Review |
| S46 | Approved release restores applicable capacity. | L | Review |
| S47 | Historical exclusive claims remain preserved. | L | Review |
| S48 | Exclusive mode cannot be modified by participant commands. | L | Review |
| S49 | Approved capacity of two is enforced. | L | Native |
| S50 | Approved capacity of five is enforced. | L | Review |
| S51 | Intermediate approved capacities are enforced. | L | Review |
| S52 | Concurrent allocation cannot exceed approved capacity. | L | Native |
| S53 | Occupied capacity is accurately calculated. | L | Review |
| S54 | Promoted reservations affect capacity according to approved policy. | L | Review |
| S55 | Full capacity follows approved queue policy. | L | Review |
| S56 | Approved release restores applicable capacity. | L | Review |
| S57 | Open Race preserves zero reserved slots. | O | Native |
| S58 | Open Race supports approved participation semantics. | O | Review |
| S59 | Open Race does not allocate exclusive capacity. | O | Review |
| S60 | Open Race follows approved participant commitment limits. | O | Native |
| S61 | Open Race follows approved duplicate participation rules. | O | Review |
| S62 | Open Race does not create unsupported waiting queues. | O | Native |
| S63 | Open Race follows approved deadline restrictions. | O | Review |
| S64 | Open Race participation does not guarantee financial entitlement. | O | Review |
| S65 | Eligible participant can join an approved waiting queue. | F | Review |
| S66 | Duplicate queue enrollment is prevented. | F | Review |
| S67 | Queue ordering follows FIFO. | F | Native |
| S68 | Equal ordering values use deterministic tie-breaking. | F | Review |
| S69 | Queue position follows authoritative ordering. | F | Review |
| S70 | Client-provided priority cannot alter queue order. | F | Review |
| S71 | Queue withdrawal follows approved lifecycle. | F | Native |
| S72 | Queue re-entry follows approved lifecycle. | F | Native |
| S73 | Ineligible waiting participant follows approved fairness policy. | F | Review |
| S74 | Concurrent queue enrollment preserves authoritative ordering. | F | Native |
| S75 | Available capacity triggers approved promotion behavior. | F | Review |
| S76 | Promotion follows authoritative FIFO policy. | F | Review |
| S77 | Promotion revalidates participant eligibility. | F | Review |
| S78 | Promotion revalidates current bounty eligibility. | F | Review |
| S79 | Concurrent promotion cannot over-allocate capacity. | W | Native |
| S80 | Reservation acceptance follows approved authorization. | T | Native |
| S81 | Reservation acceptance preserves immutable identity. | T | Review |
| S82 | Reservation expiration follows approved 24-hour semantics. | E | Review |
| S83 | Exact expiration boundary is enforced. | E | Review |
| S84 | Expiration releases applicable capacity exactly once. | E | Native |
| S85 | Repeated promotion processing does not duplicate reservations. | W | Native |
| S86 | Controlled restart preserves promotion and reservation evidence. | W | Native |
| S87 | Financial quarantine prevents unauthorized new claims. | P | Native |
| S88 | Financial quarantine prevents unauthorized new queue enrollment. | P | Native |
| S89 | Financial quarantine prevents unauthorized new reservations. | P | Native |
| S90 | Existing reservation acceptance follows approved quarantine policy. | P | Native |
| S91 | Existing active claims remain historically preserved. | P | Native |
| S92 | Financial quarantine does not automatically reverse accounting. | P | Review |
| S93 | Financial quarantine does not automatically cancel existing commitments. | P | Review |
| S94 | Unrelated bounties remain unaffected. | P | Review |
| S95 | Repository eligibility changes preserve historical evidence. | P | Review |
| S96 | Participant suspension preserves historical evidence. | P | Review |
| S97 | Marketplace availability uses authoritative capacity evidence. | V | Review |
| S98 | Exclusive Assignment availability follows actual capacity. | V | Review |
| S99 | Limited Competition availability follows actual capacity. | V | Review |
| S100 | Open Race availability follows approved semantics. | V | Review |
| S101 | Restricted availability takes approved precedence. | V | Review |
| S102 | Public projections exclude private participant information. | V | Review |
| S103 | Participant-specific queue information remains owner-authorized. | U | Native |
| S104 | Closed-bounty marketplace re-entry remains prohibited. | V | Review |
| S105 | Semantic idempotency prevents duplicate commitment effects. | T | Native |
| S106 | Transaction rollback preserves capacity and queue consistency. | T | Native |
| S107 | Audit and outbox evidence corresponds to committed effects. | T | Native |
| S108 | Controlled restart preserves authoritative competition evidence. | W | Native |
| S109 | Complete previous backend regression passes. | B | Measured |
| S110 | Complete frontend regression and all ten F14 scenarios pass. | B | Measured |

## H — Supplemental decisions

| ID | Requirement | Evidence | Disposition |
|---|---|---|---|
| D1001 | Active Hunter authorization is independently enforced. | D1 / H | Review |
| D1002 | Selected role requirements are enforced for protected participation. | D1 / H | Review |
| D1003 | Universal provisional one-claim limit is authoritative. | D1 / G | Review |
| D1004 | Exclusive, Limited and Open Race claims count equally. | D1 / G | Review |
| D1005 | Concurrent claims across different bounties preserve participant limits. | D1 / G | Native |
| D1006 | Waiting membership does not consume active claim allowance. | D1 / G | Review |
| D1007 | Offered reservations do not consume active claim allowance. | D1 / G | Review |
| D1008 | Reservation acceptance independently rechecks participant allowance. | D1 / G | Review |
| D1009 | Historical terminal claims do not consume active claim allowance. | D1 / G | Review |
| D1010 | Missing professional reputation is not fabricated. | D1 / G | Review |
| D1011 | Original proposal sponsor is excluded. | D2 / I | Native |
| D1012 | Authoritative funding participant is excluded. | D2 / I | Review |
| D1013 | Proposal owner is excluded. | D2 / I | Review |
| D1014 | Consenting maintainer is excluded. | D2 / I | Native |
| D1015 | Role switching does not bypass historical conflicts. | D2 / I | Review |
| D1016 | Mutable display identities do not erase conflicts. | D2 / I | Review |
| D1017 | Unrelated repository administrators remain independently eligible. | D2 / I | Review |
| D1018 | Organization membership alone does not establish a prohibited conflict. | D2 / I | Review |
| D1019 | Administrative identity cannot establish participant commitments. | D2 / H | Review |
| D1020 | Future independent technical review remains mandatory. | D2 / D | Approved deferral |
| D1021 | Explicit participation creates an authoritative claim. | D3 / O | Review |
| D1022 | Open Race consumes participant claim allowance. | D3 / O | Review |
| D1023 | Open Race allocates zero reserved seats. | D3 / O | Review |
| D1024 | Independent eligible participants can register concurrently. | D3 / O | Review |
| D1025 | Duplicate live participation is rejected. | D3 / O | Review |
| D1026 | Open Race queue enrollment is rejected. | D3 / O | Native |
| D1027 | Open Race reservation promotion is unavailable. | D3 / O | Review |
| D1028 | Historical participation identity remains preserved. | D3 / O | Review |
| D1029 | Re-entry follows approved identity and eligibility requirements. | D3 / O | Review |
| D1030 | Open Race participation establishes no financial entitlement. | D3 / O | Review |
| D1031 | Queue enrollment is restricted to applicable competition modes. | D4 / F | Review |
| D1032 | Existing waiting participants receive applicable FIFO priority. | D4 / F | Review |
| D1033 | Direct claims cannot bypass authoritative queue priority. | D4 / F | Review |
| D1034 | Queue tickets are immutable and server-generated. | D4 / F | Review |
| D1035 | Concurrent enrollment preserves deterministic ordering. | D4 / F | Native |
| D1036 | One live queue entry per participant per bounty is enforced. | D4 / F | Review |
| D1037 | Temporarily ineligible queue heads remain preserved. | D4 / F | Native |
| D1038 | Ineligible heads are not silently skipped. | D4 / F | Review |
| D1039 | Voluntary departure preserves historical evidence. | D4 / F | Review |
| D1040 | Re-entry establishes a new ticket at the tail. | D4 / F | Review |
| D1041 | The reservation window begins at promotion. | D5 / E | Review |
| D1042 | Waiting membership has no 24-hour expiration. | D5 / E | Review |
| D1043 | Reservation expiration is bounded by the bounty deadline. | D5 / E | Native |
| D1044 | Acceptance before expiration requires current eligibility. | D5 / T | Review |
| D1045 | Acceptance exactly at expiration is rejected. | D5 / E | Review |
| D1046 | Acceptance after expiration is rejected. | D5 / E | Native |
| D1047 | Valid outstanding offers consume applicable reserved capacity. | D5 / L | Review |
| D1048 | Acceptance creates one distinct authoritative claim. | D5 / T | Review |
| D1049 | Accepted offers and associated claims are not double-counted. | D5 / T | Native |
| D1050 | Financial quarantine prevents prohibited reservation acceptance. | D5 / P | Native |
| D1051 | Deadline-based claim expiration follows authoritative time. | D6 / E | Review |
| D1052 | Unsupported inactivity expiration remains deferred. | D6 / D | Approved deferral |
| D1053 | Unsupported inactivity warning delivery remains deferred. | D6 / D | Approved deferral |
| D1054 | Authorized withdrawal releases applicable capacity once. | D6 / E | Review |
| D1055 | Financial restriction does not erase historical claims. | D6 / P | Review |
| D1056 | Repository restriction does not erase historical claims. | D6 / P | Review |
| D1057 | Participant suspension does not erase historical claims. | D6 / P | Review |
| D1058 | Bounty closure preserves historical commitment evidence. | D6 / P | Review |
| D1059 | Deadline-ended waiting entries become non-actionable without unauthorized transitions. | D6 / E | Review |
| D1060 | Delayed processing cannot extend authoritative deadlines. | D6 / E | Review |
| D1061 | Cross-domain coordination preserves finalized financial restrictions. | D7 / Q | Review |
| D1062 | Participant-wide commitment checks remain transactionally consistent. | D7 / G | Review |
| D1063 | Concurrent allocation cannot exceed reserved capacity. | D7 / G | Review |
| D1064 | Concurrent promotion cannot duplicate reservations. | D7 / G | Native |
| D1065 | Concurrent acceptance and expiration preserve a valid authoritative outcome. | D7 / E | Review |
| D1066 | Repeated expiration processing cannot release capacity twice. | D7 / E | Review |
| D1067 | Interrupted processing remains recoverable. | D7 / W | Review |
| D1068 | Controlled restart preserves competition evidence. | D7 / W | Review |
| D1069 | Transaction rollback preserves claims, queues and capacity. | D7 / T | Native |
| D1070 | Blocked queues do not cause uncontrolled repeated processing. | D7 / W | Review |
| D1071 | Marketplace availability follows approved precedence. | D8 / V | Review |
| D1072 | Financial restrictions take precedence over unrestricted capacity. | D8 / V | Review |
| D1073 | Expired competition cannot appear actionable. | D8 / V | Review |
| D1074 | Open Race availability remains independent of reserved seats. | D8 / V | Review |
| D1075 | Participant counts remain distinct from occupied reserved capacity. | D8 / V | Review |
| D1076 | Public projections protect participant confidentiality. | D8 / V | Review |
| D1077 | Private queue and work projections enforce ownership. | D8 / U | Native |
| D1078 | Conditional participation commands revalidate authoritative eligibility. | D8 / T | Review |
| D1079 | Historical closed-bounty marketplace suppression remains intact. | D8 / V | Review |
| D1080 | Canonical tables, API operations, events and future milestone boundaries remain preserved. | D8 / A | Review |
| D1081 | One participant cannot accumulate simultaneous valid reservations. | D9 / G | Native |
| D1082 | Concurrent promotions across different bounties preserve the global reservation limit. | D9 / G | Native |
| D1083 | Waiting memberships remain unrestricted across independently eligible bounties. | D9 / G | Native |
| D1084 | An outstanding reservation prevents an incompatible direct claim. | D9 / G | Native |
| D1085 | Acceptance atomically converts the reserved commitment into an active claim. | D9 / G | Native |
| D1086 | Voluntary departure releases reservation capacity exactly once. | D9 / E | Native |
| D1087 | Expiration restores eligibility without depending on delayed worker execution. | D9 / E | Native |
| D1088 | Blocked queue heads retain their original FIFO priority. | D9 / F | Native |
| D1089 | Financial quarantine cannot be bypassed through reservation release or replacement. | D9 / P | Review |
| D1090 | Controlled restart preserves reservation restrictions and historical evidence. | D9 / W | Review |
| D1091 | Concurrent direct claim creation and queue promotion across different bounties cannot establish incompatible commitments. | D9 / G | Native |
| D1092 | An existing active claim prevents promotion against every other bounty. | D9 / G | Native |
| D1093 | An outstanding reservation prevents incompatible Open Race participation. | D9 / G | Native |
| D1094 | Reservation acceptance and concurrent direct claim creation preserve the mutually exclusive commitment invariant. | D9 / G | Native |
| D1095 | Reservation acceptance and concurrent promotion cannot establish an active claim alongside another valid offer. | D9 / G | Native |
| D1096 | Effectively expired offers cannot indefinitely block participant eligibility. | D9 / E | Native |
| D1097 | Concurrent expiration and replacement allocation preserve capacity without duplicate release. | D9 / E | Native |
| D1098 | Failed acceptance rolls back claim creation, reservation transition and associated audit or outbox effects. | D9 / T | Native |
| D1099 | Reservation-related eligibility responses do not disclose unauthorized cross-bounty information. | D9 / U | Review |
| D1100 | Cross-bounty reservation restrictions preserve every previously approved D1–D8 policy. | D9 / A | Review |

## I — Independent scenarios

| ID | Requirement | Evidence | Disposition |
|---|---|---|---|
| AV01 | Concurrent claims across different bounties preserve the global active claim limit. | G | Native |
| AV02 | Concurrent promotions across different bounties preserve the global offer limit. | G | Native |
| AV03 | Concurrent direct claim and promotion preserve mutual exclusion. | G | Native |
| AV04 | Active claim prevents an incompatible offer. | G | Native |
| AV05 | Valid offer prevents an incompatible direct claim. | G | Native |
| AV06 | Valid offer prevents incompatible Open Race participation. | G | Native |
| AV07 | Acceptance converts the commitment without an intermediate inconsistent committed state. | T | Native |
| AV08 | Failed acceptance preserves the original reservation. | T | Native |
| AV09 | Waiting memberships do not consume commitment allowance. | G | Native |
| AV10 | Historical terminal commitments do not consume current allowance. | G | Native |
| AV11 | Concurrent Exclusive Assignment participation preserves capacity. | L | Native |
| AV12 | Concurrent Limited Competition participation preserves capacity. | L | Native |
| AV13 | Offered reservations consume applicable reserved seats. | L | Native |
| AV14 | Accepted offers and claims are not double-counted. | L | Native |
| AV15 | Open Race allocates zero reserved seats. | O | Review |
| AV16 | Withdrawal restores applicable capacity once. | L | Native |
| AV17 | Reservation departure restores applicable capacity once. | L | Native |
| AV18 | Expiration restores applicable capacity once. | E | Native |
| AV19 | Repeated lifecycle processing preserves committed state. | W | Native |
| AV20 | Historical claim and queue identities remain preserved. | M | Review |
| AV21 | Acceptance before expiration follows current authorization. | T | Native |
| AV22 | Acceptance exactly at expiration is rejected. | E | Native |
| AV23 | Acceptance after expiration is rejected. | E | Native |
| AV24 | Reservation expiration never exceeds the bounty deadline. | E | Native |
| AV25 | Delayed offer expiration does not indefinitely block participant eligibility. | E | Native |
| AV26 | Delayed claim expiration does not indefinitely block participant eligibility. | E | Native |
| AV27 | Replacement allocation after effective expiration preserves consistency. | E | Native |
| AV28 | Concurrent expiration and acceptance preserve a valid outcome. | E | Native |
| AV29 | Deadline-ended waiting entries remain historical and non-actionable. | E | Native |
| AV30 | Authoritative deadline checks remain valid after coordination lock acquisition. | E | Review |
| AV31 | Concurrent enrollment preserves authoritative ticket ordering. | F | Native |
| AV32 | Direct claims cannot bypass applicable waiting priority. | F | Native |
| AV33 | Temporarily ineligible queue heads retain their original position. | F | Native |
| AV34 | Active claims can temporarily block queue-head promotion. | F | Native |
| AV35 | Cross-bounty offers can temporarily block queue-head promotion. | F | Review |
| AV36 | Blocked heads are not silently removed or skipped. | F | Native |
| AV37 | Voluntary departure preserves historical evidence. | F | Native |
| AV38 | Re-entry establishes a new queue identity and ticket. | F | Native |
| AV39 | Blocked queues receive bounded worker processing. | W | Review |
| AV40 | Open Race does not support unauthorized waiting queues. | O | Native |
| AV41 | Financial quarantine established first prevents prohibited new commitments. | P | Native |
| AV42 | A previously committed valid claim remains historically preserved after quarantine. | P | Native |
| AV43 | Financial quarantine prevents prohibited queue enrollment. | P | Native |
| AV44 | Financial quarantine prevents prohibited promotion. | P | Native |
| AV45 | Financial quarantine prevents prohibited acceptance. | P | Native |
| AV46 | Reservation release does not remove financial quarantine. | P | Native |
| AV47 | Repository restriction prevents unauthorized new commitments. | P | Review |
| AV48 | Existing commitments remain preserved after repository restriction. | P | Review |
| AV49 | Bounty pause and closure preserve approved lifecycle boundaries. | P | Native |
| AV50 | B10 creates no unauthorized financial effects. | P | Native |
| AV51 | Current Hunter authorization remains authoritative. | H | Native |
| AV52 | Historical sponsor conflicts remain enforceable. | I | Native |
| AV53 | Historical funding participant conflicts remain enforceable. | I | Native |
| AV54 | Historical consenting maintainer conflicts remain enforceable. | I | Native |
| AV55 | Operator identity cannot establish participant commitments. | H | Review |
| AV56 | Ownership restrictions protect claim release. | T | Native |
| AV57 | Ownership restrictions protect reservation acceptance and departure. | T | Native |
| AV58 | Cross-bounty restriction responses preserve confidentiality. | U | Review |
| AV59 | Public marketplace responses exclude private participant identities. | U | Review |
| AV60 | Stale conditional eligibility evidence cannot authorize a prohibited commitment. | T | Native |
| AV61 | Controlled rollback preserves claim and reservation consistency. | T | Native |
| AV62 | Controlled rollback preserves audit and outbox consistency. | T | Native |
| AV63 | Semantic replay does not create duplicate claims. | T | Native |
| AV64 | Semantic replay does not create duplicate reservations. | T | Native |
| AV65 | Concurrent workers cannot allocate incompatible offers. | W | Native |
| AV66 | Controlled restart preserves outstanding reservation restrictions. | W | Native |
| AV67 | Controlled restart preserves historical claim evidence. | W | Native |
| AV68 | Worker projection returns the required authoritative fields. | W | Native |
| AV69 | Interrupted lifecycle processing remains recoverable within approved guarantees. | W | Native |
| AV70 | Cross-domain coordination preserves consistent transaction ordering. | Q | Review |
| AV71 | Marketplace availability follows approved precedence. | V | Native |
| AV72 | Public availability remains independent of participant-specific allowance. | V | Review |
| AV73 | Closed-bounty marketplace re-entry remains prohibited. | V | Native |
| AV74 | Learning and practice remain financially isolated. | A | Review |
| AV75 | B11 submission and review functionality remains deferred. | D | Approved deferral |
| AV76 | B12 winner resolution and settlement remain deferred. | D | Approved deferral |
| AV77 | B13 professional reputation remains deferred. | D | Approved deferral |
| AV78 | Canonical table, API and event boundaries remain preserved. | A | Review |
| AV79 | All previous backend regression requirements remain preserved. | B | Native |
| AV80 | All frontend regression tests and ten F14 integration scenarios pass. | B | Node regression |

## J — Authorization and conflicts

ParticipantFilter enforces participant session, origin and CSRF for writes. PostgresCompetition.hunter requires active status, selected Hunter role and current membership. The actor function locks the account, role and live session and checks both expirations before effects. The body admits only action and edition. The reviewer and sponsor remain excluded after switching to Hunter. B08 authorizes funding only by that sponsor. Role membership elsewhere does not impose an organization-wide exclusion. Operators have a separate authentication path. Withdrawal and departure target the caller's own live record without requiring new-allocation eligibility. Suspension still prevents participation commands.

## K — Global commitment invariant

For each Hunter, active paid claims plus valid offers must be at most one. All three modes pass through competition_transition. The transaction advisory key depends on the Hunter alone. That serializes allocation across different issues. The refreshed snapshot counts claims with a future deadline and offers with a future expiry. Waiting does not count. Acceptance changes the offer state before the final busy check and insert in the same transaction. A failure rolls back both. A stale worker cannot allocate past the lock-time check. The guarded write path enforces this time-dependent invariant. Administrative owner writes remain outside the application trust boundary.

## L — Modes and capacity

Exclusive has one place. Limited reads two to five from approved terms. The server derives the mode and capacity from the proposal, never the caller. The issue and bounty row locks serialize competing occupants. For capped modes occupied places equal effective paid claims plus unexpired offers. Acceptance converts one to the other. An Open Race has no reserved places and rejects join. It still requires registration and a free personal allowance. The reserved submitted state conservatively counts pending future rules. No B10 command enters it.

## M — FIFO and waiting

A generated bigint ticket and unique bounty/ticket pair break timestamp ties. Live partial indexes reject duplicate memberships. The worker selects the first waiting ticket per bounty before checking eligibility and never selects a follower to bypass a blocked head. A caller cannot bypass either a waiting ticket or a valid offer through direct claim. Re-entry follows a terminal row and gets a new ticket. A blocked head can idle seats indefinitely by approved policy. A scan considers at most one promotion candidate per bounty. Busy heads are excluded before the 32-job limit.

## N — Offer acceptance and expiration

The allocator takes database time after acquiring the locks. A single captured time determines eligibility and both offer timestamps. The upper bound is the earlier of 24 hours from promotion and the bounty deadline. At equality the strict greater-than predicate fails. ExclusiveBoundary probes one microsecond before and exactly at the bound using the SQL helper. This is a deterministic predicate check, not a claim of microsecond HTTP scheduling. LogicalExpiration also tests stale acceptance after expiry, including concurrent cleanup. A valid acceptance creates a distinct claim linked by offer, bounty and participant. No worker auto-accepts.

## O — Historical commitments

Physical state is retained until an authorized transition. Effective history and filters now agree with eligibility at deadline. Ended waiting entries keep their original state, deadline and identity without an actionable position. No seven-day inactivity rule, automatic rejection or deletion. Existing commitments survive paused, closed, disputed and restricted conditions. Owner release remains possible when the account and live commitment permit it.

## P — Financial and repository restrictions

V0018 finance_delivery and finance_step lock proposal, then issue, then funding. B10 takes the same issue before bounty and never requests an exclusive proposal lock. If the dispute commits first, the next allocation sees disputed_issue and fails. If a commitment commits first, quarantine preserves the row. Quarantine tests cover both a later hold and new attempts under that hold. OpenRaceVersusDispute races the two transactions and checks the resulting occupancy. B10 never writes funding, posting, journal, ledger or settlement state. Repository joins recheck installation, pinned reviewer, matching admin grant and authority period, public status, uncertainty and freshness. No live provider calls occur under these locks.

## Q — Transaction ordering

B01 uses READ COMMITTED, a ten-second transaction timeout, two-second local lock timeout and five-second statement timeout. Actor authorization precedes receipt acquisition. User allocation and worker transitions share the participant key, issue, bounty and authority locking order. The signed eligibility tag covers the participant, bounty and observed snapshot. Locks precede the refreshed decision. Losers receive stale or domain denial. Read snapshots and job discovery cannot authorize writes. The B01 boundedLockTimeout test intentionally exercises command receipt contention. That timeout is distinct from the B05 latch failure.

## R — Persistence and upgrade

V0020 adds only claim and queue_entry. The composite references, live partial indexes, version checks and table privilege restrictions complement transition checks. Runtime startup checks 20 migration versions and protected columns. verify.sql checks table grants. SECURITY DEFINER functions set a fixed search path and enforce the capability. Helper functions are revoked from PUBLIC. Historical SQL stays unchanged. The populated rehearsal now applies V0020 in its rollback-only transaction and checks earlier financial and source snapshots, two existing postings and empty new tables. Fresh and incremental Flyway histories are verified separately.

## S — Atomic evidence and replay

PostgresCommands scopes the key by principal and operation including resource. The digest binds edition and conditional tag. A replay checks authority again and resolves the existing reference, with no second effect. A changed digest conflicts. Response reconstruction can reflect later state. A successful user operation shares the receipt UUID with its audit event. Its audit outbox row and versioned domain events commit in the same transaction. Worker audit records use WORKER and SCHEDULED. Neither notification delivery nor exactly-once external processing is asserted. Failure injection compares durable snapshots including receipts, domain events and audit. The final database checks compare event counts against aggregate versions and user receipts against audit and outbox records.

## T — Worker processing and restart

The original worker CTE carried a fifth ordering field through SELECT * into a four-column result. PostgreSQL rejected that result. V0020 now projects hunter_id, bounty_id, task and id explicitly and retains timestamp and ID ordering. The JDBC decoder reads those four columns. Every synthetic sweep exercises this path. Commands revalidate candidates under lock and process one transition per worker transaction. Failure can end a pass. Pending records survive for the next scan. No background work is enabled by default. The optional fixed delay is 60 seconds. A clean PostgreSQL stop/start compares durable state including outstanding offer commitment checks. This does not simulate power loss or a production high-availability failover.

## U — Marketplace and confidentiality

B09 first gates repository visibility. For a visible funded row, restrictions precede expiry, then open availability, queue priority or full queue-enabled capacity, Limited when one direct place remains, and Available otherwise. Full requires a capped mode without enrollment, which is currently absent. Unknown is not fabricated for authoritative empty capacity. Missing visibility cannot be recovered by requesting detail. Public counts exclude offers, identities, funding internals and personal allowances. Owner queue views contain rank, state and own. Work is caller-scoped. Eligibility exposes a generic limit without disclosing another bounty. Scope-signed cursors reject changed options. Offset paging may drift if history changes. Closed issues remain excluded from automatic re-entry.

## V — Findings and remediation

| ID and severity | Evidence and impact | Action and verification | Status and residual risk |
|---|---|---|---|
| F1 Medium | D6. competition_page used persisted state for both output and filters. During worker delay a timed-out offer or claim could still appear current in private history. Allocation already excluded it. | Project effective expired state before filtering and retain deadline on waiting history. ExclusiveBoundary and LogicalExpiration inspect private lists before cleanup. | Corrected. Persisted cleanup still needs a worker. |
| F2 Medium | D7. finance-upgrade.sql rolled back after V0019. A fresh V0020 migration alone could not show legacy evidence preservation. | Apply V0020 to the populated rehearsal and compare earlier snapshots, posting count and new tables. | Corrected. Synthetic volume only. |
| F3 High at discovery | D7. The initial implementation run failed two native tests because a five-column CTE escaped a four-column job function. Promotion and expiry could fail together. | Inspected explicit final projection and JDBC column order. Native sweeps exercise actual jobs, concurrent execution and rollback. | Corrected before audit. Monitor scheduling and scan cost. |
| F4 Medium | Test isolation. IdentityIT.CompanyTenancy.staleSynchronizationCannotReviveGrant timed out on the six-second entered latch. Old due retries share the same oldest-first worker and can consume that invocation. | Test-only connection locks prior ready GitHub retries with attempts above zero. SKIP LOCKED leaves them untouched. Release by rollback. Preserve all original timeouts, stale-write denial, delivery state and access assertions. | Isolation added. The precise job selected on historical failures was not captured. |
| F5 Low | Historical B03 operator login 401 and hosted Maven download intermittency. No confirmed common cause with competition. | Retain authentication, session, rate limit and Maven configuration. Recheck local OperatorIT and package. | Monitor separately. No hosted CI evidence. |

The original B05 failure occurred at IdentityIT.java line 3058 in the second implementation run after 6.116 s. A full unchanged retry passed. The first audit run reproduced the same latch failure at then-line 3157 after 6.083 s. Both reported “Expecting value to be true but was false”. The initial audit ran 150 native cases with one failure, no errors and no skips. Its 56 package tests passed. The issue predates the audit edits. Earlier governance race tests deliberately leave retries. github_finish schedules the first retry after 60 seconds and github_claim orders by next_run then id. A shared simulated provider is configured for the current installation. Additional work can move execution across that retry threshold. The logs cannot establish a JVM stall, prove the precise historic receipt selected or attribute a production B05 defect to B10. No production mirror scheduling was changed.

## W — Automated test adequacy

The original six methods exercised meaningful races but lacked a simultaneous exclusive-seat contest, direct historical conflict assertions after role switches, private pre-cleanup checks and a worker interruption. The following checks use IdentityIT.CompanyTenancy, an isolated PostgreSQL cluster, simulated activation and real loopback HTTP. Names below omit the common competition prefix. All races allow either legal lock winner. The terminal database checks examine the entire synthetic data set.

| Method | Fixture and coordination | Expected committed result and assertion |
|---|---|---|
| LastSlot | Two-place bounty, one occupied, two concurrent claims | One success and one stale response, two public participants, caller-only rank one for the loser |
| CrossBounty | Same Hunter, concurrent Open Race and Exclusive claims | One commitment, another denied until release, signed history cursor bound to page options |
| ReservationExclusion | Same head in two queues, blocked tail, two workers and forced claim event failure | One offer, one waiting row, no direct bypass, rollback digest unchanged and replay returns same claim |
| LogicalExpiration | Leave and rejoin, effective offer expiry, stale acceptance racing cleanup | Earlier ticket wins, expired offer absent from live filter, replacement succeeds before sweep |
| ClaimVersusPromotion | Barrier between direct claim and promotion, then acceptance versus claim and cleanup versus replacement | Only one commitment survives each contest. The blocked participant can act after release |
| Quarantine | Three occupied places, concurrent joins, disputed prior payment | Hold denies claim, join, acceptance and promotion. Existing claim and ledger balances survive. Owner release succeeds |
| ReleaseRaces | Acceptance versus promotion elsewhere, withdrawal versus replacement and leave versus promotion | Seat counts 1:0:0 then 0:0:0. A valid offer remains across restart and blocks the other bounty |
| ExclusiveBoundary | Concurrent exclusive claims and a one-hour deadline | One winner, no foreign release or acceptance, 0:1:0 converts to 1:0:0 and deadline removes live rights |
| ConflictAndRestriction | Sponsor and reviewer select Hunter. Approved bounty pauses and closes | Both conflicts denied, stale snapshot rejected and earlier participant preserved |
| InterruptedPromotionAndRevocation | Replayed join, forced queue event failure and suspension after eligibility | Original digest retained, head promoted on retry, suspended acceptance and replay denied |
| ConcurrentRestriction | Account restriction versus Open Race registration | Either one earlier historical commitment or none. Later commands denied |
| OpenRaceVersusDispute | Late confirmation versus Open Race registration | Occupancy matches lock winner. Subsequent attempts denied even after release |

Counts are participants, reserved places and waiting-presence flag. These cases share helper assertions and do not represent 462 independent automated tests. SQL plan checks reject conflicting live commitments, over-capacity, missing offer links, missing or duplicate aggregate event versions by count and unmatched user command evidence.

The final retry observed **two older due synthetic GitHub retries** at the B05 isolation point. The original access and concurrency assertions passed with unchanged timeouts. This confirms the overlapping work condition without claiming a definitive trace of the earlier failed invocations. All expected outcomes in the method matrix held. In particular, the direct claim won one promotion race, the concurrent account restriction denied registration, and the disputed Open Race command returned 412. No incompatible committed state or database deadlock was detected.

| Final verification | Result |
|---|---|
| Clean Maven package and dependency convergence | Passed |
| Unit and component | 43/43 |
| ArchUnit | 13/13 |
| Native PostgreSQL | 153/153, including 12 competition scenarios |
| Backend | 209/209 |
| Frontend Node | 603/603, including F14 A–J, 10/10 |
| Combined | 812/812, zero failed, errored or skipped |
| Migrations | Fresh 20 and repeat 0, incremental 3 + 2 + 3 + 4 + eight singles and repeat 0, populated rehearsal passed |
| PostgreSQL | Aggregate checks and controlled restart digest matched |
| Architecture and contracts | verify.mjs and check-drafts.mjs passed, 14 modules, 18 gates, 24 diagrams, both OpenAPI documents valid under Redocly minimal |

The repeated 56 package tests count once. The original B09 baseline was 800 and the initial B10 checkpoint was 806. The six further native scenarios account for the difference. Earlier implementation attempts had two worker projection errors in 145 native cases and one B05 failure in 147 cases before the successful implementation retry. This audit's separate first attempt had one B05 failure in 150 native tests. These failed attempts are excluded from the final passing denominator.

## X — Measurements and inventory

The final native fixture held 29 claims, 18 queue entries and 29 bounties. Single PostgreSQL EXPLAIN ANALYZE execution times for the sampled Hunter and earliest ticket follow. Work history probes the ordered ID prefix rather than complete HTTP serialization.

| Probe | ms | Observation |
|---|---:|---|
| Private history prefix | 0.067 | Bitmap scan on competition_claims, five matching claims |
| Effective occupancy | 0.386 | competition_seats |
| First waiting ticket | 0.009 | competition_fifo index-only scan, zero rows |
| Live rank prefix | 0.025 | live_ticket index scan, zero rows |
| Global busy check | 0.262 | competition_busy |
| Funded detail | 109.596 | market_catalog single-key projection |

Successful loopback timings include authentication, the transaction and response. These bound the included transaction duration, which was not separately instrumented. Claim calls took 84.924–199.430 ms and joins 87.796–223.069 ms including replay. Fresh acceptance took 106.837–269.882 ms and replay 8.241 ms. Twenty-one worker calls took 42.169–516.783 ms including blocked and concurrent passes. An expiry and replacement pass took 328.769 ms. A batch bounds output, while head discovery can still scan many queues. Lock-time snapshot checks intentionally repeat. Rank counts, account history sorting, cross-bounty contention and the much slower catalog projection require larger cardinalities before production sizing. No speculative cache or infrastructure added.

The clean package took 29.576 s, final native launcher about 248.04 s and Node tests 12.827 s. Java 21, existing wrapper, 384 MiB test heap, two test pool connections and sequential heavy runs. Initial free memory and disk were 836,452,352 and 10,180,296,704 bytes. Later samples were 975,372,288 and 9,941,614,592 bytes. Both retained temporary PostgreSQL clusters stopped with no PID or bootstrap file and no listener on their ports.

| Retained cluster | Port | Bytes |
|---|---:|---:|
| mergebase-e2196967-0001-4449-bd74-a3655afd43c6 | 49902 | 107441816 |
| mergebase-77f53417-35e4-479b-b2ec-575c99d14d2d | 58916 | 107149264 |

The 23 initial files plus the populated rehearsal and this report give 25 paths. No unrelated files, generated outputs, credentials or whitespace errors were identified in the changed content.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/competition/api/CompetitionController.java
backend/src/main/java/com/mergebase/competition/application/Competition.java
backend/src/main/java/com/mergebase/competition/infrastructure/CompetitionSchedule.java
backend/src/main/java/com/mergebase/competition/infrastructure/PostgresCompetition.java
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/main/resources/db/migration/V0020__competition.sql
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/resources/finance-upgrade.sql
backend/src/test/resources/fixture.sql
docs/API_ENDPOINT_CATALOG.md
docs/ARCHITECTURE_DECISIONS.md
docs/B10_FINAL_AUDIT.md
docs/B10_IMPLEMENTATION_REPORT.md
docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md
docs/MARKETPLACE_DISCOVERY_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Y — Handoff and limitations

| B11 prerequisite | Available evidence | Required future decision or verification |
|---|---|---|
| Identity | claim.id, hunter_id, bounty_id, spec_id and specification edition | Resolve current principal and owned effective active claim under lock. A waiting or offered ticket alone never qualifies |
| Source | Bounty issue_id and proposal repository UUID, immutable provider identifiers | Recheck repository continuity, issue and contribution provenance even after rename or transfer |
| Competition | Approved mode, capacity, original deadline and claim timestamps | Establish submission evidence at the authoritative cutoff. Preserve timely work and all prior attempts |
| Submitted | Reserved storage state only, no B10 transition into it | B11 must authorize and own the submission command, coordinate with competition and decide how submitted work counts against global and reserved capacity before activation |
| Timing | Expiry covers unsubmitted active claims only | Decide review delays, withdrawal, resubmission and inactivity rules separately. Never retroactively erase timely submissions |
| Review | Pinned consent and reviewer do not establish technical acceptance | Establish independent currently authorized maintainer review, prohibit self-review and retain attempt history |
| Finance | Confirmed funding, hold and disputed issue evidence | Preserve obligations and quarantine. Technical acceptance cannot independently resolve a winner or authorize payment |

B12 owns winner resolution and financial integrity. B13 needs approved reputation evidence and separate reconsideration of claim and offer limits. B14 requires authorized recruitment projections without automatic publication of private history. B15 may consume events but delivery cannot determine lifecycle state. B16 must integrate eligibility refresh, availability, claim and offer exclusions, FIFO, acceptance, expiry, withdrawal and private history. B17 must qualify database contention, cross-domain ordering, worker scheduling, operational recovery, long-queue fairness, throughput, historical intermittency, hosted CI, infrastructure and independent security assessment. Hosted Maven reliability remains unqualified. No real payments, B11 code, frontend edits, added dependencies or changes to V0001–V0019.

## Z — Final disposition and Git checkpoint

**PASSED WITH DOCUMENTED LIMITATIONS**

No unresolved critical or high finding or pending policy decision. F4 historical attribution and F5 operational intermittency remain under observation. The authorized local checkpoint is the commit containing this report, with the exact parent in section B and message `feat: establish authoritative competition and queue infrastructure (B10)`. Verify its tree against the audited index and its parent against the starting HEAD. No remote integration or production qualification.
