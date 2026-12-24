# B12 — Winner resolution and financial integrity

## A — Executive summary

Local simulation extends the B11 contribution journey through adjudication, independent authorization, durable execution, evidence-based accounting and conditional closure. No real provider, transfer, refund or production credential is involved. This record describes an implementation checkpoint, pending separate audit.

## B — Repository integrity

Started clean on feature/b12-winner-resolution-financial-integrity at 6412df218e91a98bf5a5a27ef291e3baac30e30e, matching upstream and the observed remote main and develop. The tree matched B11 at 89c15b48f7157b030225a06d48f28bb5936b4220. All 29 F00–B10 IDs listed in B11_IMPLEMENTATION_REPORT.md plus B11 passed git merge-base --is-ancestor against HEAD (30/30). backup/f15-recovery remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No staging, commit or integration.

## C — Canonical architecture reconciliation

V0022 brings canonical business tables from 39 to 44/53 across 22 migrations. The two existing settlement authorization and dispute acknowledgment operations bring mappings to 54/73 with 51 configured success paths, two restricted and one partial. This inventory counts mappings, not exercised HTTP success cases. The 30-event catalogue is unchanged. Waiting → expired and the guarded failed → completed exception extend the lifecycle registry. No new dependencies, historical migration edits or frontend source changes.

## D — Approved architecture decisions

[Decisions D1–D17](WINNER_RESOLUTION_ARCHITECTURE.md) specify actors, transitions, custody, release rules and restrictions. B16 must use the immutable winner decision ID for derived settlement eligibility and authorization. Settlement keeps that ID. Supply the current conditional tag, fresh scoped gateway proof and idempotency key. Acknowledgment cannot resolve a dispute or move money.

## E — Engineering register

Each row states the expected behavior. Evidence keys below identify the applicable decisions, method and observed control. Inspected means source or contract evidence only. It does not assert a separate runtime test or reproduction of every race. Native results cover only the checks named in the key.

- **B** D1–17 · Git · HEAD and ancestry checks in B, inventory in X
- **C** D1–17 · Contract inspection · V0022, OpenAPI, lifecycles and event registry in C
- **H** D2–3,12 · Code review · resolution_candidates joins submitted claims to latest attempt and review. verifyCandidates checks current provider evidence
- **I** D1–3 · Code review · resolution_command requires cutoff, complete findings, a selected accepted review and no tie. Unique bounty key forbids replacement
- **J** D1,15 · Code review · StaffGateway.decision and resolution_authority check session, purpose, current capability and person. Commands guards conditional writes
- **K** D4,15 · Code review · resolution_independent and reserve branch check parties and re-read funded obligation. Unique winner FK limits entitlement
- **L** D5,14 · Code review · resolution_dispatch locks original entitlement. Single execution key and state guards prohibit blind retries
- **M** D14,16 · Code review · PayoutSimulation authenticates envelope. resolution_receive checks exact correlation, timestamp and terminal evidence
- **N** D6 · Code review · finance_balance and resolution_balanced enforce amounts, categories, balanced journals and settlement correspondence
- **P** D7,16 · Code review · discrepancy_binding and resolution_receive retain contradictory receipts. resolution_close refuses held issues
- **Q** D8,15,17 · Code review · release branch validates grounds. resolution_release_guard prevents reacquisition. competition_busy excludes released work
- **R** D9,17 · Code review · competition_seats counts submitted once. resolution_occupancy excludes race and cutoff. competition_jobs expires waiting entries
- **T** D10 · Code review · resolution_close checks completed payout, journal, queue, competing funding and holds
- **U** D1–17 · Code review · resolution_lock, B01 command receipts, resolution_audit and identity_event share transactional effects
- **V** D1–17 · Native suite · finance-upgrade.sql and verify-native.ps1. See V for exact coverage
- **X** D13 · Code review · competition_page scopes owner work. finance_read restricts participant history. resolution_report filters staff roles
- **F** D7,11 · Intentional refusal · immutable records, deferred_refund and absence of a correction or quarantine release operation
- **A** D1–6,14–15 · Native journey · independentSettlementAndClosure checks resolution replay, alias and expired proof denial, reserve replay, unknown, simultaneous confirmation and closure
- **D** D5–7,14,16 · Native journey · contradictoryMovementUnderQuarantine checks failed payout, duplicate conflicting callback, beneficiary mismatch, independent confirmation, rollback, duplicate delivery and retained hold
- **E** D8,17 · Native journey · exceptionalReleaseRetainsSeat checks replay, retained submission and seat, subsequent claim and original review
- **G** D1–3,8 · Native journey · compareAcceptedRevisionsAndSerializeJudges checks tie refusal, injected release rollback, concurrent decisions and preserved non-winner evidence
- **Y** D2,8,17 · Native journey · unresolvedAndRejectedClaimsNeedSeparateRelease checks absent qualifying work, independent release and unchanged obligation
- **Z** D14–16 · Deployment gate · synthetic credentials and local simulation only. Production qualification deferred to B17
- **W** D1–17 · Regression · Results in W
- **O** D13,15 · Code review · owner-only resolution_provision, restricted SQL permissions and projected fields omit authoritative person references

| ID | Expected result or responsibility | Decision, method and evidence | Observed disposition |
| --- | --- | --- | --- |
| WR01 | Repository integrity. | B | Inspected |
| WR02 | Previous milestone ancestry. | B | Inspected |
| WR03 | Recovery checkpoint preservation. | B | Inspected |
| WR04 | Canonical database reconciliation. | C | Inspected |
| WR05 | Canonical API reconciliation. | C | Inspected |
| WR06 | Canonical lifecycle reconciliation. | C | Inspected |
| WR07 | Canonical event reconciliation. | C | Inspected |
| WR08 | Financial account reconciliation. | C | Inspected |
| WR09 | Architecture approval traceability. | C | Inspected |
| WR10 | Cross-domain prerequisite verification. | C | Inspected |
| WR11 | Authoritative bounty identity. | H | Inspected |
| WR12 | Authoritative claim identity. | H | Inspected |
| WR13 | Authoritative contribution identity. | H | Inspected |
| WR14 | Accepted attempt identity. | H | Inspected |
| WR15 | Exact revision association. | H | Inspected |
| WR16 | Immutable specification association. | H | Inspected |
| WR17 | Historical technical acceptance. | H | Inspected |
| WR18 | Current candidate eligibility. | H | Inspected |
| WR19 | Candidate restriction classification. | H | Inspected |
| WR20 | Candidate evidence preservation. | H | Inspected |
| WR21 | Resolution initiation authority. | J | Inspected |
| WR22 | Resolution authorization. | J | Inspected |
| WR23 | Independent actor requirements. | J | Inspected |
| WR24 | Conflict restrictions. | J | Inspected |
| WR25 | Exclusive Assignment resolution. | I | Inspected |
| WR26 | Limited Competition resolution. | I | Inspected |
| WR27 | Open Race resolution. | I | Inspected |
| WR28 | Multiple accepted contributions. | I | Inspected |
| WR29 | Approved winner uniqueness. | I | Inspected |
| WR30 | Winner decision finality. | I | Inspected |
| WR31 | Conditional resolution commands. | I | Inspected |
| WR32 | Concurrent resolution consistency. | I | Inspected |
| WR33 | Resolution idempotency. | I | Inspected |
| WR34 | Non-winning contribution disposition. | I | Inspected |
| WR35 | No-eligible-winner handling. | I | Inspected |
| WR36 | Independent financial authority. | K | Inspected |
| WR37 | Current financial actor eligibility. | K | Inspected |
| WR38 | Applicable operator assurance. | K | Inspected |
| WR39 | Separation of duties. | K | Inspected |
| WR40 | Winner evidence binding. | K | Inspected |
| WR41 | Financial obligation binding. | K | Inspected |
| WR42 | Immutable reward verification. | K | Inspected |
| WR43 | Applicable fee verification. | K | Inspected |
| WR44 | Currency integrity. | K | Inspected |
| WR45 | Conditional financial authorization. | K | Inspected |
| WR46 | Duplicate authorization prevention. | K | Inspected |
| WR47 | Financial authorization history. | K | Inspected |
| WR48 | Approved authorization correction policy. | F | Refused by policy |
| WR49 | Canonical settlement identity. | L | Inspected |
| WR50 | Settlement creation conditions. | L | Inspected |
| WR51 | Authorized processing initiation. | L | Inspected |
| WR52 | Stable provider correlation. | L | Inspected |
| WR53 | Simulated provider boundary. | M | Inspected |
| WR54 | Authenticated synthetic provider evidence. | M | Inspected |
| WR55 | Definitive success handling. | M | Inspected |
| WR56 | Definitive failure handling. | M | Inspected |
| WR57 | Unknown outcome handling. | M | Inspected |
| WR58 | Duplicate confirmation handling. | M | Inspected |
| WR59 | Contradictory confirmation handling. | M | Inspected |
| WR60 | Controlled reconciliation. | M | Inspected |
| WR61 | Approved retry restrictions. | M | Inspected |
| WR62 | Restart durability. | M | Inspected |
| WR63 | Integer minor-unit accounting. | N | Inspected |
| WR64 | Approved financial account categories. | N | Inspected |
| WR65 | Approved journal categories. | N | Inspected |
| WR66 | Balanced journal enforcement. | N | Inspected |
| WR67 | Immutable posting enforcement. | N | Inspected |
| WR68 | Financial obligation preservation. | N | Inspected |
| WR69 | Unallocated funding treatment. | N | Inspected |
| WR70 | Approved platform fee treatment. | N | Inspected |
| WR71 | Settlement accounting effects. | N | Inspected |
| WR72 | Approved refund accounting. | F | Refused by policy |
| WR73 | Approved corrective accounting. | F | Refused by policy |
| WR74 | Financial reconciliation projections. | X | Inspected |
| WR75 | Issue-level quarantine preservation. | P | Inspected |
| WR76 | Discrepancy investigation authorization. | P | Inspected |
| WR77 | Approved correction authorization. | F | Refused by policy |
| WR78 | Approved quarantine release. | F | Refused by policy |
| WR79 | Historical financial evidence preservation. | P | Inspected |
| WR80 | Winning participant commitment release. | Q | Inspected |
| WR81 | Non-winning participant commitment release. | Q | Inspected |
| WR82 | Rejected contribution commitment release. | Q | Inspected |
| WR83 | Expired revision resolution. | Q | Inspected |
| WR84 | Restricted contribution resolution. | Q | Inspected |
| WR85 | Provider uncertainty resolution. | Q | Inspected |
| WR86 | Reserved capacity release. | R | Inspected |
| WR87 | Queue terminal resolution. | R | Inspected |
| WR88 | Bounty closure integrity. | T | Inspected |
| WR89 | Transaction coordination. | U | Inspected |
| WR90 | Semantic idempotency. | U | Inspected |
| WR91 | Audit attribution. | U | Inspected |
| WR92 | Transactional outbox. | U | Inspected |
| WR93 | Authorized API projections. | X | Inspected |
| WR94 | Confidential financial information protection. | X | Inspected |
| WR95 | Native PostgreSQL migration qualification. | V | Passed within cited coverage |
| WR96 | Concurrency and rollback qualification. | V | Passed within cited coverage |
| WR97 | Controlled restart qualification. | V | Passed within cited coverage |
| WR98 | Complete regression verification. | W | Passed within cited coverage |
| WR99 | Documentation and future milestone handoff. | B | Inspected |
| WR100 | Implementation checkpoint integrity. | B | Inspected |

## F — Scenario verification

| ID | Expected result or responsibility | Decision, method and evidence | Observed disposition |
| --- | --- | --- | --- |
| S001 | Correct repository and feature branch. | B | Inspected |
| S002 | All 30 previous milestone ancestors preserved. | B | Inspected |
| S003 | Recovery checkpoint preserved. | B | Inspected |
| S004 | Canonical B12 tables correctly reconciled. | C | Inspected |
| S005 | Canonical B12 operations correctly reconciled. | C | Inspected |
| S006 | Approved lifecycle transitions enforced. | C | Inspected |
| S007 | Approved event catalogue preserved. | C | Inspected |
| S008 | Winner candidate binds to the correct bounty. | H | Inspected |
| S009 | Winner candidate binds to the correct claim. | H | Inspected |
| S010 | Winner candidate binds to the correct contribution. | H | Inspected |
| S011 | Winner candidate binds to the accepted attempt. | H | Inspected |
| S012 | Exact verified revision preserved. | H | Inspected |
| S013 | Immutable specification preserved. | H | Inspected |
| S014 | Historical technical acceptance remains immutable. | H | Inspected |
| S015 | Authorized winner resolution succeeds. | A | Passed within cited coverage |
| S016 | Unauthorized participant resolution is refused. | J | Inspected |
| S017 | Unauthorized operator resolution is refused. | J | Inspected |
| S018 | Applicable conflict restrictions are enforced. | J | Inspected |
| S019 | Current resolution authority is required. | J | Inspected |
| S020 | Exclusive Assignment follows approved winner policy. | I | Inspected |
| S021 | Limited Competition follows approved winner policy. | I | Inspected |
| S022 | Open Race follows approved winner policy. | I | Inspected |
| S023 | Multiple accepted contributions follow approved resolution policy. | G | Passed within cited coverage |
| S024 | Unaccepted contribution cannot become an unauthorized winner. | Y | Passed within cited coverage |
| S025 | Duplicate winner resolution is prevented. | G | Passed within cited coverage |
| S026 | Conflicting concurrent resolution preserves valid state. | G | Passed within cited coverage |
| S027 | Identical resolution replay preserves original effects. | A | Passed within cited coverage |
| S028 | Changed command semantics follow idempotency conflict policy. | J | Inspected |
| S029 | Stale conditional resolution commands are refused. | J | Inspected |
| S030 | Winner replacement follows approved restrictions. | I | Inspected |
| S031 | Non-winning accepted evidence remains preserved. | G | Passed within cited coverage |
| S032 | No-eligible-winner outcome follows approved policy. | Y | Passed within cited coverage |
| S033 | Historical acceptance and current eligibility remain distinct. | H | Inspected |
| S034 | Winner resolution creates no unauthorized financial processing. | A | Passed within cited coverage |
| S035 | Authorized financial decision succeeds. | A | Passed within cited coverage |
| S036 | Unauthorized financial decision is refused. | A | Passed within cited coverage |
| S037 | Technical acceptance alone cannot authorize settlement. | K | Inspected |
| S038 | Winner resolution alone cannot authorize settlement. | K | Inspected |
| S039 | Maintainer role alone cannot establish financial authority. | K | Inspected |
| S040 | Funder role alone cannot establish financial authority. | K | Inspected |
| S041 | Applicable independent actor requirements are enforced. | A | Passed within cited coverage |
| S042 | Applicable MFA assurance is enforced. | A | Passed within cited coverage |
| S043 | Participant and operator identities remain isolated. | J | Inspected |
| S044 | Current financial authority is revalidated. | J | Inspected |
| S045 | Financial authorization binds to the exact winner. | K | Inspected |
| S046 | Financial authorization binds to the exact obligation. | K | Inspected |
| S047 | Immutable reward amount is preserved. | K | Inspected |
| S048 | Applicable platform fee is preserved. | K | Inspected |
| S049 | Currency mismatch is refused. | M | Inspected |
| S050 | Duplicate authorization effects are prevented. | A | Passed within cited coverage |
| S051 | Concurrent financial decisions preserve valid state. | K | Inspected |
| S052 | Stale financial authorization evidence is refused. | K | Inspected |
| S053 | Quarantine prevents prohibited authorization. | K | Inspected |
| S054 | Financial authorization history remains immutable. | K | Inspected |
| S055 | Authorized simulated settlement follows approved lifecycle. | A | Passed within cited coverage |
| S056 | Unauthorized settlement initiation is refused. | L | Inspected |
| S057 | Stable provider correlation is preserved. | L | Inspected |
| S058 | Duplicate processing requests preserve original operation identity. | L | Inspected |
| S059 | Definitive synthetic success follows approved transition. | A | Passed within cited coverage |
| S060 | Definitive synthetic failure follows approved transition. | D | Passed within cited coverage |
| S061 | Unknown provider outcome follows approved restriction. | D | Passed within cited coverage |
| S062 | Unknown outcome cannot trigger blind retry. | L | Inspected |
| S063 | Approved reconciliation preserves original correlation. | D | Passed within cited coverage |
| S064 | Duplicate provider confirmation produces no duplicate effect. | D | Passed within cited coverage |
| S065 | Contradictory provider confirmation follows approved policy. | D | Passed within cited coverage |
| S066 | Invalid synthetic callback is refused. | M | Inspected |
| S067 | Malformed provider evidence cannot authorize success. | M | Inspected |
| S068 | Stale provider evidence follows approved restrictions. | M | Inspected |
| S069 | Delayed provider response cannot overwrite newer evidence. | M | Inspected |
| S070 | Local authorization is revalidated after provider operations. | L | Inspected |
| S071 | Settlement processing failure preserves authoritative history. | D | Passed within cited coverage |
| S072 | Controlled restart preserves settlement state. | V | Passed within cited coverage |
| S073 | Lost response after commit preserves idempotent recovery. | U | Inspected |
| S074 | Real financial processing remains disabled. | Z | Production deferred |
| S075 | All monetary values use integer minor units. | N | Inspected |
| S076 | Approved account categories are enforced. | N | Inspected |
| S077 | Approved journal categories are enforced. | N | Inspected |
| S078 | Every committed journal balances. | N | Inspected |
| S079 | Invalid unbalanced journal is refused. | N | Inspected |
| S080 | Historical journal mutation is prevented. | N | Inspected |
| S081 | Historical posting mutation is prevented. | N | Inspected |
| S082 | Unauthorized account changes are prevented. | N | Inspected |
| S083 | Winner resolution produces only approved accounting effects. | A | Passed within cited coverage |
| S084 | Financial authorization produces only approved accounting effects. | A | Passed within cited coverage |
| S085 | Settlement initiation produces only approved accounting effects. | A | Passed within cited coverage |
| S086 | Confirmed settlement produces only approved accounting effects. | A | Passed within cited coverage |
| S087 | Failed settlement produces only approved accounting effects. | D | Passed within cited coverage |
| S088 | Unknown settlement preserves applicable obligations. | D | Passed within cited coverage |
| S089 | Duplicate confirmation produces no duplicate journal. | D | Passed within cited coverage |
| S090 | Currency consistency is enforced. | N | Inspected |
| S091 | Approved platform fee accounting remains consistent. | N | Inspected |
| S092 | Unallocated confirmed funding follows approved policy. | N | Inspected |
| S093 | Approved refund effects remain balanced. | F | Refused by policy |
| S094 | Approved corrective accounting preserves original evidence. | F | Refused by policy |
| S095 | Existing B08 quarantine remains authoritative. | P | Inspected |
| S096 | Quarantine prevents prohibited winner resolution. | P | Inspected |
| S097 | Quarantine prevents prohibited financial authorization. | P | Inspected |
| S098 | Quarantine prevents prohibited settlement processing. | P | Inspected |
| S099 | Historical accepted contribution evidence remains preserved. | P | Inspected |
| S100 | Existing financial obligations remain preserved. | P | Inspected |
| S101 | Contradictory funding evidence remains preserved. | P | Inspected |
| S102 | Unauthorized discrepancy correction is refused. | F | Refused by policy |
| S103 | Approved correction requires applicable evidence. | F | Refused by policy |
| S104 | Approved correction requires applicable authority. | F | Refused by policy |
| S105 | Approved correction preserves original financial history. | F | Refused by policy |
| S106 | Unauthorized quarantine release is refused. | F | Refused by policy |
| S107 | Approved quarantine release follows exact conditions. | F | Refused by policy |
| S108 | Quarantine and financial processing preserve valid transaction ordering. | P | Inspected |
| S109 | Winning participant release follows approved terminal policy. | A | Passed within cited coverage |
| S110 | Non-winning accepted participant release follows approved policy. | G | Passed within cited coverage |
| S111 | Rejected contribution release follows approved policy. | Y | Passed within cited coverage |
| S112 | Expired revision resolution follows approved policy. | Y | Passed within cited coverage |
| S113 | Missing closure attribution follows approved resolution policy. | Q | Inspected |
| S114 | Provider uncertainty follows approved resolution policy. | E | Passed within cited coverage |
| S115 | Repository restriction follows approved resolution policy. | Q | Inspected |
| S116 | Financial quarantine follows approved commitment policy. | Q | Inspected |
| S117 | Unauthorized commitment release is prevented. | Q | Inspected |
| S118 | Authorized commitment release occurs exactly once. | E | Passed within cited coverage |
| S119 | Historical claim evidence remains preserved. | E | Passed within cited coverage |
| S120 | Historical contribution evidence remains preserved. | E | Passed within cited coverage |
| S121 | Global participant commitment invariant remains valid. | E | Passed within cited coverage |
| S122 | Exclusive Assignment occupancy remains valid. | R | Inspected |
| S123 | Limited Competition occupancy remains valid. | R | Inspected |
| S124 | Open Race preserves zero-reserved-seat semantics. | R | Inspected |
| S125 | Queue terminal transitions preserve historical evidence. | R | Inspected |
| S126 | Bounty closure follows approved lifecycle. | A | Passed within cited coverage |
| S127 | Winner resolution rollback preserves prior state. | G | Passed within cited coverage |
| S128 | Financial authorization rollback preserves prior state. | U | Inspected |
| S129 | Settlement rollback preserves applicable local effects. | D | Passed within cited coverage |
| S130 | Accounting rollback preserves ledger integrity. | D | Passed within cited coverage |
| S131 | Commitment release rollback preserves valid occupancy. | G | Passed within cited coverage |
| S132 | Audit attribution corresponds to committed effects. | U | Inspected |
| S133 | Transactional outbox corresponds to committed effects. | U | Inspected |
| S134 | Participant projections enforce ownership. | X | Inspected |
| S135 | Financial projections enforce applicable authority. | X | Inspected |
| S136 | Confidential financial information remains protected. | X | Inspected |
| S137 | Populated V0021 upgrade preserves historical records. | V | Passed within cited coverage |
| S138 | Controlled restart preserves financial and commitment evidence. | V | Passed within cited coverage |
| S139 | All ten F14 integration scenarios remain preserved. | W | Passed within cited coverage |
| S140 | Final implementation tree contains only authorized B12 changes. | B | Inspected |

## G — Safeguards and supplemental verification

| ID | Expected result or responsibility | Decision, method and evidence | Observed disposition |
| --- | --- | --- | --- |
| SG01 | Comparative winner evidence | G | Passed within cited coverage |
| SG02 | Operator independence | K | Inspected |
| SG03 | Financial MFA proof binding | J | Inspected |
| SG04 | Commitment release independence | E | Passed within cited coverage |
| SG05 | Exceptional release accountability | Q | Inspected |
| SG06 | Participant concurrency after release | U | Inspected |
| SG07 | Quarantine during provider processing | P | Inspected |
| SG08 | Financial entitlement uniqueness | A | Passed within cited coverage |
| SG09 | Retry evidence and execution identity | L | Inspected |
| SG10 | Ledger reconciliation distinction | X | Inspected |
| SG11 | Refund and quarantine production release gate | F | Refused by policy |
| SG12 | No-winner operational visibility | X | Inspected |
| SG13 | Dispute acknowledgment limitations | K | Inspected |
| SG14 | Canonical API addressing | X | Inspected |
| SG15 | Complete architecture consistency | C | Inspected |

| ID | Expected result or responsibility | Decision, method and evidence | Observed disposition |
| --- | --- | --- | --- |
| D1201 | Comparative winner findings preserve the complete applicable candidate set. | I | Inspected |
| D1202 | Unsupported arbitrary winner selection is refused. | G | Passed within cited coverage |
| D1203 | Genuine unresolved ties preserve unresolved state. | G | Passed within cited coverage |
| D1204 | Different operator accounts do not automatically establish independent individuals. | A | Passed within cited coverage |
| D1205 | Financial step-up proof is purpose-bound and cannot authorize unrelated commands. | J | Inspected |
| D1206 | Expired financial step-up proof is refused. | A | Passed within cited coverage |
| D1207 | Commitment release preserves historical contribution evidence. | E | Passed within cited coverage |
| D1208 | Commitment release does not establish financial entitlement or waiver. | E | Passed within cited coverage |
| D1209 | Exceptional release requires independent authority and immutable rationale. | E | Passed within cited coverage |
| D1210 | Seven-day recovery eligibility does not automatically release commitments. | Q | Inspected |
| D1211 | Concurrent release and direct claim preserve participant-wide restrictions. | Q | Inspected |
| D1212 | Concurrent release and reservation acceptance preserve capacity consistency. | Q | Inspected |
| D1213 | Released commitments cannot be automatically reactivated. | Q | Inspected |
| D1214 | Quarantine established before dispatch prevents prohibited processing. | P | Inspected |
| D1215 | Quarantine established after dispatch preserves execution evidence. | P | Inspected |
| D1216 | Authoritative confirmation during quarantine receives applicable accounting exactly once. | D | Passed within cited coverage |
| D1217 | Provider confirmation does not release quarantine. | D | Passed within cited coverage |
| D1218 | Duplicate financial entitlement creation is prevented. | A | Passed within cited coverage |
| D1219 | Duplicate settlement reservation is prevented. | A | Passed within cited coverage |
| D1220 | Unknown payout outcomes cannot initiate replacement execution. | L | Inspected |
| D1221 | Definitive failure recovery requires independent authorization. | L | Inspected |
| D1222 | Retry cannot proceed while previous execution remains potentially payable. | L | Inspected |
| D1223 | Restart preserves original entitlement and execution evidence. | V | Passed within cited coverage |
| D1224 | Balanced journals with unresolved discrepancies are not reported as fully reconciled. | P | Inspected |
| D1225 | No-winner obligations remain visible to authorized oversight. | X | Inspected |
| D1226 | No-winner status does not fabricate refund or closure effects. | Y | Passed within cited coverage |
| D1227 | Dispute acknowledgment creates no financial authorization. | K | Inspected |
| D1228 | Derived settlement eligibility identifiers remain stable and unambiguous. | X | Inspected |
| D1229 | Deferred refund and financial recovery requirements remain explicit B17 production release blockers. | F | Refused by policy |
| D1230 | All additional safeguards remain preserved through transaction rollback and controlled restart. | C | Inspected |
| D1231 | Multiple participant and operator accounts associated with one individual cannot bypass applicable conflict restrictions. | K | Inspected |
| D1232 | Multiple operator accounts associated with one individual cannot satisfy independent financial authorization. | A | Passed within cited coverage |
| D1233 | Missing authoritative identity evidence prevents sensitive authorization. | J | Inspected |
| D1234 | Contradictory identity attestations prevent sensitive authorization. | J | Inspected |
| D1235 | Invalid or expired identity attestations are refused. | J | Inspected |
| D1236 | Incorrectly scoped identity attestations cannot authorize unrelated commands. | J | Inspected |
| D1237 | Unauthorized attestation reuse produces no duplicate business effects. | J | Inspected |
| D1238 | Generic administrative authority does not establish adjudication capability. | J | Inspected |
| D1239 | Generic administrative authority does not establish exceptional commitment-release capability. | J | Inspected |
| D1240 | Operators cannot provision their own sensitive capabilities. | O | Inspected |
| D1241 | Current capability revocation prevents subsequent unauthorized sensitive decisions. | J | Inspected |
| D1242 | Concurrent authority revocation and sensitive commands preserve authoritative transaction ordering. | J | Inspected |
| D1243 | Beneficiary and sponsor conflicts remain enforceable across account boundaries. | K | Inspected |
| D1244 | Financial authorization preserves person-level independence from adjudication. | A | Passed within cited coverage |
| D1245 | Command-specific MFA remains bound to the applicable authorization context. | J | Inspected |
| D1246 | Cross-account identity associations remain protected from unauthorized disclosure. | O | Inspected |
| D1247 | Transaction rollback preserves previous authority and financial state. | U | Inspected |
| D1248 | Historical authorization attribution remains immutable. | U | Inspected |
| D1249 | Synthetic identity assurance cannot authorize production financial operations. | Z | Production deferred |
| D1250 | Production identity assurance qualification remains an explicit B17 release blocker. | Z | Production deferred |
| D1251 | Definitive failure followed by contradictory successful-payment evidence establishes a durable discrepancy. | D | Passed within cited coverage |
| D1252 | Contradictory callback alone cannot complete a failed payout. | D | Passed within cited coverage |
| D1253 | Contradictory callback alone cannot create a payout journal. | D | Passed within cited coverage |
| D1254 | Contradictory evidence establishes applicable issue-level financial quarantine. | D | Passed within cited coverage |
| D1255 | Independently verified original payout movement permits the exceptional failed-to-completed transition. | D | Passed within cited coverage |
| D1256 | Repeated contradictory callbacks do not constitute independent confirmation. | D | Passed within cited coverage |
| D1257 | Incorrect original execution identity prevents exceptional reconciliation. | M | Inspected |
| D1258 | Incorrect beneficiary reference prevents exceptional reconciliation. | D | Passed within cited coverage |
| D1259 | Incorrect reward amount prevents exceptional reconciliation. | M | Inspected |
| D1260 | Incorrect currency prevents exceptional reconciliation. | M | Inspected |
| D1261 | Unauthorized reconciliation produces no successful financial effects. | M | Inspected |
| D1262 | Independently verified payout movement produces exactly one approved balanced payout journal. | D | Passed within cited coverage |
| D1263 | Duplicate verified confirmation produces no duplicate accounting effect. | D | Passed within cited coverage |
| D1264 | Concurrent reconciliation commands preserve a single committed payout effect. | D | Passed within cited coverage |
| D1265 | Concurrent contradiction and dispatch prevent unauthorized replacement execution. | P | Inspected |
| D1266 | Contradictory failure evidence after completion preserves the completed payout state. | D | Passed within cited coverage |
| D1267 | Contradictory failure evidence after completion cannot automatically reverse historical accounting. | D | Passed within cited coverage |
| D1268 | Existing funding quarantine remains effective when contradictory payout evidence is introduced. | P | Inspected |
| D1269 | Successful payout reconciliation does not release financial quarantine. | D | Passed within cited coverage |
| D1270 | Contradictory payout reconciliation cannot create another financial entitlement. | M | Inspected |
| D1271 | Contradictory payout reconciliation cannot create another settlement reservation. | M | Inspected |
| D1272 | Unresolved contradictory evidence prevents replacement execution. | M | Inspected |
| D1273 | Evidence concerning a prior execution preserves all subsequent execution history. | M | Inspected |
| D1274 | Independently verified duplicate external movement cannot be silently ignored or incorrectly merged into one accounting effect. | M | Inspected |
| D1275 | Accounting rollback preserves previous payout and settlement state. | D | Passed within cited coverage |
| D1276 | Controlled restart preserves contradictory evidence and reconciliation state. | V | Passed within cited coverage |
| D1277 | Authorized financial reports distinguish completed accounting from unresolved discrepancies. | X | Inspected |
| D1278 | Unauthorized actors cannot access confidential reconciliation evidence. | X | Inspected |
| D1279 | Exceptional payout reconciliation preserves all approved settlement lifecycle restrictions. | U | Inspected |
| D1280 | Production provider reconciliation and corrective accounting remain explicit B17 release blockers. | Z | Production deferred |
| D1281 | Exceptional personal release preserves the historical Submitted claim. | E | Passed within cited coverage |
| D1282 | Exceptional personal release immediately removes the applicable effective personal commitment. | E | Passed within cited coverage |
| D1283 | A personally released contributor may establish another eligible paid commitment. | E | Passed within cited coverage |
| D1284 | Exclusive Assignment retains its protected original seat before the deadline. | R | Inspected |
| D1285 | Exclusive Assignment refuses replacement direct claims into protected capacity. | R | Inspected |
| D1286 | Exclusive Assignment refuses replacement FIFO promotion into protected capacity. | R | Inspected |
| D1287 | Limited Competition preserves protected occupancy for exceptionally released Submitted claims. | R | Inspected |
| D1288 | Limited Competition permits ordinary authorized participation in independently available capacity. | R | Inspected |
| D1289 | Limited Competition cannot exceed its immutable approved capacity. | R | Inspected |
| D1290 | Protected occupancy is not double-counted. | R | Inspected |
| D1291 | Open Race exceptional release creates no reserved occupancy. | R | Inspected |
| D1292 | Personal commitment release preserves historical contribution evidence. | E | Passed within cited coverage |
| D1293 | Personal commitment release preserves applicable technical review eligibility. | E | Passed within cited coverage |
| D1294 | Personal commitment release preserves applicable winner eligibility. | Q | Inspected |
| D1295 | Personal commitment release does not establish financial entitlement. | Q | Inspected |
| D1296 | Restoration of repository authority does not reactivate released personal commitments. | Q | Inspected |
| D1297 | Historical contribution progression does not automatically invalidate a subsequent valid paid commitment. | E | Passed within cited coverage |
| D1298 | Concurrent exceptional release and cross-bounty claim creation preserve the participant-wide invariant. | U | Inspected |
| D1299 | Concurrent exceptional release and reservation acceptance preserve the participant-wide invariant. | U | Inspected |
| D1300 | Concurrent exceptional release and FIFO promotion preserve protected competition capacity. | U | Inspected |
| D1301 | Protected capacity expires at the authoritative participation deadline. | R | Inspected |
| D1302 | Effective protected capacity expiration does not depend on delayed worker cleanup. | R | Inspected |
| D1303 | Deadline expiration cannot authorize replacement participation after cutoff. | R | Inspected |
| D1304 | Unauthorized early protected capacity release is refused. | R | Inspected |
| D1305 | Duplicate personal release produces no duplicate business effect. | E | Passed within cited coverage |
| D1306 | Duplicate capacity expiration produces no duplicate release effect. | R | Inspected |
| D1307 | Transaction rollback preserves personal commitment and competition occupancy consistency. | G | Passed within cited coverage |
| D1308 | Controlled restart preserves release evidence and effective protected capacity. | V | Passed within cited coverage |
| D1309 | Authorized API projections distinguish personal release from competition occupancy. | X | Inspected |
| D1310 | Winner resolution, financial authorization and settlement remain independent of personal commitment release. | Q | Inspected |

## H — Candidate evidence

The latest attempt of each submitted claim supplies review identity, immutable edition, head, base, author, merge and timing. A missing review blocks ordinary resolution. Rejected work remains evidence. A current provider observation must match the accepted PR and required checks. Historical decisions are never rewritten.

## I — Competition resolution

An explicit choice compares eligible submissions against ordered criteria after deadline. No automatic rank, merge-order advantage, default winner or refund. The unique bounty constraint protects the final decision. Non-winning evidence remains queryable.

## J — Winner authority

A dedicated internal adjudicator submits a signed command. The trusted owner provisions pseudonyms and capabilities. Synthetic assurance is restricted to local qualification. StaffGateway and resolution_authority bind actor, session, enrollment, purpose, key, command digest and freshness.

## K — Independent financial authorization

The finance actor must be independent of adjudication and interested parties. Read the current obligation and eligibility again before reserving. A different account for the same person is insufficient. The gateway and database owner remain trust boundaries.

## L — Settlement lifecycle

Authorized → processing → completed, with processing → held on uncertainty or failure and held → processing for supported completion. No replacement, blind retry or automatic correction. An unknown result keeps the payable outstanding.

## M — Simulated provider

Dispatch persists an execution identity first. Callback and independent observation use different keys and signature namespaces. Permanent correlation includes event, execution, provider reference, funding, beneficiary, amount and currency. The movement key prevents a second posting. Only controlled test adapters supplied outcomes.

## N — Accounts and journals

The B11 journey retains Studio funding, Ada consent and review, Lin's original submission and same-PR revision. Acceptance and winner selection preserve the activated balance. For 2,756 USD cents, gross debits clearing and credits unallocated. Fee and reward debit unallocated and credit deferred_fee 251 and obligation 2,505 respectively. Reserve transfers 2,505 from obligation to payable. Payout debits payable and credits clearing. Expected final clearing +251, deferred_fee −251, obligation, payable and unallocated zero.

## O — Accounting integrity

Operation keys identify the funding and journal category. Deferred checks require balanced entries and correspondence between settlement, payout and posting. Injecting an outbox error must roll back the movement and leave payable intact.

## P — Quarantine and reconciliation

A failed execution followed by contradictory completion remains held. Duplicate callbacks are insufficient. A separate authenticated observation of the same movement can complete the original execution once. Preserve the conflict and block closure. A later failure cannot reverse completion. A balanced ledger alone does not prove reconciliation.

## Q — Personal commitments

Decision releases submitted personal commitments atomically. Independent exceptional release needs a supported reason and recovery capability. The original submission survives. Another claim may use the personal allowance. Progress on the old review cannot restore that allowance's usage.

## R — Reserved capacity and queues

Limited and exclusive seats stay occupied until cutoff even after personal release. Open race has no protected seats. Claims, offers and waiting history remain distinguishable. Time-aware reads expire capacity before delayed worker cleanup. The worker processes due rows without reopening participation.

## S — Contributor fairness

Unresolved ties, provider uncertainty and missing closure evidence cannot be converted into arbitrary losses. Post-cutoff review remains possible under B11. Rejection or exhausted changes may support separate personal release. No automatic seven-day release.

## T — Closure

Explicit closure checks deadline, payout, journal, competing funding, current queue and commitment states, disputes and issue quarantine. Successful closure never reopens discovery. A later discrepancy preserves history.

## U — Transactions, audit and outbox

Acquire sorted participant advisory locks and issue and bounty locks, then revalidate local facts. Provider reads occur outside the database transaction. B01 receipts protect command replay. Aggregate versions and outbox events commit with state. System actions retain correlation and evidence IDs. Human decisions retain restricted assurance.


## V — Migration and persistence

The local native script applied 22 migrations on a fresh database, upgraded incrementally through V0021 to V0022, and repeated with zero pending. The populated SQL rehearsal compared original financial, competition and webhook evidence and rolled back. Runtime privilege checks passed. An orderly stop and restart reproduced the snapshot, including submitted claims, winner, authorization, payout, receipts, journal, audit and outbox state. The snapshot covered completed and quarantined movements. It did not simulate a process crash mid-request or a restart with a pending provider response.

A second isolated rehearsal used a Git archive of the unchanged starting HEAD. Its 164 native B11 tests populated V0021. Within a rollback transaction, V0022 preserved all 16 original-column history comparisons (excluding only the new payable account). The input included 39 active, four closed and one paused bounty, 11 submitted and 11 active claims, six waiting entries, two offers, four changes, two rejected and four accepted reviews, 13 discrepancy records and eight confirmed unallocated funding records. See ignored coverage/b12legacynative.log. Historical reruns are excluded from the B12 count.

## W — Automated regression

Clean Maven package, dependency convergence and native verification passed. The final run recorded 48 unit/component, 13 architecture and 169 PostgreSQL tests, 230/230 backend with zero failures, errors or skips. The original 223 remain included. The seven new tests cover two simulator boundaries and five native journeys. Run logs are retained locally in ignored coverage/b12cbuild.log and coverage/b12cnative.log.

Initial SQL probe lacked Flyway history. The second probe and actual Flyway runs succeeded. The first full native run (167) had two failures and one error. competitionExclusiveBoundary expected waiting after cutoff. It now checks disappearance from waiting and effective expiration. competitionInterruptedPromotionAndRevocation saw a different global snapshot after the preceding failure prevented cleanup. That association is plausible, not proven. contradictoryMovementUnderQuarantine rejected an observation near dispatch. The fixture now reads the database clock to avoid skew. Production time checks are unchanged. The second run passed 167/167 but the separate commitment query counted released submissions. It now excludes personal releases while preserving the separate physical capacity assertion. The final run added competing adjudication and separate release journeys. Original evidence retained in b12a and b12b logs. Historical B03 authentication, B05 synchronization, homepage smoke and notification focus intermittency remain under observation.

Frontend Node regression passed 603/603 including F14 scenarios A–J (10/10). Combined 833/833 with zero final failures, errors or skips. No separate browser or hosted CI result is claimed. Architecture verification initially rejected an inline decision header and then incorrect root documentation links. After moving the shared parameter to components and fixing the links, checks passed for 14 modules, 18 gates, 81 foreign keys and 74 transitions. Draft checks rejected 11 negative cases and verified 24 diagrams. Both API descriptions passed Redocly minimal validation.

## X — Measurements and inventory

The bounded final fixture contained 49 claims, 18 submissions, 23 attempts, 19 reviews, 3 decisions, 2 settlements, 2 payouts, 76 funding records and 167 journals. PostgreSQL EXPLAIN ANALYZE observed candidate scan 60.811 ms across three winners, settlement primary key and payout unique index lookup 0.090 ms, beneficiary history hash join and sort 0.084 ms (empty page), and payout journal hash join 0.164 ms (two matches). These are small local samples. History with populated pages needs production profiling.

End-to-end resolution took 58.552 and 85.605 ms, authorization including replay 58.031 and 81.955 ms, exceptional release 32.565 ms and closure calls 4.067 and 4.527 ms. Synthetic PR reads measured 0.007–1.131 ms over 83 observations. Timings include service overhead. Database transaction-only and lock wait durations were not separately instrumented. Concurrent decisions produced one winner and concurrent confirmations one movement journal. No production throughput claim.

Initial available memory was 522,817,536 bytes and disk 9,211,764,736 bytes. Later samples were 703,074,304 and 10,137,288,704 bytes respectively. These are system samples, not process peaks. Heavy runs were sequential with bounded JVMs and local PostgreSQL limited to 20 connections and 32 MB shared buffers. The final native run took about 318 seconds. Two probes, three full verification clusters and one legacy rehearsal were retained in local temporary storage. No postmaster PID files or listening ports remained on 63988, 64001, 64732, 60347, 54872 or 53704. The four regression clusters each occupied approximately 106–112 MB. Logs, the historical source export and helper scripts remain ignored under coverage.

29 modified and 8 new files, zero staged. Whitespace validation covered tracked and new files. Credential pattern inspection matched an existing CI environment variable reference only. No generated files or credentials identified in the intended inventory.

```text
 M .github/workflows/backend.yml
 M CHANGELOG.md
 M DEVELOPMENT_STATUS.md
 M README.md
 M backend/README.md
 M backend/database/verify.sql
 M backend/src/main/java/com/mergebase/admin/api/OperatorController.java
 M backend/src/main/java/com/mergebase/admin/application/StaffAccess.java
 M backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java
 M backend/src/main/java/com/mergebase/admin/infrastructure/StaffGateway.java
 M backend/src/main/java/com/mergebase/contributions/infrastructure/PostgresContributions.java
 M backend/src/main/java/com/mergebase/finance/infrastructure/PostgresFinance.java
 M backend/src/main/java/com/mergebase/foundation/Database.java
 M backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
 M backend/src/main/java/com/mergebase/foundation/StaffFilter.java
 M backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
 M backend/src/test/java/com/mergebase/identity/infrastructure/ContributionFixture.java
 M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
 M backend/src/test/java/com/mergebase/verification/GatewayFixture.java
 M backend/src/test/resources/finance-upgrade.sql
 M backend/src/test/resources/fixture.sql
 M contracts/lifecycles.json
 M contracts/openapi/mergebase.json
 M docs/ARCHITECTURE_DECISIONS.md
 M docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md
 M docs/CONTRIBUTION_VERIFICATION_ARCHITECTURE.md
 M docs/FINANCIAL_DOMAIN_ARCHITECTURE.md
 M docs/FUNDING_ACTIVATION_ARCHITECTURE.md
 M scripts/verify-native.ps1
?? backend/src/main/java/com/mergebase/contributions/application/CandidateEvidence.java
?? backend/src/main/java/com/mergebase/finance/infrastructure/PayoutSimulation.java
?? backend/src/main/resources/db/migration/V0022__resolution.sql
?? backend/src/test/java/com/mergebase/admin/infrastructure/ResolutionProbe.java
?? backend/src/test/java/com/mergebase/finance/infrastructure/MovementProbe.java
?? backend/src/test/java/com/mergebase/finance/infrastructure/PayoutSimulationTest.java
?? docs/B12_IMPLEMENTATION_REPORT.md
?? docs/WINNER_RESOLUTION_ARCHITECTURE.md
```

## Y — Remaining limitations

Qualification uses synthetic identities, PR observations and local payment evidence. B16 adapter work and B17 production qualification remain pending. Hosted CI, provider custody, actual identity assurance, operational dispute and correction policy, quarantine release, refunds, replacement execution and production load validation remain outside this checkpoint. Ties and missing facts can keep obligations open. Human findings require independent substantive review. The matrix distinguishes code inspection from executed scenarios. Not every interleaving, staff projection, dispute acknowledgment or mid-flight failure has its own automated reproduction.

## Z — Final implementation disposition

**READY FOR SEPARATE FINAL ENGINEERING AUDIT**

Changes remain local, unstaged and uncommitted. No B13 work or real financial activity.

## Subsequent independent review

The counts and readiness statement above describe the original implementation checkpoint. The [final audit](B12_FINAL_AUDIT.md) records subsequent fixes, additional assertions and final counts.
