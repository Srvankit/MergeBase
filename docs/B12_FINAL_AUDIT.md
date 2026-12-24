# B12 independent final engineering audit

## A — Executive disposition

**PASSED WITH DOCUMENTED LIMITATIONS**. This review concerns the local simulation. Neither technical acceptance nor a selected winner authorizes a transfer.

## B — Repository integrity

At entry, C:/Users/AnkitAccess/Downloads/MergeBase was on feature/b12-winner-resolution-financial-integrity, tracking origin/feature/b12-winner-resolution-financial-integrity at 0 ahead and 0 behind. HEAD was 6412df218e91a98bf5a5a27ef291e3baac30e30e. All 29 IDs in the B11 implementation ancestry list and B11 89c15b48f7157b030225a06d48f28bb5936b4220 passed individual merge-base checks (30/30). backup/f15-recovery pointed to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. No in-progress operation or staged file. Initial status matched the 37-file checkpoint exactly (29 modified, eight new).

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

## C — Canonical inventory

Extracting CREATE TABLE names from the 22 migrations matched 44 of 53 draft business tables, including winner_decision, settlement, payout, refund and dispute. V0001–V0021 matched HEAD after Git line-ending normalization. V0022 alone evolves storage. Controller method/path extraction matched 54/73 OpenAPI operations (identity 11, staff 7, tenancy 3, repository 3, learning 5, governance 7, finance 5, discovery 5, competition 4 and contributions 4). The two credential restrictions and partial staff reports leave 51 configured success paths. This is a mapping count. No new public endpoint. The canonical catalogue retains 30 events, 32 policies and 74 transitions. Zero new dependencies, finalized frontend edits or historical migration edits.

## D — Architecture reconciliation and evidence index

The [decision record](WINNER_RESOLUTION_ARCHITECTURE.md) describes all 17 decisions. D1–3 map to J, D4 to K/L, D5 to L/M, D6 to O, D7 to P, D8 to Q, D9 to R, D10 to S, D11 to F/P, D12 to J, D13 to U, D14 to M, D15 to K, D16 to N and D17 to R. SQL symbols refer to V0022 unless otherwise specified. Named journey methods are in IdentityIT.CompanyTenancy. The [implementation register](B12_IMPLEMENTATION_REPORT.md) supplies original requirement text and the earlier run. The following keys associate each register row with its method, location, result and remediation. Runtime evidence is limited to named exercises. Remaining predicates are source or schema inspection. Neither the 382 original requirements nor the 220 audit rows are extra tests.

| Key | Decision and implementation | Method and observation | Finding / disposition |
| --- | --- | --- | --- |
| B | All, Git metadata | Branch, initial inventory, graph and recovery comparisons in B | Verified |
| C | D1–17, contracts and V0022 | SQL table and route extraction against canonical draft and OpenAPI in C | Matched |
| J | D1–3, D12, resolution_candidates, resolution_command, PostgresContributions | SQL and Java review plus compareAcceptedRevisionsAndSerializeJudges, unresolvedAndRejectedClaimsNeedSeparateRelease and all-mode journey. Latest accepted work only, ties refused, one winner, unchanged balances | F2 addressed. Quality of rationale remains human |
| K | D1, D4, D15, StaffGateway, ops_live, resolution_provision and resolution_authority | Signature and row-lock inspection plus thresholdDoesNotReleaseOrRebindAuthority, alias denial, expired proof and revocation cases | F1 addressed. Synthetic only |
| L | D4–6, D15, Operators.decide, resolution_command and resolution_balanced | Authorization replay and race, conditional context and reservation fault in settleJourney. One materialized entitlement and one reserve journal | Verified within tested orders |
| M | D5, D14, PayoutSimulation and resolution_dispatch | Simulator key/profile tests, dispatch fault and repeated dispatch after unknown. No provider under candidate read transaction. Single execution constraint | Verified locally. Replacement refused |
| N | D7, D14, D16, resolution_receive and resolution_transition | contradictoryMovementUnderQuarantine, concurrent observations, mismatch, distinct movements, post-completion failure, retained conflict. Correlation checks also inspected in Java and SQL | F3 addressed. No correction |
| O | D6, finance_balance, finance_complete, resolution_post, resolution_balanced | Native posting sums and exact account assertions, B08 mutation tests and test_contribution_plans. Amounts and categories in O | Conservation checked |
| P | D7, D11, dispute_ack, resolution_report and dispute branch | disputeAcknowledgmentIsScopedAndNonFinancial, quarantine fixtures, report inspection. Acknowledgment remains open and replay is inert | F4 addressed. No economic authority |
| F | D7, D11, deferred_refund trigger and absence of correction or release commands | Schema and route inspection. No enabled refund, reversal, write-off or discrepancy release workflow | Approved refusal |
| Q | D8, D15, D17, resolution_release and resolution_release_guard | Recovery threshold, provider hold, rejected and expired changes cases, rollback and claim race. Other grounds inspected in CASE branches | Personal release preserved |
| R | D9, D17, competition_busy, competition_seats, resolution_occupancy, competition_jobs | releasedSubmissionCanWinWithoutReplacementCapacity in all modes, B10 capacity/FIFO suite, post-suite commitment and occupancy queries | Protected seats retained to cutoff |
| S | D10, resolution_close | Closure attempted at unknown, under discrepancy, with injected outbox fault and after completion | Only reconciled case closes |
| T | D1–17, resolution_lock, B01 Commands, resolution_audit, identity_event | Transaction inspection plus races and injected failures in T. Database counters and aggregate versions verified | Bounded orders only |
| U | D13, D15, OperatorController, StaffFilter, competition_page, finance_read, resolution_report | Route, role, ownership, projection and gateway review plus both POSTs and report reads. No raw proofs in successful responses | Partial reporting as noted |
| V | D1–17, scripts/verify-native.ps1, finance-upgrade.sql and isolated archive | Fresh, repeat, populated history and restart comparisons in V | Local qualification |
| W | Regression logs | Counts and failures in W | Local scope |
| X | Native plans and service timers | Bounded measurements in X | No throughput qualification |
| Y | D11–17, implementation restrictions and downstream decisions | Deferred policy and release gates in Y | Deferred |
| Z | Git content and branch | See Z and external checkpoint response for post-commit evidence | Conditional on final checks |

## E — Engineering register

| Requirements | Evidence |
| --- | --- |
| WR01, WR02, WR03 | B |
| WR04, WR05, WR06, WR07 | C |
| WR08 | O |
| WR09, WR10 | C |
| WR11, WR12, WR13, WR14, WR15, WR16, WR17, WR18, WR19, WR20 | J |
| WR21, WR22, WR23, WR24 | K |
| WR25, WR26, WR27, WR28, WR29, WR30, WR31, WR32, WR33, WR34, WR35 | J |
| WR36, WR37, WR38, WR39, WR40, WR41, WR42, WR43, WR44, WR45, WR46, WR47 | L |
| WR48 | F |
| WR49, WR50, WR51, WR52, WR53, WR54 | M |
| WR55, WR56, WR57, WR58, WR59, WR60 | N |
| WR61 | M |
| WR62 | V |
| WR63, WR64, WR65, WR66, WR67, WR68, WR69, WR70, WR71 | O |
| WR72, WR73 | F |
| WR74, WR75, WR76 | P |
| WR77, WR78 | F |
| WR79 | P |
| WR80, WR81, WR82, WR83, WR84, WR85 | Q |
| WR86, WR87 | R |
| WR88 | S |
| WR89, WR90, WR91, WR92 | T |
| WR93, WR94 | U |
| WR95 | V |
| WR96 | T |
| WR97 | V |
| WR98 | W |
| WR99 | Y |
| WR100 | Z |

## F — Scenario register

| Scenarios | Evidence |
| --- | --- |
| S001, S002, S003 | B |
| S004, S005, S006, S007 | C |
| S008, S009, S010, S011, S012, S013, S014, S015 | J |
| S016, S017, S018, S019 | K |
| S020, S021, S022, S023, S024, S025 | J |
| S026, S027, S028, S029 | T |
| S030, S031, S032, S033, S034 | J |
| S035, S036, S037, S038 | L |
| S039, S040, S041, S042, S043, S044 | K |
| S045, S046, S047, S048, S049, S050, S051, S052, S053, S054 | L |
| S055, S056, S057, S058, S059, S060, S061, S062 | M |
| S063, S064, S065, S066, S067, S068, S069 | N |
| S070, S071 | M |
| S072 | V |
| S073 | T |
| S074 | M |
| S075, S076, S077, S078, S079, S080, S081, S082, S083, S084, S085, S086, S087, S088, S089, S090, S091, S092 | O |
| S093, S094 | F |
| S095, S096, S097, S098, S099, S100, S101 | P |
| S102, S103, S104, S105, S106, S107 | F |
| S108 | P |
| S109, S110, S111, S112, S113, S114, S115, S116, S117, S118, S119, S120, S121 | Q |
| S122, S123, S124, S125 | R |
| S126 | S |
| S127, S128, S129, S130, S131, S132, S133 | T |
| S134, S135, S136 | U |
| S137, S138 | V |
| S139 | W |
| S140 | Z |

## G — Safeguards and supplemental cases

| Requirements | Evidence |
| --- | --- |
| SG01 | J |
| SG02 | K |
| SG03 | K |
| SG04 | Q |
| SG05 | Q |
| SG06 | T |
| SG07 | P |
| SG08 | L |
| SG09 | M |
| SG10 | O |
| SG11 | F |
| SG12 | P |
| SG13 | P |
| SG14 | L |
| SG15 | C |
| D1201, D1202, D1203 | J |
| D1204, D1205, D1206 | K |
| D1207, D1208, D1209, D1210 | Q |
| D1211, D1212, D1213 | T |
| D1214, D1215, D1216, D1217 | P |
| D1218, D1219 | L |
| D1220, D1221, D1222 | M |
| D1223 | V |
| D1224, D1225, D1226, D1227 | P |
| D1228 | L |
| D1229 | F |
| D1230 | T |
| D1231, D1232, D1233, D1234, D1235, D1236, D1237, D1238, D1239, D1240, D1241, D1242, D1243, D1244, D1245, D1246, D1247, D1248 | K |
| D1249, D1250 | Y |
| D1251, D1252, D1253, D1254, D1255, D1256, D1257, D1258, D1259, D1260, D1261, D1262, D1263, D1264, D1265, D1266, D1267, D1268, D1269, D1270, D1271, D1272, D1273, D1274 | N |
| D1275 | T |
| D1276 | V |
| D1277, D1278 | U |
| D1279 | N |
| D1280 | Y |
| D1281, D1282, D1283 | Q |
| D1284, D1285, D1286, D1287, D1288, D1289, D1290, D1291 | R |
| D1292, D1293, D1294, D1295, D1296, D1297 | Q |
| D1298, D1299, D1300 | T |
| D1301, D1302, D1303, D1304 | R |
| D1305 | Q |
| D1306 | R |
| D1307 | T |
| D1308 | V |
| D1309 | U |
| D1310 | Q |

## H — Independent audit modules

| ID | Requirement | Evidence and result key |
| --- | --- | --- |
| FA01 | Repository identity. | B |
| FA02 | Branch and upstream integrity. | B |
| FA03 | Exact starting HEAD. | B |
| FA04 | Previous milestone ancestry. | B |
| FA05 | F15 recovery checkpoint. | B |
| FA06 | Changed-file inventory. | B |
| FA07 | Canonical database inventory. | C |
| FA08 | Canonical API inventory. | C |
| FA09 | Canonical lifecycle inventory. | C |
| FA10 | Canonical event inventory. | C |
| FA11 | Architecture decision traceability. | C |
| FA12 | Implementation scope enforcement. | C |
| FA13 | Authoritative candidate identity. | J |
| FA14 | Immutable specification binding. | J |
| FA15 | Exact accepted attempt binding. | J |
| FA16 | Verified revision binding. | J |
| FA17 | Historical technical acceptance preservation. | J |
| FA18 | Complete eligible candidate set. | J |
| FA19 | Specification-based comparative findings. | J |
| FA20 | Independent adjudicator authority. | K |
| FA21 | Historical conflict enforcement. | K |
| FA22 | Exclusive Assignment resolution. | J |
| FA23 | Limited Competition resolution. | J |
| FA24 | Open Race resolution. | J |
| FA25 | Deadline enforcement. | J |
| FA26 | Unresolved candidate protection. | J |
| FA27 | Genuine tie handling. | J |
| FA28 | Immutable winner decision enforcement. | J |
| FA29 | Single-winner uniqueness. | J |
| FA30 | Winner resolution concurrency. | J |
| FA31 | Trusted identity attestation. | K |
| FA32 | Authoritative pseudonymous person identity. | K |
| FA33 | Cross-account conflict enforcement. | K |
| FA34 | Adjudication capability provisioning. | K |
| FA35 | Exceptional release capability provisioning. | K |
| FA36 | Capability revocation. | K |
| FA37 | Financial Administrator authority. | K |
| FA38 | Dispute Administrator authority. | K |
| FA39 | Person-level separation of duties. | K |
| FA40 | Command-specific MFA. | K |
| FA41 | Five-minute financial proof age. | K |
| FA42 | Purpose-bound proof validation. | K |
| FA43 | Attestation replay restrictions. | K |
| FA44 | Current authority revalidation. | K |
| FA45 | Independent financial authorization. | L |
| FA46 | Financial entitlement uniqueness. | L |
| FA47 | Stable settlement candidate identity. | L |
| FA48 | Synthetic versus production identity isolation. | M |
| FA49 | Derived settlement eligibility. | L |
| FA50 | Atomic settlement materialization. | L |
| FA51 | Independent settlement authorization. | L |
| FA52 | Durable payout execution intent. | M |
| FA53 | Stable execution identity. | M |
| FA54 | Simulated provider isolation. | M |
| FA55 | Provider evidence authentication. | M |
| FA56 | Beneficiary binding. | M |
| FA57 | Amount and currency binding. | M |
| FA58 | Definitive success handling. | M |
| FA59 | Definitive failure handling. | M |
| FA60 | Unknown outcome handling. | M |
| FA61 | Held settlement behavior. | M |
| FA62 | Replacement execution restrictions. | M |
| FA63 | Approved recovery authorization. | M |
| FA64 | Provider reconciliation integrity. | M |
| FA65 | Contradictory success evidence after failure. | N |
| FA66 | Durable payout discrepancy evidence. | N |
| FA67 | Independent authoritative confirmation. | N |
| FA68 | Exceptional failed-to-completed transition. | N |
| FA69 | Held-to-processing-to-completed settlement reconciliation. | N |
| FA70 | No replacement execution during reconciliation. | N |
| FA71 | Exactly-once local payout accounting. | N |
| FA72 | Duplicate confirmation handling. | N |
| FA73 | Contradictory failure after completion. | N |
| FA74 | Earlier execution evidence preservation. | N |
| FA75 | Distinct provider movement handling. | N |
| FA76 | Quarantine preservation after reconciliation. | N |
| FA77 | Integer minor-unit accounting. | O |
| FA78 | Immutable funded reward. | O |
| FA79 | Established platform fee policy. | O |
| FA80 | Deferred fee preservation. | O |
| FA81 | Payable account integrity. | O |
| FA82 | Reserve journal integrity. | O |
| FA83 | Payout journal integrity. | O |
| FA84 | Balanced posting enforcement. | O |
| FA85 | Historical journal immutability. | O |
| FA86 | Historical posting immutability. | O |
| FA87 | Financial obligation conservation. | O |
| FA88 | Duplicate accounting prevention. | O |
| FA89 | Reconciliation versus mathematical balance. | P |
| FA90 | Unallocated funding preservation. | P |
| FA91 | Ordinary terminal personal release. | Q |
| FA92 | Exceptional personal release. | Q |
| FA93 | Seven-day recovery review eligibility. | Q |
| FA94 | Immutable release evidence. | Q |
| FA95 | Global effective commitment invariant. | Q |
| FA96 | D17 protected competition capacity. | R |
| FA97 | Exclusive Assignment protected occupancy. | R |
| FA98 | Limited Competition protected occupancy. | R |
| FA99 | Open Race zero-reserved-seat semantics. | R |
| FA100 | Strict FIFO preservation. | R |
| FA101 | Cross-bounty commitment concurrency. | R |
| FA102 | Deadline-based effective expiration. | R |
| FA103 | No automatic personal commitment reactivation. | Q |
| FA104 | Historical winner eligibility preservation. | Q |
| FA105 | Bounty closure prerequisites. | S |
| FA106 | No-winner financial disposition. | P |
| FA107 | Refund-processing deferral. | F |
| FA108 | Dispute acknowledgment restrictions. | P |
| FA109 | Issue-wide financial quarantine. | P |
| FA110 | Transaction coordination. | T |
| FA111 | Semantic idempotency. | T |
| FA112 | Trusted audit attribution. | T |
| FA113 | Transactional outbox integrity. | T |
| FA114 | Authorized API projections. | U |
| FA115 | Migration and historical preservation. | V |
| FA116 | Controlled restart durability. | V |
| FA117 | Complete automated regression. | W |
| FA118 | Performance and resource qualification. | X |
| FA119 | Future milestone handoff. | Y |
| FA120 | Final repository and commit integrity. | Z |

## I — Additional final verification

| ID | Requirement | Evidence and result key |
| --- | --- | --- |
| AV001 | Exact B12 repository checkpoint verified. | B |
| AV002 | All 30 previous milestone ancestors preserved. | B |
| AV003 | F15 recovery checkpoint preserved. | B |
| AV004 | Actual canonical table inventory reconciled. | C |
| AV005 | Actual API operation inventory reconciled. | C |
| AV006 | Actual event inventory reconciled. | C |
| AV007 | Historical migration checksums preserved. | V |
| AV008 | All 382 original tracked requirements reconciled. | W |
| AV009 | Critical requirements have appropriate executable evidence. | W |
| AV010 | No unsupported verification claims remain. | W |
| AV011 | Winner resolution cannot precede the authoritative deadline. | J |
| AV012 | Unresolved potentially eligible candidates block ordinary resolution. | J |
| AV013 | Held contributors cannot be silently excluded. | J |
| AV014 | Comparative findings bind to immutable specification evidence. | J |
| AV015 | Genuine unresolved ties remain unresolved. | J |
| AV016 | All three competition modes preserve one winner. | J |
| AV017 | Winner evidence preserves exact accepted revision. | J |
| AV018 | Historical winner decisions cannot be silently replaced. | J |
| AV019 | Concurrent resolution cannot create multiple winners. | J |
| AV020 | Winner resolution creates no unauthorized financial effects. | J |
| AV021 | Same-person alternate accounts cannot satisfy independence. | K |
| AV022 | Current explicit adjudication capability is required. | K |
| AV023 | Current explicit exceptional release capability is required. | K |
| AV024 | Generic administrative authority is insufficient. | K |
| AV025 | Capability revocation is authoritatively enforced. | K |
| AV026 | Applicable identity attestations remain purpose-bound. | K |
| AV027 | Financial MFA proof age is enforced. | K |
| AV028 | Financial authorization remains independent from adjudication. | K |
| AV029 | Beneficiary and sponsor conflict restrictions remain enforced. | K |
| AV030 | Synthetic identity assurance cannot authorize production operations. | K |
| AV031 | Derived settlement candidate identity remains stable. | L |
| AV032 | Duplicate financial reservation is prevented. | L |
| AV033 | Settlement creation and reservation accounting remain atomic. | L |
| AV034 | Durable execution intent precedes provider interaction. | M |
| AV035 | Provider interaction remains outside database transactions. | M |
| AV036 | Unknown payout outcome cannot initiate blind retry. | M |
| AV037 | Definitive failure preserves applicable payable obligation. | M |
| AV038 | Recovery requires approved independent authority. | M |
| AV039 | Original execution history remains preserved. | M |
| AV040 | Real payment execution remains disabled. | M |
| AV041 | Contradictory callback establishes discrepancy without payout completion. | N |
| AV042 | Contradictory callback alone creates no payout journal. | N |
| AV043 | Independent authoritative confirmation is required. | N |
| AV044 | Exact original execution identity is required. | N |
| AV045 | Exact beneficiary, reward and currency are required. | N |
| AV046 | Exceptional failed-to-completed transition remains narrowly controlled. | N |
| AV047 | Held-to-processing-to-completed reconciliation creates no replacement execution. | N |
| AV048 | Independently confirmed movement receives one local accounting effect. | N |
| AV049 | Duplicate independent confirmation creates no duplicate journal. | N |
| AV050 | Concurrent reconciliation preserves a single local accounting effect. | N |
| AV051 | Failure evidence after completion preserves historical completion. | N |
| AV052 | Failure evidence after completion creates no automatic reversal. | N |
| AV053 | Earlier execution evidence remains preserved. | N |
| AV054 | Distinct provider movements are not incorrectly merged. | N |
| AV055 | Successful reconciliation does not release quarantine. | N |
| AV056 | Reserve journal uses approved account combinations. | O |
| AV057 | Payout journal uses approved account combinations. | O |
| AV058 | Every committed journal balances. | O |
| AV059 | Historical journal and posting immutability is enforced. | O |
| AV060 | Immutable reward cannot be increased through settlement. | O |
| AV061 | Deferred fee remains deferred. | O |
| AV062 | Financial obligation conservation is maintained. | O |
| AV063 | Mathematical balance is not misreported as complete reconciliation. | P |
| AV064 | Funding and payout discrepancies remain independently distinguishable. | P |
| AV065 | Existing issue-wide quarantine remains authoritative. | P |
| AV066 | Exceptional personal release removes only the applicable personal restriction. | Q |
| AV067 | Historical Submitted state remains preserved. | Q |
| AV068 | Exclusive Assignment retains protected occupancy before cutoff. | R |
| AV069 | Limited Competition retains protected occupancy before cutoff. | R |
| AV070 | Independently available Limited Competition capacity remains usable. | R |
| AV071 | Open Race retains zero-reserved-seat semantics. | R |
| AV072 | Protected capacity is not double-counted. | R |
| AV073 | Replacement direct claims into protected capacity are refused. | R |
| AV074 | Replacement FIFO promotion into protected capacity is refused. | R |
| AV075 | Cross-bounty commitment creation remains consistent. | R |
| AV076 | Concurrent reservation acceptance preserves participant eligibility limits. | R |
| AV077 | Effective capacity expiration occurs at authoritative cutoff. | R |
| AV078 | Delayed cleanup cannot permit replacement participation. | R |
| AV079 | Repository restoration cannot reactivate released commitments. | Q |
| AV080 | Historical contribution progression preserves a subsequent valid commitment. | Q |
| AV081 | Personal release preserves applicable winner eligibility. | Q |
| AV082 | Seven-day recovery eligibility does not automatically release commitments. | Q |
| AV083 | Duplicate personal release produces no duplicate effect. | Q |
| AV084 | Unauthorized early protected capacity release is refused. | Q |
| AV085 | Commitment and capacity state remain consistent after rollback. | Q |
| AV086 | Bounty closure requires completed applicable settlement. | S |
| AV087 | No-winner financial obligations remain visible. | P |
| AV088 | Refund execution remains intentionally disabled. | F |
| AV089 | Dispute acknowledgment creates no financial authority. | P |
| AV090 | Authorized projections protect confidential identity and financial evidence. | U |
| AV091 | Fresh PostgreSQL migration succeeds. | V |
| AV092 | Populated V0021 upgrade preserves historical records. | V |
| AV093 | All 16 historical comparison categories remain valid. | V |
| AV094 | Controlled restart preserves financial discrepancy evidence. | V |
| AV095 | Controlled restart preserves commitment release evidence. | V |
| AV096 | All original F14 integration scenarios remain preserved. | W |
| AV097 | Complete frontend regression remains passing. | W |
| AV098 | Production release blockers remain explicitly documented. | Y |
| AV099 | Final changed-file inventory contains only approved B12 work. | Z |
| AV100 | Audited final tree matches the finalized local commit exactly. | Z |

## J — Winner resolution

D1–3 and D12. The local join starts from submitted claims, retaining rows without reviews. The latest attempt, exact head, merge identity, contributor, edition and current independent checks are compared before committing a decision. Rejected rows are retained but excluded from the eligible comparison. Missing, restricted, nonterminal or uncorroborated work does not silently become a loss. A decision needs an elapsed deadline and findings for each eligible review in criterion order. There is no speed-based preference. The all-mode test also selects previously released work. The two-candidate race preserves the other review and refuses an explicit tie. Completeness checks cannot assess the human merits of prose.

## K — Identity and staff authority

D15. StaffGateway verifies the pinned gateway key, issuer, audience, validity interval, purpose, subject, enrollment, session, command hash, unique key and phishing-resistant synthetic assurance. Staff credentials remain local/test only. ops_live locks the current operator and session. Operator epoch changes invalidate old sessions. resolution_authority checks live capabilities and a maximum five-minute assurance window. Party comparison uses independently enrolled pseudonyms. The same-person administrator was denied even with a separate login. Missing association fails closed. The owner provisioning path retains the original pseudonym across revocation and rejects substitution. The authenticated owner and external identity authority remain trust assumptions. No person mapping or raw assertion belongs in a public response.

## L — Financial authorization

D4. The immutable decision ID identifies both the candidate and the later settlement. The command receipt is a separate identifier. The finance operator supplies a conditional context tag and keyed assertion. Re-read current provider evidence, then lock and recheck the authoritative decision, actors, obligation, holds and amount. A disabled or revoked adjudicator fails closed. Competing submissions of one financial command converge on one settlement. Unique winner and operation keys also guard distinct requests. A stale context cannot be repurposed as another entitlement.

## M — Settlement and simulation

D5 and D14. An authorized reservation precedes processing. Dispatch records exactly one pending payout and execution reference. Provider interaction occurs outside the database transaction. Unknown and failure retain payable and put settlement on hold. Repeated ordinary dispatch cannot replace the original payout. PayoutSimulation separates observation and callback keys, signs the event context, validates the envelope and rejects shared keys or non-local activation. No provider credentials or external payment connection were used.

## N — Contradictory payout evidence

D16. The native contradiction path retains failure, then records conflicting success under quarantine. Repetition alone leaves payable outstanding. A mismatched beneficiary is rejected. A separate signed observation matching the original movement permits failed → completed. Settlement advances held → processing → completed in the same transaction, without running dispatch. The payout ID and execution key survive. Simultaneous confirmations produce one payout journal. A later failure or another distinct movement retains evidence without a second local posting or reversal. A second externally reported movement is a discrepancy requiring future corrective policy.

## O — Accounting

D6. Independent test SQL sums persisted signed_minor by ledger account, separately checks exactly two lines and zero sum for each journal, and compares settlement amount with the original reward. Values below are USD cents with debit positive.

| Step for USD 100 reward | Clearing | Unallocated | Deferred fee | Obligation | Payable |
| --- | ---: | ---: | ---: | ---: | ---: |
| Confirm gross | 11000 | -11000 | 0 | 0 | 0 |
| Activate, accept and resolve | 11000 | 0 | -1000 | -10000 | 0 |
| Reserve, dispatch or hold | 11000 | 0 | -1000 | 0 | -10000 |
| Confirm movement | 1000 | 0 | -1000 | 0 | 0 |

The table expresses journal arithmetic. The USD 25.05 fixture exercises rounding of the 10% fee to 251 cents. The separate original journey preserves Studio proposal, Ada consent, simulated confirmation, Lin claim, first submission, changes requested, same-PR second attempt and independent acceptance. Two attempts survive. The B11 checkpoint produces no winner or settlement. A later explicit adjudication changes no balance. Authorization reserves only 2505. Dispatch creates one execution. Confirmed movement clears payable, leaving clearing 251 and deferred fee −251. No revenue, refund, release of quarantine or reputation effect follows.

## P — Quarantine, disputes and refunds

The discrepancy constraint distinguishes funding evidence from payout observations. The issue predicate filters sensitive writes without erasing historical activity. Reports distinguish posted movement, funding discrepancy, payout contradiction, multiple movements and ongoing quarantine. A supported acknowledgment updates only acknowledgment evidence and version. A finance operator was denied, the dispute operator succeeded and replay left version two with state open. An old tag on a new command was refused. B12 has no public dispute-opening command. The restricted test fixture supplied a pre-existing inquiry. No-winner obligations and confirmed unallocated funding remain reportable. Refund writes remain disabled.

## Q — Personal release

The winning transaction releases previously unreleased submitted claims including accepted non-winners. Tests exercise explicit rejection, exhausted changes, provider hold and a prolonged review. The seven-day threshold enables a review and never releases on its own. SQL also requires the applicable closure attestation, repository visibility loss or durable quarantine for the other grounds. These three specific release branches received predicate review. Released claims remain submitted. Later review, selection or repository restoration cannot reallocate personal commitment.

## R — Protected seats

The seat query includes submitted claims irrespective of personal release. A direct claim or outstanding offer consumes capacity once. The worker respects FIFO. The all-mode test observes zero reserved seats in race, one protected exclusive seat with a waiting competitor, and two occupied limited seats after admitting a second hunter. It observes zero effective seats at cutoff before cleanup and later selects the original contributor. The independent post-suite query groups effective personal commitments by participant and checks the capacity invariant separately.

## S — Queue and closure

Waiting → expired preserves the ticket. Effective expiry is time-based before persistence. No cutoff transition authorizes a replacement. Closure requires completed settlement and payout journal, reconciled claims, no remaining queue work, no competing unresolved funding, dispute or issue quarantine. Unknown and contradictory outcomes block closure. Final success can close only the clean case. Later discrepancy evidence cannot roll back a historical close.

## T — Transactions, concurrency and rollback

The database locks submitted participants in sorted order, then issue, bounty, competition and funding state. A changed participant set forces rollback. Staff session and authority are checked again in the B01 transaction. External facts use a bounded observation window, not a distributed transaction.

| Ordering | Method and observed control |
| --- | --- |
| Competing judges | Barrier with two staff identities and a single context. One wins. The losing review survives. |
| Competing authorizations | Two simultaneous requests using one semantic key plus replay. Persisted settlement and reservation count stay at one. |
| Authority loss | Controlled owner revocation during the provider read before the economic transaction. The original decision cannot reserve. |
| Dispatch vs quarantine | Inspection of issue serialization and quarantine checks plus controlled post-dispatch contradiction. Dispatch requires authorized state and a clean issue. |
| Duplicate confirmations | Parallel service calls on one movement. One execution and one journal. |
| Conflict vs observation | Ordered failure, repeated contradiction, invalid observation, rollback and simultaneous valid observations. |
| Reconciliation vs replacement | Repeat dispatch after unknown refused. No replacement method exists. Reconciliation uses only the existing execution. |
| Release vs cross-bounty claim | Barrier with one participant and a second bounty. A stale or busy response can be retried after release. Final state contains only one personal commitment. |
| Release vs reservation | A valid outstanding offer cannot coexist with an unreleased submission. B10 reservation tests cover acceptance and exclusion. The shared participant lock serializes transitions. No artificial double commitment inserted. |
| Release vs FIFO | Sweep and release start together. The exclusive head remains waiting until cutoff. |
| Occupancy vs deadline | Controlled deadline change, read before sweep, then worker. Effective expiration does not require cleanup. |
| Close vs financial change | Unknown refusal, clean completion, contradiction blocking closure and later evidence after clean close. |

Injected event failures check winner and personal release, authorization, execution, movement and closure rollback. Post-suite SQL compares aggregate versions to domain event counts. These tests combine controlled ordering, true parallel submissions and inspection. They do not exhaust thread schedules or directly race every pair.

## U — API and audit

The existing POST /api/v1/admin/settlements/{id}/authorization and POST /api/v1/admin/disputes/{id}/acknowledgements use separate purposes, the operator session, strict body, origin, CSRF, conditional tag, idempotency key and signed proof. Reports also use role and target filters. The canonical staff report is still partial. A report capability grants no economic authority. B01 records the authenticated actor and target. Provider/system actions use correlation and evidence references. Participant projections distinguish personal release, seat, winner and hold. Sensitive mappings stay in restricted database rows. No delivery or notification side effects were added.

## V — PostgreSQL migration and restart

The native run applied 22 migrations fresh, upgraded in steps through V0021 and V0022 and reported zero on repeat. The early populated transactional rehearsal compared the old projection without new nullable columns and excluded only the newly added payable account from historical ledger rows. The separate archived-HEAD rehearsal uses independently populated V0021 and compares all original columns across funding, bounty, claim, queue_entry, submission, attempt, technical_review, journal, posting, ledger_account, webhook_receipt, operator, account, audit_event, outbox and command_receipt. It applies the exact working V0022 inside a rollback transaction. Only the isolated verification cluster receives this data.

All 16 comparisons matched. The baseline contained 39 active, four closed and one paused bounty, 11 submitted and 11 active claims, six waiting entries, two offers, five changes requests, one rejection, four acceptances, 13 discrepancies and eight unallocated confirmations. The archive run is outside the final test total.

The orderly restart snapshot includes contribution records, winner, settlement, payout, payout observations, dispute acknowledgment, all claims, queue rows, funding, journals, postings, dispute receipts, command IDs, audit and event history. Before and after snapshots matched. No replacement was initiated. This exercises durable end states, not a crash during transport, a mid-command power failure or unbounded recovery time.

## W — Regression

Maven clean package and dependency convergence passed. Native verification and independent post-test checks passed. 48 unit/component + 13 architecture + 173 native = 234 backend with zero failures, errors or skips. Four new native test methods extend the initial 230 and existing journeys have additional assertions. The initial implementation run and its earlier failure history remain in the implementation report.

Frontend Node tests passed 603/603 including F14 A–J (10/10). Combined 837/837, zero failures, errors or skips on the final runs. Canonical verification passed across 14 modules, 18 gates, 81 foreign keys and 74 transitions. Draft verification rejected 11 negative cases and validated 24 diagrams. Both OpenAPI descriptions passed Redocly minimal validation. No separate browser, hosted CI or production run is claimed.

Audit iteration history in ignored coverage logs. b12audit1 failed compilation because a new nested helper shadowed an existing helper. Renaming it fixed compilation. b12audit2 passed packaging but three of six focused tests errored because the rename also changed the SQL fixture call. Restoring the actual function name fixed all three. b12audit3 passed 6/6 focused tests. b12audit4 is the complete backend run. Expected rejection, rollback and partial-schema messages are excluded from failure counts only when their corresponding assertions passed.

## X — Findings and local measurements

| ID / severity | Evidence and impact | Remediation and status |
| --- | --- | --- |
| F1 P1 D15 | resolution_provision tested only the active person_ref. Revocation cleared that field and allowed a later different binding to bypass historical association checks. | Retain enrolled_person independently of current proof. Deny rebind, retain revocation, recheck the adjudicator under lock before reserve. thresholdDoesNotReleaseOrRebindAuthority and the authority-loss interleaving passed. Closed locally. |
| F2 P2 D2/D3 | Text extraction accepted a string instead of a Boolean tie decision. Additional unbound review keys could pollute stored comparative evidence. | Require JSON false and exact eligible key count in addition to per-review checks. SQL inspection plus tie and valid comparative cases. Closed. |
| F3 P2 D16 | Reports exposed a general conflict marker but could not distinguish multiple movements and funding discrepancies. Cross-issue delivery and movement identity checks lacked shared serialization. Exceptional confirmation skipped the newer-terminal check. | Report separate flags, serialize receipt and movement keys and apply temporal ordering during exceptional reconciliation. Verify distinct movement retention and report values after completion. Cross-issue serialization additionally inspected. Closed. |
| F4 P2 D11/D17 | The original suite did not exercise successful dispute acknowledgment or each released-seat mode. Runtime startup privilege checks omitted refund and dispute although verification SQL included them. | Added native API, mode, cutoff, revocation, accounting and rollback coverage. Extended runtime privilege guard. Closed. |

The native fixture contained 7 winners, 3 settlements, 3 payouts, 187 journals, 23 submissions, 29 attempts and 24 reviews. PostgreSQL EXPLAIN ANALYZE in test_contribution_plans measured the following representative reads.

| Plan | ms |
| --- | ---: |
| Candidate function across seven winner rows, sequential scan | 69.761 |
| Settlement primary key and unique payout lookup | 0.026 |
| Payout conflict receipts, sequential scan on small fixture | 0.031 |
| Beneficiary history, limited join with payout index | 0.044 |
| Funding and payout journal hash join | 0.077 |
| Claim lookup with release timestamp and effective seat calculation | 0.706 |
| Closure inputs, bounty scan and indexed winner, settlement and payout joins | 0.069 |

Observed end-to-end resolution 59.272–91.529 ms, authorization including fault injection, parallel calls and replay 246.847–317.611 ms, release including competing claim 886.276 ms and closure 2.898–3.028 ms. The 118 synthetic PR reads took 0.0072–0.7284 ms each. These are local service windows, not isolated SQL write or lock-wait durations. Query plans cover decision inputs. No timeout or deadlock in tested orderings. Separate lock wait instrumentation and production-scale execution remain outstanding.

Available RAM and C drive space were 429637632 and 10096799744 bytes initially, then 540450816 and 9710104576 bytes. Heavy runs were sequential, Maven bounded to 384 MB heap and native PostgreSQL to 20 connections and 32 MB shared buffers. Full native verification took 311 s. All six original clusters and four audit clusters were retained without postmaster PID files or listeners on the recorded ports (63988, 64001, 64732, 60347, 54872, 53704, 53941, 58524, 49813, 61405). Four new clusters used about 378 MB. Local verification logs and historical export remain ignored.

## Y — B13 prerequisites and later gates

| Available evidence | B13 boundary |
| --- | --- |
| Historical technical acceptance | Technical quality evidence subject to publication policy |
| Resolved winner | Competition outcome only |
| Accepted non-winner | Preserve professional value independently of selection |
| Rejected attempt | Keep reasons and revision context private pending policy |
| Exact accepted revision | Bind attempt ID, head and merge evidence |
| Immutable specification | Interpret against the original edition and criteria |
| Verified contributor | Use authorized subject link only. Never publish the person pseudonym |
| Historical repository | Preserve source identity and recheck current visibility |
| Maintainer review | Preserve reviewer authority and evidence at decision time |
| Personal release | No inference of abandonment or unreliability |
| Financial authorization | Private entitlement status only |
| Simulated completion | No professional score or proof of real funds |
| Unresolved discrepancy | Private reconciliation flag, no inference of contributor misconduct |
| Quarantine | Operational restriction only |

Keep independent dimensions and an unrated state for missing evidence. Weighting, aggregation, reliability thresholds, appeals, revocation, publication consent and public evidence redaction need B13 decisions. B14 recruitment may consume only authorized contribution evidence. B15 should use canonical winner, settlement, payout, journal, claim, bounty and audit events with authorized discrepancy reporting, without an economic override.

B16 must show technical status, selection, derived eligibility, authorization, processing, held and unknown states separately. Preserve distinct provider contradictions, quarantine, scoped financial history, acknowledgment and oversight. Never translate personal release into withdrawal or a vacant protected seat. Queue expiry and closure are separate. Follow the decision record for conditional commands.

B17 gates include real provider and independent reconciliation qualification, legal and accounting review, identity verification, staff capability provisioning, credential custody, refunds and refund accounting, financial corrections, quarantine release, independent security assessment, hosted CI, production concurrency, performance, operational scheduling and incident response. Preserve investigation of B03 authentication, B05 synchronization, frontend smoke and notification focus intermittency. No production readiness claim.

## Z — Local finalization

Final inventory is exactly the initial list in B plus docs/B12_FINAL_AUDIT.md (29 modified, nine new, 38 total). Git whitespace and credential review found no unintended artifacts or embedded credentials. The CI password match is an existing environment reference. Authorized local subject is `feat: establish authoritative winner resolution and financial integrity infrastructure (B12)`. Finalization requires a byte-for-byte Git blob comparison against the audited manifest and a single child of the starting HEAD. The self-referential commit hash, resulting tree, working status and actual upstream divergence are reported separately after creation. No push, merge, branch change, B13 implementation or real payment.
