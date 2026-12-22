# B08 implementation report · controlled funding and activation

## A. Executive summary

This report records the original implementation checkpoint. The [final audit](B08_FINAL_AUDIT.md) supersedes its counts and disposition. D8 adds issue quarantine in V0018 and retains contradictory evidence separately from the Failed operation.

Local payment simulation covers authorization, durable initiation, authenticated status evidence, unallocated holds and atomic paid activation. It cannot process money. The [runbook](FUNDING_ACTIVATION_ARCHITECTURE.md) details the simulation protocol and recovery limits.

## B. Repository integrity

Branch feature/b08-funding-activation. HEAD, upstream, origin/main, develop and origin/develop at 8612ecc9c926e51e006a6d5c1bf1c2d7c7a31e40. Started clean and unstaged. The approved exception leaves local main at a794a1dad277a00d46a20993d374904cb012b155, behind by 27. Recovery branch backup/f15-recovery remains at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. The 26 verified ancestors follow.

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
```

## C. Canonical reconciliation

| Authority | Implementation | Boundary |
| --- | --- | --- |
| F17 draft.sql and backend roadmap | Five tables, V0017, funding_live and paid_issue | B12 owns settlement, refund and dispute |
| OpenAPI, policies.json and API catalogue | Funding → Payment, receipt → Payment, ProjectPage, PaymentPage, Raw → Receipt | Five existing operations only |
| lifecycles.json | Pending, Unknown, Failed, Confirmed. Active, Paused, Closed | Only activation creates a bounty here. B10 scheduling deferred |
| events.schema.json and B01 | funding.changed.v1, bounty.changed.v1, audit.recorded.v1 | Atomic local outbox, no external exactly-once guarantee |
| BUSINESS_RULES and B07 decisions | Current individual Funder, immutable edition, independent authority and approved price | B02 participant sessions, no staff proxy |
| B04–05 and B07 D7.1 | Verified owner, fresh personal evidence and continuous grant period | No real-time upstream knowledge |
| Financial domain and concurrency design | D1 issue lock, D2 hold, D3 balanced posting, D4 signed local simulator | No custody, refund or fee recognition |
| Frontend wizard and F14 | D5 preserves drafts. Regression keeps simulated financial and recovery flows | B16 must reconcile linkage and adapter semantics |
| Backend roadmap | B09 discovery and B10 competition consume activation. B11 review, B12 resolution, B13–15 downstream projections | B16 cutover and B17 qualification remain future work |

## D. Approved decisions

D1 serializes initiation by issue. D2 retains blocked confirmed obligations. D3 uses gross clearing, unallocated, deferred fee and obligation postings. D4 uses signed status reconciliation only. D5 defers draft consumption. D6 delivers the five existing operations. D7 binds current sponsor review and repeats authorization checks. See the [decision record](ARCHITECTURE_DECISIONS.md) and runbook for consequences.

## E. FA01–FA64

| ID | Module | Delivery or exclusion |
| --- | --- | --- |
| FA01 | Canonical architecture reconciliation. | F17 draft, events, policies and API in C |
| FA02 | Financial domain boundary definition. | Finance port, typed provider and D3 |
| FA03 | Funding aggregate architecture. | Funding, consent and specification keys |
| FA04 | Funding lifecycle reconciliation. | finance_frozen and finance_delivery |
| FA05 | Canonical database schema reconciliation. | Canonical five tables in G |
| FA06 | Forward-only migration design. | V0017 upgrade in H |
| FA07 | Financial persistence constraints. | CHECK, FK and finance_complete |
| FA08 | Database privilege enforcement. | verify.sql and Database guard |
| FA09 | Sponsor identity verification. | B02 session principal |
| FA10 | Current Funder eligibility. | Funder role and governance_role |
| FA11 | Authoritative proposal verification. | B07 Governance.review under lock |
| FA12 | Immutable specification verification. | Pinned edition and FK chain |
| FA13 | Current Maintainer authority. | Maintainer and Company role locks |
| FA14 | Historical consent verification. | Original consent_id |
| FA15 | Authority continuity verification. | Grant and authority_period match |
| FA16 | Evidence freshness and uncertainty handling. | checked_at and uncertain |
| FA17 | Repository eligibility verification. | github_public and installation |
| FA18 | Issue eligibility verification. | Authoritative issue lock |
| FA19 | Governance eligibility recomputation. | finance_guard on each step |
| FA20 | Funding prerequisite aggregation. | D7 and J |
| FA21 | Reward amount validation. | B07 Policy and funding CHECK |
| FA22 | Currency enforcement. | USD on three record types |
| FA23 | Platform fee calculation. | Integer fee constraint |
| FA24 | Minor-unit arithmetic. | bigint and integral JSON |
| FA25 | Monetary snapshot consistency. | Immutable funding snapshot |
| FA26 | Client monetary override prevention. | Closed Funding input |
| FA27 | Financial policy version association. | Frozen specification policy 1 |
| FA28 | Financial invariant enforcement. | Deferred journal checks |
| FA29 | Funding intent creation. | finance_begin |
| FA30 | Funding intent ownership. | Proposal sponsor FK chain |
| FA31 | Funding intent lifecycle. | Pending before dispatch |
| FA32 | Duplicate funding intent prevention. | funding_live and issue lock |
| FA33 | Funding authorization evidence. | USER command receipt and ETag |
| FA34 | Conditional state transitions. | If-Match and edition |
| FA35 | Funding intent concurrency. | fundingRaceAndRecovery |
| FA36 | Funding failure classification. | Signed failure versus timeout |
| FA37 | Typed payment provider contract. | PaymentProvider |
| FA38 | Deterministic simulated provider. | SimulatedProvider |
| FA39 | Provider operation correlation. | sim- UUID and funding FK |
| FA40 | Provider request idempotency. | Committed dispatch fence |
| FA41 | Provider response validation. | Typed bounded snapshot |
| FA42 | Payment confirmation evidence. | Signed event digest and evidence FK |
| FA43 | Payment event processing. | finance_delivery |
| FA44 | Duplicate event handling. | Namespaced uniqueness |
| FA45 | Unknown outcome reconciliation. | Later authoritative status only |
| FA46 | Provider failure and recovery. | Unavailability and allocationRecovery |
| FA47 | Activation prerequisite verification. | Locked recheck at activation |
| FA48 | Activation-level issue exclusivity. | paid_issue active and paused |
| FA49 | Competing sponsor funding coordination. | D1 guarded initiation |
| FA50 | Transactional bounty activation. | bounty and journals one transaction |
| FA51 | Governance changes during funding. | blockedConfirmation |
| FA52 | Repository changes during funding. | B05 transfer and closure |
| FA53 | Confirmed funding with failed activation. | Confirmed hold with gross only |
| FA54 | Approved draft consumption behavior. | D5 preservation, linkage deferred |
| FA55 | B01 transaction integration. | Commands.execute |
| FA56 | Durable idempotency integration. | Fingerprint and command_receipt |
| FA57 | Financial audit attribution. | USER and WORKER attribution |
| FA58 | Transactional outbox integration. | identity_event with audit and aggregate checks |
| FA59 | Recovery and restart durability. | Restart hash and HTTP replay |
| FA60 | Canonical API implementation. | Five FinanceController operations |
| FA61 | Cross-domain isolation. | ArchUnit and write inspection |
| FA62 | Complete regression verification. | W regression totals |
| FA63 | Architecture and operational documentation. | Runbook and matrices |
| FA64 | Final implementation qualification. | Z local disposition |

## F. Scenario and decision verification

89 applicable original checks and 40 additional requirements passed locally. S80 automatic consumption is deferred under D5. D830–832 verify preservation. These rows overlap. They are not extra automated tests. Pass means the observed local behavior matched the stated expectation. Evidence names refer to IdentityIT.CompanyTenancy, provider and policy unit tests, or named code and schema inspections. B07 evidence exercises the shared guard inputs. All rows are limited to controlled simulation. See V for operational exclusions.

| ID | Rule | Expected and observed behavior | Evidence | Result |
| --- | --- | --- | --- | --- |
| S01 | D7 | Eligible sponsor initiates an approved funding workflow. | fundingAuthorization | Pass |
| S02 | D7 | Unauthenticated participant is denied. | fundingAuthorization | Pass |
| S03 | D7 | Participant without current Funder eligibility is denied. | fundingAuthorization | Pass |
| S04 | D7 | Another sponsor cannot fund through unauthorized proposal ownership. | fundingAuthorization | Pass |
| S05 | D7 | Operator identity does not independently establish funding authority. | ParticipantFilter and OperatorIT isolation | Pass |
| S06 | D7 | Organization membership does not establish individual sponsorship authority. | fundingAuthorization Company denial | Pass |
| S07 | D7 | Revoked participant session prevents protected funding commands. | fundingAuthorization after logout | Pass |
| S08 | D7 | Missing proposal is rejected. | fundingDecisionGuards | Pass |
| S09 | D7 | Submitted but unapproved proposal cannot establish funding eligibility. | fundingAuthorization | Pass |
| S10 | D7 | Denied proposal cannot establish funding eligibility. | fundingDecisionGuards | Pass |
| S11 | D7 | Blocked proposal cannot establish funding eligibility. | fundingDecisionGuards | Pass |
| S12 | D7 | Incorrect immutable specification identity is rejected. | fundingAuthorization closed input | Pass |
| S13 | D7 | Historical specification cannot authorize an incompatible funding request. | fundingBoundaries + B07 immutableReview | Pass |
| S14 | D7 | Client-provided eligibility cannot override authoritative eligibility. | fundingAuthorization | Pass |
| S15 | D7 | Funding authorization remains distinct from payment confirmation. | fundingAuthorization | Pass |
| S16 | D7 | Valid independent consent satisfies the governance prerequisite. | fundingRaceAndRecovery | Pass |
| S17 | D7 | Missing consent prevents funding eligibility. | fundingAuthorization | Pass |
| S18 | D7 | Revoked consent prevents funding eligibility. | fundingDecisionGuards | Pass |
| S19 | D7 | Historical approval alone is insufficient. | blockedConfirmation | Pass |
| S20 | D7 | Routine equivalent synchronization preserves otherwise valid eligibility. | fundingBoundaries | Pass |
| S21 | D7 | Repository rename preserves authoritative identity. | B07 equivalentEvidence / interruptedEvidence + finance_guard | Pass |
| S22 | D7 | Stale administration evidence prevents current reliance. | allocationRecovery | Pass |
| S23 | D7 | Equivalent fresh evidence restores eligibility under Decision 7.1. | allocationRecovery | Pass |
| S24 | D7 | Provider uncertainty prevents current reliance. | B07 equivalentEvidence / interruptedEvidence + finance_guard | Pass |
| S25 | D7 | Confirmed personal authority loss prevents eligibility. | B07 interruptedEvidence + finance_guard | Pass |
| S26 | D7 | Authority restoration does not revive interrupted consent. | B07 interruptedEvidence + finance_guard | Pass |
| S27 | D7 | Repository transfer quarantine prevents eligibility. | blockedConfirmation transfer | Pass |
| S28 | D7 | Installation authorization loss prevents eligibility. | B07 equivalentEvidence / interruptedEvidence + finance_guard | Pass |
| S29 | D7 | Restricted repository prevents eligibility. | B07 governanceProviderLifecycle + finance_guard | Pass |
| S30 | D7 | Closed or otherwise ineligible issue prevents activation. | blockedConfirmation | Pass |
| S31 | D3 | Minimum reward accepted. | fundingBoundaries | Pass |
| S32 | D3 | Maximum reward accepted. | fundingBoundaries | Pass |
| S33 | D3 | Below-minimum reward rejected. | PolicyTest + V17 constraints | Pass |
| S34 | D3 | Above-maximum reward rejected. | PolicyTest + V17 constraints | Pass |
| S35 | D3 | Unsupported currency rejected. | fundingAuthorization + fundingRaceAndRecovery | Pass |
| S36 | D3 | Client reward override rejected. | fundingAuthorization | Pass |
| S37 | D3 | Client fee override rejected. | fundingAuthorization | Pass |
| S38 | D3 | Client total override rejected. | fundingAuthorization | Pass |
| S39 | D3 | Integer minor-unit arithmetic preserved. | fundingBoundaries | Pass |
| S40 | D3 | Half-up rounding matches independent expectations. | PolicyTest + V17 constraints | Pass |
| S41 | D3 | Frozen economic policy evidence preserved. | V17 journal and audit guards | Pass |
| S42 | D3 | Provider amount mismatch cannot confirm funding. | fundingAuthorization | Pass |
| S43 | D1/7 | Valid funding intent creation. | fundingAuthorization | Pass |
| S44 | D1/7 | Funding intent ownership isolation. | fundingAuthorization | Pass |
| S45 | D1/7 | Repeated identical authorized command preserves one intent. | fundingAuthorization | Pass |
| S46 | D1/7 | Conflicting semantic fingerprint rejected. | fundingBoundaries | Pass |
| S47 | D1/7 | Concurrent duplicate funding requests preserve approved uniqueness. | fundingRaceAndRecovery | Pass |
| S48 | D1/7 | Invalid lifecycle transition rejected. | fundingRaceAndRecovery | Pass |
| S49 | D1/7 | Stale conditional request rejected where applicable. | fundingAuthorization | Pass |
| S50 | D1/7 | Funding intent creation does not activate a bounty. | fundingAuthorization | Pass |
| S51 | D4 | Explicit provider failure follows approved lifecycle. | fundingRaceAndRecovery | Pass |
| S52 | D4 | Pending confirmation does not activate a bounty. | fundingRaceAndRecovery | Pass |
| S53 | D4 | Unknown outcome does not trigger blind financial retry. | fundingRaceAndRecovery | Pass |
| S54 | D4 | Funding intent evidence survives restart. | fundingRaceAndRecovery | Pass |
| S55 | D4 | Controlled provider confirmation matches authoritative intent. | fundingRaceAndRecovery | Pass |
| S56 | D4 | Incorrect provider correlation rejected. | fundingAuthorization wrong operation | Pass |
| S57 | D4 | Duplicate confirmation produces no duplicate effect. | fundingRaceAndRecovery | Pass |
| S58 | D4 | Delayed confirmation follows approved lifecycle. | fundingRaceAndRecovery | Pass |
| S59 | D4 | Conflicting confirmation evidence follows approved reconciliation policy. | fundingDecisionGuards | Pass |
| S60 | D4 | Incomplete provider evidence cannot establish funding. | SimulatedProviderTest | Pass |
| S61 | D4 | Temporary provider unavailability preserves financial uncertainty. | SimulatedProviderTest | Pass |
| S62 | D4 | Confirmed payment is distinguished from successful initiation. | fundingAuthorization | Pass |
| S63 | D4 | Reconciliation resolves approved known outcomes. | fundingRaceAndRecovery | Pass |
| S64 | D4 | Unresolved outcomes remain explicitly represented. | fundingRaceAndRecovery | Pass |
| S65 | D4 | Provider event persistence follows approved transaction semantics. | fundingRaceAndRecovery | Pass |
| S66 | D4 | Failed processing preserves recoverable evidence. | allocationRecovery | Pass |
| S67 | D1/2/7 | Confirmed funding with valid governance activates an eligible bounty. | fundingRaceAndRecovery | Pass |
| S68 | D1/2/7 | Unconfirmed funding cannot activate a bounty. | fundingRaceAndRecovery | Pass |
| S69 | D1/2/7 | Activation revalidates current sponsor eligibility. | fundingAuthorityLoss | Pass |
| S70 | D1/2/7 | Activation revalidates current consent. | blockedConfirmation | Pass |
| S71 | D1/2/7 | Activation revalidates authority continuity. | blockedConfirmation + B07 interruptedEvidence | Pass |
| S72 | D1/2/7 | Activation revalidates evidence freshness. | allocationRecovery | Pass |
| S73 | D1/2/7 | Activation revalidates repository eligibility. | blockedConfirmation | Pass |
| S74 | D1/2/7 | Activation revalidates issue eligibility. | blockedConfirmation | Pass |
| S75 | D1/2/7 | Competing sponsors cannot create multiple active paid bounties for one issue. | fundingRaceAndRecovery | Pass |
| S76 | D1/2/7 | Concurrent activation preserves issue exclusivity. | fundingRaceAndRecovery | Pass |
| S77 | D1/2/7 | Failed activation preserves confirmed financial evidence. | allocationRecovery | Pass |
| S78 | D1/2/7 | Governance revocation during funding follows approved policy. | blockedConfirmation | Pass |
| S79 | D1/2/7 | Repository transfer during funding follows approved policy. | blockedConfirmation | Pass |
| S80 | D5 | Draft consumption follows approved authoritative linkage. | fundingBoundaries | Deferred · no link, draft retained |
| S81 | B01/D1–7 | Transaction rollback prevents partial funding state. | fundingAuthorization | Pass |
| S82 | B01/D1–7 | Transaction rollback prevents partial activation state. | allocationRecovery | Pass |
| S83 | B01/D1–7 | Authorized command replay revalidates current permissions. | fundingAuthorization | Pass |
| S84 | B01/D1–7 | Financial audit records preserve authoritative attribution. | PostgresCommands.append + finance_audit | Pass |
| S85 | B01/D1–7 | Domain events correspond to committed state changes. | fundingRaceAndRecovery | Pass |
| S86 | B01/D1–7 | Controlled application restart preserves financial evidence. | fundingRaceAndRecovery | Pass |
| S87 | B01/D1–7 | Controlled PostgreSQL restart preserves financial evidence. | verify-native snapshot | Pass |
| S88 | B01/D1–7 | No unauthorized contribution, reputation or educational effects. | ArchUnit + SQL write inventory | Pass |
| S89 | B01/D1–7 | No settlement or actual payout effect. | ArchUnit + SQL write inventory | Pass |
| S90 | B01/D1–7 | Complete previous backend and frontend regression passes. | W regression | Pass |
| D801 | D1 | Competing sponsors may retain independent approved proposals. | fundingRaceAndRecovery | Pass |
| D802 | D1 | Concurrent funding initiation preserves one unresolved financial operation per issue. | fundingRaceAndRecovery | Pass |
| D803 | D1 | Pending funding prevents competing initiation. | fundingRaceAndRecovery | Pass |
| D804 | D1 | Unknown funding prevents competing initiation. | fundingRaceAndRecovery | Pass |
| D805 | D1 | Definitive failure permits a new eligible attempt. | fundingRaceAndRecovery | Pass |
| D806 | D1 | Confirmed unresolved funding prevents competing initiation. | allocationRecovery | Pass |
| D807 | D1 | Active or paused paid bounty prevents competing initiation. | fundingRaceAndRecovery | Pass |
| D808 | D2 | Confirmed funding remains Confirmed when activation is blocked. | allocationRecovery | Pass |
| D809 | D2 | Blocked confirmed funding remains unallocated. | allocationRecovery | Pass |
| D810 | D2 | Governance revocation prevents activation without erasing financial evidence. | blockedConfirmation | Pass |
| D811 | D2 | Repository transfer prevents activation without erasing financial evidence. | blockedConfirmation | Pass |
| D812 | D2 | Operational holds do not introduce unsupported lifecycle states. | blockedConfirmation | Pass |
| D813 | D2 | No automatic refund or reassignment occurs. | V17 journal and audit guards | Pass |
| D814 | D3 | Confirmed gross funding creates one balanced journal effect. | fundingRaceAndRecovery | Pass |
| D815 | D3 | Duplicate confirmation does not duplicate gross funding accounting. | fundingRaceAndRecovery | Pass |
| D816 | D3 | Successful activation allocates the authoritative deferred fee. | fundingRaceAndRecovery | Pass |
| D817 | D3 | Successful activation allocates the authoritative bounty obligation. | fundingRaceAndRecovery | Pass |
| D818 | D3 | Fee plus reward equals confirmed gross funding. | fundingRaceAndRecovery | Pass |
| D819 | D3 | Unbalanced financial journals cannot become committed authoritative records. | allocationRecovery | Pass |
| D820 | D3 | Incompatible currencies are rejected. | fundingAuthorization + ledger currency check | Pass |
| D821 | D3 | Committed journal and posting evidence remains immutable. | fundingRaceAndRecovery | Pass |
| D822 | D3 | Activation rollback cannot leave partial accounting allocations. | allocationRecovery | Pass |
| D823 | D3 | Blocked funding does not create premature fee or reward allocation. | allocationRecovery | Pass |
| D824 | D4 | Controlled simulated delivery authentication is enforced. | SimulatedProviderTest | Pass |
| D825 | D4 | Duplicate provider events preserve one financial effect. | fundingRaceAndRecovery | Pass |
| D826 | D4 | Conflicting provider evidence follows approved reconciliation behavior. | fundingDecisionGuards | Pass |
| D827 | D4 | Unknown outcome does not initiate repeated collection. | fundingRaceAndRecovery | Pass |
| D828 | D4 | Reconciliation preserves authoritative operation identity. | fundingRaceAndRecovery | Pass |
| D829 | D4 | Restart preserves unresolved funding evidence. | fundingRaceAndRecovery | Pass |
| D830 | D5 | Successful funding preserves unrelated drafts. | fundingBoundaries | Pass |
| D831 | D5 | Failed funding preserves unrelated drafts. | fundingBoundaries | Pass |
| D832 | D5 | Matching content does not establish authoritative draft linkage. | fundingBoundaries | Pass |
| D833 | D6 | All five canonical financial operations are mapped. | FinanceController and fundingAuthorization | Pass |
| D834 | D6 | Participant financial projections preserve ownership and confidentiality. | fundingAuthorization | Pass |
| D835 | D6 | Unavailable settlement and refund records are not fabricated. | fundingAuthorization | Pass |
| D836 | D7 | Stale ConsentReview ETag follows canonical rejection behavior. | fundingBoundaries | Pass |
| D837 | D7 | Funding authorization independently verifies current governance. | fundingAuthorization | Pass |
| D838 | D7 | Temporary uncertainty recovery revalidates all activation prerequisites. | allocationRecovery | Pass |
| D839 | D7 | Confirmed authority interruption prevents automatic historical consent revival and unauthorized activation. | blockedConfirmation + B07 interruptedEvidence | Pass |
| D840 | D7 | Repeated recovery preserves one activation and one set of accounting effects. | allocationRecovery | Pass |

## G. Database architecture

32/53 canonical tables. V0017 introduces funding, bounty, ledger_account, journal and posting. Funding references immutable specification, original consent and terminal provider receipt. The proposal supplies sponsor and issue. Hold metadata remains independent from payment state. Separate security-definer entry points check identity capability and lock live rows. Runtime has no direct financial table access. Posting helpers and triggers remain private.

## H. Migration verification

Native PostgreSQL 17.10. Fresh schema applied 17 then 0. Stepped isolated schema applied 3, 2, 3, 4, 1, 1, 1, 1, 1, 0, reaching finalized B07 before V0017. Flyway validated historical checksums. V0001–16 unchanged. Both runtime identities passed privilege checks. No persistent database provisioning.

## I. Financial evidence matrix

| Evidence | Source, owner and persistence | Lifecycle, authority and permitted use | Prohibited interpretation |
| --- | --- | --- | --- |
| Historical approval | B07 immutable consent | Original reviewer decision retained for governance | Current validity |
| Current eligibility | B07 live role, source and grant checks | Recompute under locks for finance | Payment authority |
| Sponsor authorization | B01 USER receipt, command fingerprint and audit | Authenticated sponsor, exact tag and edition, explicit confirmation | Collection success |
| Intent | Finance funding row | Pending and versioned, immutable terms, owner read | Confirmation |
| Simulated operation | Finance provider_ref | Stable fenced dispatch, simulator only | Bank transaction |
| Provider confirmation | Signed snapshot, private receipt ID and digest | Match event, operation and gross before reconciliation | Activation |
| Confirmed funding | Finance terminal state and evidence FK | Preserve terminal outcome for sponsor and reconciler | Consent or allocation |
| Unallocated | Gross journal, finance | Immutable credit pending allocation | Escrow |
| Hold | Funding reason, held time and audit | Reconciler rechecks uncertainty. Preserve unresolved holds | Failed payment |
| Disputed potential obligation (D8) | Finance immutable dispute receipt, event digest, Failed funding and issue FKs | A correlated signed late confirmation bars further commitments and allocation across the issue indefinitely. Internal reconciliation only | Confirmed gross, accounting adjustment or release authority |
| Activation eligibility | finance_guard, no issue quarantine and durable receipt | Recompute at activation with issue lock | Persistent permission |
| Active bounty | Bounty row linked to funding | Unique issue, deadline and immutable submission | Claim or award |
| Deferred fee | Signed posting | Credit only on activation, no mutation | Revenue recognition |
| Bounty obligation | Signed posting | Credit on activation, evidence for later finance | Payout authority |
| Refund authorization | Future B12 refund | Independent approval and limits required, absent | Automatic return |
| Settlement authorization | Future B12 settlement | Independent finance controls required, absent | Automatic award |
| Payout evidence | Future B12 provider record | Separate dispatch and verification required, absent | Actual disbursement |

## J. Governance eligibility

The sponsor obtains their current ConsentReview ETag. B01 checks participant, owner, explicit confirmation, edition and tag. finance_guard locks the issue, sponsor and reviewer roles, installation, tenant, repository and grant. It requires the exact approved snapshot, matching period, fresh proof, current personal administration and a different reviewer. Recheck before dispatch and again after signed external evidence at allocation. Stale evidence and provider uncertainty block reliance. Invisible upstream changes remain possible.

## K. Monetary integrity

USD only, integer cents. Fee = floor((reward + 5) / 10). Independent PolicyTest checks reward/fee/total triples 2500/250/2750, 2504/250/2754, 2505/251/2756, 2506/251/2757, 9999/1000/10999 and 500000/50000/550000. Funding HTTP tests cover both limits. Reject monetary overrides, incompatible currency and wrong gross. Deferred verification checks exact account pairs, signed lines, immutable source, zero net and completeness. Runtime cannot post arbitrary journals.

## L. Intent lifecycle

Pending commits before dispatch. Only signed evidence may establish Failed or Confirmed. Pending may become Unknown. Unknown may become Failed or Confirmed. No terminal rewrite. A definitive unconflicted failure permits another authorized attempt with a new key. Holds have no lifecycle transition authority.

## M. Provider abstraction

PaymentProvider isolates SimulatedProvider. Stable sim- UUID, independent simulation key, bounded exact signed JSON and delivery correlation. Initiation acknowledges only. No live SDK or credentials. The push simulator consumes canonical signed status snapshots and retrieves accepted confirmation from durable storage during recovery. No external polling API exists.

## N. Confirmation

Validate HMAC and strict JSON before processing. B01 payment-sim receipt plus terminal funding evidence and gross journal commit together. The delivery UUID alone proves nothing. Digest mismatch preserves original evidence and flags conflict. Sensitive raw bytes and signing keys stay outside receipts and projections.

## O. Reconciliation

Reconcile unknown outcomes by signed operation status only. No automatic charge retry or timeout release. Redelivery resumes interrupted allocation. Unmatched evidence cannot confirm. Conflicts require independent review. A pre-dispatch crash may be recovered by an authorized identical command. A fenced but unacknowledged operation needs provider investigation.

## P. Activation

A second transaction verifies the durable confirmation, current authority and exclusivity, inserts the active bounty with deadline based on frozen days, and posts fee and principal. Failure rolls back all three effects while the committed gross obligation survives. No future competition, expiry worker or settlement was added.

## Q. Issue exclusivity

Lock the proposal and issue before acquiring shared review locks. Serialize competing sponsors using PostgreSQL. Check non-failed or conflicted attempts across all proposals. Enforce funding_live per specification and paid_issue for active or paused rows. Concurrent initiation and duplicate confirmations have one winner.

## R. Governance changes during funding

Confirmed loss never causes an implicit refund or new consent. A transfer, closed issue, restricted sponsor, revoked consent or interruption results in an unallocated hold. Temporary staleness may resolve on fresh equivalent evidence and authenticated reconciliation. No replacement proposal can inherit funds.

## S. Draft consumption

D5 overrides local wizard consumption until explicit linkage exists. Matching titles never establish identity. Both successful and failed simulation preserve saved drafts. Resolve before B16.

## T. Transaction and event boundaries

B01 scopes the sponsor receipt by principal, proposal operation, key and fingerprint. Replay rechecks current permissions. Dispatch follows commit. Each financial change has transactional attribution and versioned event evidence. Worker audit and audit.recorded.v1 accompany reconciliation. funding.changed.v1 and bounty.changed.v1 reference validated aggregate versions. No network call occurs under a database lock. No exactly-once external claim.

## U. API and isolation

39/73 mapped, 36 success paths with two restricted B02 and one partial B03 route. Under /api/v1, POST /proposals/{id}/funding returns 202 Payment, GET /funding/{id} returns Payment, GET /me/projects returns ProjectPage, GET /me/transactions returns PaymentPage, POST /hooks/payments returns 202 Receipt. The provider endpoint is isolated from participant authentication. Participant writes require session, Origin, CSRF, key and If-Match. Controller limits funding and simulator bodies to 4096 bytes. Owner scopes, no-store responses and simulation headers apply. No new public contract, frontend change or dependency.

## V. Findings and limitations

- First native run passed 121/122. Missing Origin and CSRF correctly produced 403 before authentication. Corrected fixture and independently exercised unauthenticated receipt access. No security relaxation.
- Review identified possible shared issue lock upgrades during competing initiations. Acquire the exclusive lock first. Added wrong-operation, currency and expired-session checks.
- B03 historical intermittent operator login 401 remains unexplained for B17. B07 hosted Maven distribution failure remains unproven. The workflow retains wrapper checksum, packaging and integration checks. Only migration count changed. Hosted CI was not run.
- No automatic hold release beyond approved recovery. External provider outages, conflicting terminal outcomes, access loss and ambiguous dispatch require follow-up. Authenticated replay drives recovery. No external statement service. Offset pagination can shift under concurrent changes. No operational performance qualification.
- F14 remains simulation coverage. No real provider, licensed custody, production accounting, chargeback, refund processing, tax, settlement, payout, notification delivery or frontend adapter cutover.

## W. Complete automated verification

Clean Maven package 25.526 s. Dependency convergence passed. Native Maven verification 101 s within approximately 152.07 s launcher time. 43 unit/component, 13 architecture, 125 native PostgreSQL tests (23 AuditIT, 8 NativeIT, 75 IdentityIT, 19 OperatorIT). 181 backend plus 603 frontend = 784 unique automated tests. Final runs had zero failed, errored or skipped. All ten F14 groups A–J included. Node 16.541 s, frontend command 18.181 s. Controlled application restart preserved unresolved operation evidence. PostgreSQL restart matched durable state including funding, journal, posting and bounty data. F17 draft checks covered 53 proposed tables, 11 rejected cases and 24 diagrams. Redocly minimal validated both descriptions. Architecture verifier and Git checks are part of the final checkpoint.

## X. Resources and repository inventory

One heavy job at a time, two-way race fixtures. Java 21, two processors, 384 MiB Maven and test heaps, migration 256 MiB. Test pool 2, local 3. PostgreSQL 32 MiB shared buffers, maximum 20 connections. Before first build free RAM and disk were 357609472 and 17287258112 bytes. After regression 850505728 and 16956485632 bytes. Samples only.

| Retained disposable cluster | Port | Bytes |
| --- | ---: | ---: |
| 75648506-1bfe-4b37-8aa0-ba3aab9fcf7c | 57625 | 84862651 |
| d4ac896a-c2cc-45a2-b281-2eeba1a19cab | 50022 | 85088206 |
| d16f58af-fbec-4c46-b514-d2498b0ab651 | 57559 | 85080073 |

All stopped, ports idle, no PID or bootstrap files. No generated artifacts, secrets, dependency changes or frontend modifications in the intended files. The credential pattern match in the existing CI workflow references a runtime environment variable. The workflow diff only changes the migration count.

26 files, 17 modified and nine new. All intentionally unstaged.

- .github/workflows/backend.yml
- CHANGELOG.md
- DEVELOPMENT_STATUS.md
- README.md
- backend/README.md
- backend/database/verify.sql
- backend/src/main/java/com/mergebase/finance/api/FinanceController.java
- backend/src/main/java/com/mergebase/finance/application/Finance.java
- backend/src/main/java/com/mergebase/finance/application/PaymentProvider.java
- backend/src/main/java/com/mergebase/finance/infrastructure/PostgresFinance.java
- backend/src/main/java/com/mergebase/finance/infrastructure/SimulatedProvider.java
- backend/src/main/java/com/mergebase/foundation/Database.java
- backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
- backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
- backend/src/main/java/com/mergebase/foundation/Problems.java
- backend/src/main/resources/db/migration/V0017__funding_activation.sql
- backend/src/test/java/com/mergebase/finance/infrastructure/SimulatedProviderTest.java
- backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
- backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
- backend/src/test/resources/fixture.sql
- docs/API_ENDPOINT_CATALOG.md
- docs/ARCHITECTURE_DECISIONS.md
- docs/B08_IMPLEMENTATION_REPORT.md
- docs/FINANCIAL_DOMAIN_ARCHITECTURE.md
- docs/FUNDING_ACTIVATION_ARCHITECTURE.md
- scripts/verify-native.ps1

## Y. B09 readiness and production prerequisites

After separate B08 acceptance, discovery can consume the authoritative active bounty, linked immutable proposal, issue identity and deadline. Never infer funded visibility from proposal approval or a payment state alone. B09 has not started. Future operation requires secure key management, independent production verification, reliable provider reconciliation, resolution policies for outstanding holds, retention, monitoring, concurrency and performance qualification, hosted CI evidence, legal and accounting approval and independent security review.

## Z. Final implementation disposition

Original checkpoint before independent audit

Local simulation only. No staging, commit, branch change, merge, push, production processing or final milestone acceptance.
