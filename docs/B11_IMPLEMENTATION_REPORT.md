# B11 · Authoritative contribution verification and review

## A — Executive summary

This implementation binds each verified paid claim to one GitHub PR, appends immutable revision evidence and records independent human review. The simulation boundary is unchanged. A merge or a technical decision produces no winner, ledger movement, payout or public reputation. See W–Z for actual validation and limitations.

## B — Repository integrity

Started clean on feature/b11-contribution-verification-review, with no staged changes. HEAD matched its upstream, origin/develop and origin/main at the locally recorded revision below. Local main remained untouched. backup/f15-recovery points to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Each of the 29 listed checkpoint IDs passed git merge-base --is-ancestor against HEAD.

```text
C:/Users/AnkitAccess/Downloads/MergeBase
d9054a1a4ae2abc83aef63f2888559e810bd0bae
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
B10 7bb5da63d8ab10fdb1fe364c16eac09f0d7adf1a
```

## C — Canonical architecture reconciliation

| Requirement | F17 source and implementation |
|---|---|
| 1 · Persistence | draft.sql → V0021 submission, attempt and technical_review. winner_decision stays with B12 |
| 2 · Operations | API_ENDPOINT_CATALOG and ContributionController under /api/v1. Two claim attempt methods, review POST and repository governance GET |
| 3 · Requests | Attempt and Review validated as closed objects. No participant-supplied verification or reviewer ID |
| 4 · Responses | Receipt, RevisionPage, Decision, GovernancePage. Optional specification, submission ID and dated review evidence added |
| 5 · Submission | lifecycles.json, initially submitted. Latest review derives changes, accepted or rejected |
| 6 · Attempt | Creation only, immutable numbered evidence per submission. No invented state |
| 7 · Review | Pending by absence. One terminal decision per attempt |
| 8 · Transitions | Only changes permits changes → submitted. No reopening after rejection or acceptance |
| 9 · Contributor | External identity subject and PR User ID. One link per participant/provider |
| 10 · PR | Stable PR ID and unique repository/number. Same PR across revisions |
| 11 · Repository | Selected verified public base and matching numeric ID. Public fork supported |
| 12 · Issue | Provider closing relationship and numeric ID. D11 adds exact closer when closed |
| 13 · Edition | Bounty, claim and attempt pin B07 specification. Verify supplied edition |
| 14 · Deadline | Locked database time, strict exclusive upper bound |
| 15 · Claim | Active → Submitted in the initial attempt transaction only |
| 16 · Capacity | Submitted counts under existing B10 competition_seats |
| 17 · Personal allowance | competition_busy protects submitted work past cutoff |
| 18 · Revisions | Latest changes decision, prior UUID and head, new unique head before cutoff |
| 19 · Review authority | policies.json reviewer, fresh independent repository admin and selected Maintainer |
| 20 · Acceptance | Confirmed compliance, individual findings, trusted checks, exact head and timely merge |
| 21 · Quarantine | B08 issue lock and dispute receipt block decisions. Preserve existing submissions |
| 22 · Freshness | D3 bounded 60 seconds, provider calls outside command transaction |
| 23 · Events | events.schema.json submission.changed.v1, attempt.created.v1, technical_review.changed.v1 and existing claim.changed.v1 |
| 24 · Handoff | B12–B17 boundaries in Y |

39/53 canonical tables, 21 migrations, 52/73 mapped API operations including 49 success paths when configured, two restricted paths and one partial. All 30 event names remain unchanged. Zero dependency, historical migration or frontend changes. The three new tables extend the approved draft with pinned evidence. No new public operations.

## D — Decisions

The [approved decisions](CONTRIBUTION_VERIFICATION_ARCHITECTURE.md) implement D1 identity, D2 permission isolation, D3 provider evidence, D4 deadline, D5 protected commitments, D6 revisions, D7 independence, D8 quarantine and D9 private projections. D10 bars changes at cutoff while allowing justified late decisions. D11 authorizes work on closed issues solely on proof of the exact timely PR closing them. The [provider record](GITHUB_INTEGRATION_ARCHITECTURE.md) preceded implementation.

### Register evidence key

SQL identifiers refer to V0021 unless noted. Test names below are suffixes of IdentityIT.CompanyTenancy.contribution methods. Review identifies source inspection with supporting test context. It does not claim every row is a standalone assertion. Integration denotes a controlled exercise. Future work is explicitly deferred. The three matrices overlap.

| Key | Inspected implementation and observed rule | Verification | Limitation |
|---|---|---|---|
| A | B–C, controller and canonical inventory | Git, migration and contract inspection | Local refs only |
| H | contribution_actor and contribution_context enforce current owned claim or independent reviewer | AuthorityAndRollback, TwoRevisions | No live accounts |
| I | Verification.observe validates numeric IDs, head and base | Failures, GitHubPullRequestsTest | No live installation |
| K | GitHubPullRequests and Verification.checks fail closed on missing authority | ControlledReads, incompleteRelationsFailClosed, Failures | Production permissions unqualified |
| L | V0021 unique PR and claim, append-only identities | TwoRevisions and ReviewRace | Owner migrations trusted |
| N | competition_busy and competition_seats retain submitted work | LateReview, DelayedAndConcurrent | No terminal release policy |
| O | contribution_apply checks cutoff after locks | LateReview and Failures | Outage may prevent submission |
| P | contribution_reviewer checks grant and historical conflicts | AuthorityAndRollback and role predicate review | B05 scope only |
| Q | Version checks and unique previous revision chain | TwoRevisions, DelayedAndConcurrent | No extension |
| R | One conditional decision, exact head and confirmed checks | TwoRevisions, ReviewRace, ClosedIssue | No financial consequence |
| S | Issue serialization and authority fencing | FinancialHold, AuthorityAndRollback | No recovery policy |
| T | contribution_page and private Revision reads | TwoRevisions and AuthorityAndRollback | Bounded collections |
| U | B01 receipt, transaction, database triggers and events | Failures, AuthorityAndRollback, native verification | No external delivery |
| W | Verification logs and upgrade rehearsal | Sections W and X | No hosted CI |
| Y | Future scope excluded by command and schema inspection | Handoff review | Separate approval required |

## E — Implementation modules

| ID | Expected behavior | Evidence | Scope |
|---|---|---|---|
| CV01 | Repository integrity verification. | A | Implemented scope |
| CV02 | Canonical architecture reconciliation. | A | Implemented scope |
| CV03 | Contribution domain ownership. | A | Implemented scope |
| CV04 | Canonical persistence reconciliation. | A | Implemented scope |
| CV05 | Contribution identity architecture. | L | Implemented scope |
| CV06 | Submission attempt identity. | L | Implemented scope |
| CV07 | Technical review identity. | L | Implemented scope |
| CV08 | Canonical lifecycle reconciliation. | L | Implemented scope |
| CV09 | Participant authentication. | H | Implemented scope |
| CV10 | Hunter role authorization. | H | Implemented scope |
| CV11 | Current account eligibility. | H | Implemented scope |
| CV12 | Claim ownership. | H | Implemented scope |
| CV13 | Claim lifecycle eligibility. | H | Implemented scope |
| CV14 | Bounty identity association. | H | Implemented scope |
| CV15 | Competition mode association. | H | Implemented scope |
| CV16 | Immutable specification association. | H | Implemented scope |
| CV17 | Submission deadline authorization. | O | Implemented scope |
| CV18 | Direct conflict restrictions. | H | Implemented scope |
| CV19 | Submitted claim transition. | N | Implemented scope |
| CV20 | Participant commitment integration. | N | Implemented scope |
| CV21 | Stable GitHub repository identity. | I | Implemented scope |
| CV22 | Stable pull request identity. | I | Implemented scope |
| CV23 | Stable contributor identity. | I | Implemented scope |
| CV24 | Provider-authoritative contributor association. | I | Implemented scope |
| CV25 | Repository association verification. | I | Implemented scope |
| CV26 | Issue association verification. | I | Implemented scope |
| CV27 | Pull request revision evidence. | I | Implemented scope |
| CV28 | Pull request lifecycle evidence. | I | Implemented scope |
| CV29 | Fork contribution policy. | I | Implemented scope |
| CV30 | Draft pull request policy. | I | Implemented scope |
| CV31 | Closed and merged pull request policy. | I | Implemented scope |
| CV32 | Provider evidence validation. | K | Implemented scope |
| CV33 | Provider uncertainty handling. | K | Implemented scope |
| CV34 | Provider evidence freshness. | K | Implemented scope |
| CV35 | Verification recovery. | K | Implemented scope |
| CV36 | External response fencing. | K | Implemented scope |
| CV37 | Initial contribution submission. | L | Implemented scope |
| CV38 | Contribution uniqueness. | L | Implemented scope |
| CV39 | Duplicate pull request association policy. | L | Implemented scope |
| CV40 | Immutable submission attempt history. | L | Implemented scope |
| CV41 | Submission attempt sequencing. | L | Implemented scope |
| CV42 | Submission evidence preservation. | L | Implemented scope |
| CV43 | Verification outcome persistence. | L | Implemented scope |
| CV44 | Submission rollback behavior. | U | Implemented scope |
| CV45 | Changes-requested lifecycle. | Q | Implemented scope |
| CV46 | Revision submission authorization. | Q | Implemented scope |
| CV47 | Same-pull-request revision association. | Q | Implemented scope |
| CV48 | Approved replacement pull request policy. | Q | Implemented scope |
| CV49 | Maintainer authentication. | P | Implemented scope |
| CV50 | Current maintainer role authorization. | P | Implemented scope |
| CV51 | Repository review authority. | P | Implemented scope |
| CV52 | Independent review authorization. | P | Implemented scope |
| CV53 | Self-review prevention. | P | Implemented scope |
| CV54 | Review conflict restrictions. | P | Implemented scope |
| CV55 | Current authority revalidation. | P | Implemented scope |
| CV56 | Specification criteria evaluation. | R | Implemented scope |
| CV57 | Structured review evidence. | R | Implemented scope |
| CV58 | Review decision attribution. | R | Implemented scope |
| CV59 | Changes-requested decision. | Q | Implemented scope |
| CV60 | Technical acceptance decision. | R | Implemented scope |
| CV61 | Approved rejection behavior. | R | Implemented scope |
| CV62 | Concurrent review decision consistency. | R | Implemented scope |
| CV63 | Submitted claim capacity policy. | N | Implemented scope |
| CV64 | Submitted claim commitment-limit policy. | N | Implemented scope |
| CV65 | Submission deadline protection. | O | Implemented scope |
| CV66 | Revision deadline policy. | O | Implemented scope |
| CV67 | Repository restriction handling. | S | Implemented scope |
| CV68 | Participant suspension handling. | S | Implemented scope |
| CV69 | Financial quarantine integration. | S | Implemented scope |
| CV70 | Historical contribution preservation. | S | Implemented scope |
| CV71 | Technical acceptance independence. | R | Implemented scope |
| CV72 | Winner and settlement isolation. | R | Implemented scope |
| CV73 | Participant contribution projection. | T | Implemented scope |
| CV74 | Authorized maintainer review projection. | T | Implemented scope |
| CV75 | Contribution evidence confidentiality. | T | Implemented scope |
| CV76 | Conditional review commands. | T | Implemented scope |
| CV77 | Semantic idempotency. | U | Implemented scope |
| CV78 | Transaction atomicity. | U | Implemented scope |
| CV79 | Audit attribution. | U | Implemented scope |
| CV80 | Transactional outbox. | U | Implemented scope |
| CV81 | Native PostgreSQL qualification. | W | Implemented scope |
| CV82 | Complete regression qualification. | W | Implemented scope |
| CV83 | Documentation and future milestone handoff. | Y | Implemented scope |
| CV84 | Final implementation disposition. | W | Implemented scope |

## F — Verification scenarios

| ID | Expected behavior | Evidence | Scope |
|---|---|---|---|
| S01 | Canonical B11 persistence ownership is preserved. | A | Review |
| S02 | Canonical B11 API operations are preserved. | A | Review |
| S03 | Canonical B11 lifecycle transitions are preserved. | A | Review |
| S04 | Stable contribution identities are preserved. | L | Review |
| S05 | Stable submission attempt identities are preserved. | L | Review |
| S06 | Stable review identities are preserved. | L | Review |
| S07 | Immutable specification association is preserved. | L | Review |
| S08 | Contribution verification remains independent of technical acceptance. | R | Review |
| S09 | Technical acceptance remains independent of winner resolution. | R | Review |
| S10 | B11 creates no payout authorization. | R | Review |
| S11 | Eligible authenticated claim owner can submit. | H | Integration |
| S12 | Unauthenticated participant is denied. | H | Review |
| S13 | Inactive participant follows approved restrictions. | H | Review |
| S14 | Unsupported participant role is denied. | H | Review |
| S15 | Participant identity cannot be substituted through request data. | H | Review |
| S16 | Another participant's claim cannot authorize submission. | H | Review |
| S17 | Waiting queue membership cannot authorize submission. | H | Review |
| S18 | Offered reservation cannot authorize submission. | H | Review |
| S19 | Accepted reservation requires its associated authoritative claim. | H | Review |
| S20 | Operator identity cannot establish participant submissions. | H | Review |
| S21 | Stable provider account identity is verified. | I | Review |
| S22 | Stable repository identity is verified. | I | Review |
| S23 | Stable pull request identity is verified. | I | Review |
| S24 | Mutable repository names do not replace stable identity. | I | Review |
| S25 | Mutable contributor names do not replace stable identity. | I | Review |
| S26 | Incorrect contributor association is rejected. | I | Integration |
| S27 | Incorrect repository association is rejected. | I | Review |
| S28 | Incorrect issue association follows approved rejection behavior. | I | Integration |
| S29 | Fork-based contributions follow approved policy. | I | Integration |
| S30 | Co-authored contributions follow approved policy. | I | Review |
| S31 | Valid provider evidence supports approved verification. | K | Integration |
| S32 | Missing provider evidence does not establish verification. | K | Review |
| S33 | Provider timeout remains distinguishable from invalid evidence. | K | Integration |
| S34 | Provider uncertainty follows approved recovery behavior. | K | Review |
| S35 | Stale provider evidence follows approved freshness policy. | K | Integration |
| S36 | Malformed provider evidence is rejected. | K | Review |
| S37 | Draft pull requests follow approved policy. | I | Integration |
| S38 | Closed pull requests follow approved policy. | I | Review |
| S39 | Merged pull requests follow approved policy. | I | Integration |
| S40 | Delayed provider responses cannot overwrite newer evidence. | K | Review |
| S41 | Initial submission establishes the approved contribution identity. | L | Integration |
| S42 | Duplicate contribution establishment is prevented. | L | Review |
| S43 | Duplicate pull request association follows approved policy. | L | Review |
| S44 | Initial submission establishes one authoritative attempt. | L | Integration |
| S45 | Submission attempt sequencing is deterministic. | L | Integration |
| S46 | Concurrent submission preserves attempt integrity. | L | Integration |
| S47 | Previous attempts remain immutable. | L | Integration |
| S48 | Idempotent replay does not create another attempt. | L | Integration |
| S49 | Pull request revision changes preserve historical evidence. | L | Review |
| S50 | Replacement pull requests follow approved policy. | L | Review |
| S51 | Active → Submitted follows approved lifecycle. | N | Integration |
| S52 | Failed submission preserves the approved claim state. | N | Integration |
| S53 | Submitted claims follow approved participant commitment policy. | N | Integration |
| S54 | Submitted claims follow approved reserved capacity policy. | N | Integration |
| S55 | Submitted claims follow approved reservation restrictions. | N | Review |
| S56 | Initial submission follows authoritative deadline policy. | O | Review |
| S57 | Exact deadline boundary is enforced. | O | Review |
| S58 | Timely submission receives approved expiration protection. | O | Review |
| S59 | Submission and expiration concurrency preserves valid state. | O | Review |
| S60 | Unsupported inactivity enforcement remains deferred. | O | Deferred |
| S61 | Eligible independent maintainer can review. | P | Integration |
| S62 | Unauthenticated reviewer is denied. | P | Review |
| S63 | Inactive reviewer follows approved restrictions. | P | Review |
| S64 | Unsupported reviewer role is denied. | P | Review |
| S65 | Missing repository review authority is denied. | P | Review |
| S66 | Stale review authority follows approved freshness rules. | P | Review |
| S67 | Contributor cannot technically accept their own work. | P | Review |
| S68 | Role switching does not bypass review conflicts. | P | Review |
| S69 | Historical consent does not bypass current review authorization. | P | Review |
| S70 | Operator identity cannot perform unauthorized technical review. | P | Review |
| S71 | Review binds to the immutable approved specification. | R | Review |
| S72 | Review binds to the exact submission attempt. | R | Integration |
| S73 | Review binds to the verified pull request revision. | R | Integration |
| S74 | Changes requested preserves the reviewed attempt. | Q | Integration |
| S75 | Structured revision requirements remain attributable. | Q | Review |
| S76 | Eligible resubmission establishes the next approved attempt. | Q | Integration |
| S77 | Previous submission evidence remains preserved. | Q | Integration |
| S78 | Unchanged revision evidence follows approved policy. | Q | Integration |
| S79 | Revision submission follows approved deadline policy. | Q | Integration |
| S80 | Stale review evidence cannot apply to a newer attempt. | Q | Integration |
| S81 | Authorized technical acceptance follows canonical lifecycle. | R | Integration |
| S82 | Acceptance records authoritative reviewer identity. | R | Review |
| S83 | Acceptance records the exact reviewed attempt. | R | Review |
| S84 | Acceptance preserves immutable specification association. | R | Review |
| S85 | Merge status alone does not establish technical acceptance. | R | Integration |
| S86 | Concurrent conflicting review decisions preserve valid state. | R | Integration |
| S87 | Repeated acceptance does not duplicate committed effects. | R | Review |
| S88 | Technical rejection follows approved canonical policy. | R | Integration |
| S89 | Technical acceptance finality follows approved policy. | R | Integration |
| S90 | Technical acceptance creates no winner or financial authorization. | R | Review |
| S91 | Financial quarantine follows approved initial submission policy. | S | Integration |
| S92 | Financial quarantine follows approved verification policy. | S | Review |
| S93 | Financial quarantine follows approved review policy. | S | Integration |
| S94 | Financial quarantine follows approved resubmission policy. | S | Review |
| S95 | Financial quarantine follows approved technical acceptance policy. | S | Integration |
| S96 | Existing historical contribution evidence remains preserved. | S | Integration |
| S97 | Repository restriction follows approved submission policy. | S | Review |
| S98 | Repository transfer preserves historical identity evidence. | S | Review |
| S99 | Maintainer authority loss prevents unauthorized new decisions. | S | Integration |
| S100 | B11 creates no unauthorized financial effects. | S | Integration |
| S101 | Failed contribution creation rolls back all local effects. | U | Integration |
| S102 | Failed submission transition preserves claim consistency. | U | Integration |
| S103 | Failed review preserves the previous authoritative lifecycle. | U | Integration |
| S104 | Semantic replay preserves contribution identity. | U | Integration |
| S105 | Audit attribution corresponds to committed effects. | U | Review |
| S106 | Outbox evidence corresponds to committed effects. | U | Review |
| S107 | Participant contribution projections enforce ownership. | T | Integration |
| S108 | Maintainer review projections enforce current authority. | T | Integration |
| S109 | Restricted repository information remains protected. | T | Integration |
| S110 | Conditional commands reject stale authoritative evidence. | Q | Integration |
| S111 | Fresh migrations establish approved persistence. | W | Integration |
| S112 | Populated B10 upgrade preserves historical records. | W | Integration |
| S113 | Historical migration checksums remain unchanged. | W | Review |
| S114 | Controlled restart preserves contribution evidence. | W | Integration |
| S115 | Controlled restart preserves submission attempt history. | W | Integration |
| S116 | Controlled restart preserves technical decisions. | W | Integration |
| S117 | Canonical architecture and OpenAPI validation pass. | W | Review |
| S118 | All previous backend regression requirements remain preserved. | W | Integration |
| S119 | All 603 frontend regression tests remain preserved. | W | Review |
| S120 | All ten F14 integration scenarios pass. | W | Review |

## Supplemental D1101–D1190 register

| ID | Expected behavior | Evidence | Scope |
|---|---|---|---|
| D1101 | One claim establishes at most one authoritative contribution identity. | D1 / L | Review |
| D1102 | Duplicate paid pull request association is prevented. | D1 / L | Review |
| D1103 | Stable provider account identity remains authoritative. | D1 / L | Review |
| D1104 | Mutable usernames do not replace stable identity. | D1 / L | Review |
| D1105 | Stable pull request identity survives supported display changes. | D1 / L | Review |
| D1106 | Every attempt preserves exact revision evidence. | D1 / L | Integration |
| D1107 | Previous attempt evidence remains immutable. | D1 / L | Integration |
| D1108 | Unauthorized replacement pull requests are rejected. | D1 / L | Review |
| D1109 | Idempotent submission preserves contribution identity. | D1 / L | Integration |
| D1110 | Concurrent submissions preserve identity uniqueness. | D1 / L | Integration |
| D1111 | Existing provider permissions are reconciled. | D2 / K | Review |
| D1112 | Additional read-only permissions are explicitly documented. | D2 / K | Review |
| D1113 | Each additional permission has a justified purpose. | D2 / K | Review |
| D1114 | Repository write permissions are not introduced. | D2 / K | Review |
| D1115 | Administrative write permissions are not introduced. | D2 / K | Review |
| D1116 | Contributor-submitted code is not executed. | D2 / K | Review |
| D1117 | Provider credentials remain protected. | D2 / K | Review |
| D1118 | Synthetic provider verification remains independently executable. | D2 / K | Integration |
| D1119 | Live GitHub configuration remains unchanged. | D2 / K | Review |
| D1120 | Production provider qualification remains explicitly deferred. | D2 / K | Deferred |
| D1121 | Stable contributor identity is independently verified. | D3 / I | Review |
| D1122 | Stable repository and pull request identities are independently verified. | D3 / I | Review |
| D1123 | Issue association follows approved provider evidence requirements. | D3 / I | Integration |
| D1124 | Trusted check evidence binds to the applicable revision. | D3 / I | Review |
| D1125 | Successful checks do not automatically establish technical acceptance. | D3 / I | Review |
| D1126 | Provider timeout remains distinguishable from invalid evidence. | D3 / K | Integration |
| D1127 | Stale evidence cannot establish unauthorized verification. | D3 / K | Integration |
| D1128 | Malformed or ambiguous evidence follows approved restrictions. | D3 / K | Review |
| D1129 | Delayed provider responses cannot overwrite newer evidence. | D3 / K | Review |
| D1130 | Authoritative local conditions are revalidated after provider operations. | D3 / K | Review |
| D1131 | Valid verified submission before the deadline follows approved policy. | D4 / O | Integration |
| D1132 | Exact deadline boundary is enforced. | D4 / O | Review |
| D1133 | Submission after the deadline cannot establish unauthorized commitments. | D4 / O | Integration |
| D1134 | Authoritative database time governs deadline decisions. | D4 / O | Review |
| D1135 | Deadline eligibility is revalidated after coordination locks. | D4 / O | Review |
| D1136 | Provider outage does not fabricate successful verification. | D4 / O | Integration |
| D1137 | Failed verification does not establish an unauthorized Submitted claim. | D4 / O | Integration |
| D1138 | Existing claim expiration behavior remains consistent. | D4 / O | Review |
| D1139 | Unauthorized deadline extensions are prevented. | D4 / O | Review |
| D1140 | Provider-outage fairness limitations are explicitly documented. | D4 / O | Review |
| D1141 | Submitted claims consume participant commitment allowance. | D5 / N | Integration |
| D1142 | Submitted claims consume applicable reserved capacity. | D5 / N | Integration |
| D1143 | Submitted claims prevent incompatible direct paid claims. | D5 / N | Integration |
| D1144 | Submitted claims prevent incompatible outstanding reservations. | D5 / N | Review |
| D1145 | Changes requested does not release commitment allowance. | D5 / N | Review |
| D1146 | Resubmission does not create another paid commitment. | D5 / N | Review |
| D1147 | Technical acceptance does not automatically release capacity. | D5 / N | Review |
| D1148 | Ordinary Active claim expiration preserves valid Submitted claims. | D5 / N | Integration |
| D1149 | Open Race preserves zero-reserved-seat semantics. | D5 / N | Review |
| D1150 | Concurrent submission and competing allocation preserve the participant-wide invariant. | D5 / N | Review |
| D1151 | Approved same-pull-request revision preserves contribution identity. | D6 / Q | Integration |
| D1152 | Required changed revision evidence is independently verified. | D6 / Q | Integration |
| D1153 | Previous attempts remain preserved. | D6 / Q | Integration |
| D1154 | Previous review decisions remain preserved. | D6 / Q | Integration |
| D1155 | Resubmission requires the approved lifecycle. | D6 / Q | Review |
| D1156 | Resubmission requires current contributor authorization. | D6 / Q | Review |
| D1157 | Revision deadline follows approved authoritative policy. | D6 / Q | Integration |
| D1158 | Unauthorized replacement pull requests are prevented. | D6 / Q | Review |
| D1159 | Post-deadline changes-requested behavior is explicitly reconciled. | D6 / Q | Integration |
| D1160 | No unauthorized deadline extension, rejection or commitment release occurs. | D6 / Q | Integration |
| D1161 | Current independent Maintainer authorization is enforced. | D7 / P | Review |
| D1162 | Historical consent does not bypass current authority requirements. | D7 / P | Review |
| D1163 | Installation membership alone does not establish review authority. | D7 / P | Review |
| D1164 | Self-review is prevented. | D7 / P | Integration |
| D1165 | Review binds to the exact attempt and verified revision. | D7 / P | Review |
| D1166 | Review binds to the immutable specification edition. | D7 / P | Review |
| D1167 | Explicit specification findings follow approved requirements. | D7 / P | Review |
| D1168 | Stale review evidence cannot authorize decisions on newer attempts. | D7 / P | Integration |
| D1169 | Concurrent conflicting review decisions preserve valid state. | D7 / P | Integration |
| D1170 | Technical acceptance creates no winner or financial authorization. | D7 / P | Review |
| D1171 | Timely existing contribution evidence remains preserved. | D8 / S | Integration |
| D1172 | Quarantine follows approved initial submission restrictions. | D8 / S | Integration |
| D1173 | Quarantine follows approved verification restrictions. | D8 / S | Review |
| D1174 | Quarantine follows approved resubmission restrictions. | D8 / S | Review |
| D1175 | Quarantine prevents prohibited new review decisions. | D8 / S | Integration |
| D1176 | Historical valid review decisions remain preserved. | D8 / S | Integration |
| D1177 | Quarantine does not automatically reject contributions. | D8 / S | Review |
| D1178 | Quarantine does not automatically release commitments. | D8 / S | Review |
| D1179 | B11 cannot release financial quarantine. | D8 / S | Review |
| D1180 | B11 creates no unauthorized financial or accounting effects. | D8 / S | Review |
| D1181 | Exactly four approved API operations remain applicable. | D9 / T | Review |
| D1182 | Existing required response fields remain compatible. | D9 / T | Review |
| D1183 | Additive fields have documented authoritative sources. | D9 / T | Review |
| D1184 | Participant contribution history enforces ownership. | D9 / T | Integration |
| D1185 | Maintainer projections enforce current repository authority. | D9 / T | Review |
| D1186 | Deferred repository governance projections are correctly reconciled. | D9 / T | Review |
| D1187 | Restricted repository information remains protected. | D9 / T | Integration |
| D1188 | Private contribution evidence remains protected. | D9 / T | Review |
| D1189 | Provider credentials and confidential financial evidence remain excluded. | D9 / T | Review |
| D1190 | B16 frontend compatibility requirements are documented. | D9 / T | Review |

## G — Domain architecture

ContributionController owns request shape and the established participant filter. Contributions separates the port from PostgresContributions. Verification consumes the repository-owned PullRequests interface. GitHubPullRequests reuses GitHubApp transport and signing. The database owns serialization, authorization joins, deadlines and references. No contributor code, diff or script is executed.

## H — Participant and claim authorization

Session, role, grant, account and ownership checks are repeated under transaction coordination. A typed claim ID cannot substitute for the current participant. An offer has no claim identity until acceptance. Only eligible active paid claims can create a first attempt. B10 excludes the sponsor and consenting maintainer at allocation. A role switch cannot confer review authority over one's own work.

## I — Stable GitHub identity

An exact HTTPS reference supplies a locator only. Positive numeric IDs, linked GitHub User subject and verified base repository bind the evidence. No authority is inferred from co-authorship or display names. Bot or organization authors are ineligible. The provider base and head are recorded separately. A verified public fork may target the selected repository.

## J — Repository and issue association

B05 repository, installation and current visibility gate the read. Compare the REST issue and linked GraphQL node IDs. Require closingIssuesReferences. A closed issue additionally requires matching ClosedEvent.closer and timely merge. A base branch change fails the pinned branch check. Changed PR identity is never a revision. Provider links and any redirect target are not followed.

## K — Evidence freshness and recovery

The adapter obtains a repository-scoped installation credential and calls only the configured GitHub origin. The observation clock starts before reads. Re-read mutable PR fields before returning. Reject incomplete pagination and ambiguous provider evidence. A timeout yields availability failure, distinct from confirmed invalid attribution. After provider reads, reacquire local locks and compare the context and observation time. Stale or unavailable evidence cannot create an attempt. Retry with a fresh authorized snapshot. No automatic retries of business commands or extra webhooks. Controlled fixtures do not establish external provider reliability.

## L — Contribution identity

V0021 constrains claim, PR ID and repository/number. Each attempt has a new UUID, immutable specification ID, versioned sequence and head. A unique submission/head key bars recycling older revisions. Unique attempt references constrain decisions. Repeated user commands use the same receipt reference.

## M — Attempt history

Each attempt stores the approved participant notes and normalized provider evidence. The first submission, claim transition and versioned events commit together. Prior observations stay intact. The review stores its own evidence, preserving later check and merge observations independently. Terminal records cannot be rewritten by the runtime role.

## N — Claim lifecycle

The B10 participant advisory key and issue and bounty locks apply across claim, expiry, offer and submission transactions. The initial transition converts an existing commitment in place. Submitted rows remain counted by competition_busy and competition_seats including after deadline. No release occurs for changes, rejection or acceptance. Unlimited waiting and strict FIFO continue. Open Race still consumes the personal allowance without reserving a local seat.

## O — Deadline protection

Use clock_timestamp after coordination. At equality the initial attempt, revision and new changes requests are denied. Provider delay can cost a legitimate submission. A durable intent and bounded grace period would require separate approval. No new pending state or inactivity timer exists. Timely work survives the active-claim sweeper. Merge must precede cutoff even for a late review.

## P — Independent maintainer

Current selected Maintainer and fresh independent repository admin evidence are required. A previous consent alone cannot grant review. Contributor and historical sponsor UUIDs are excluded. No operator override. Prior authorization is rechecked inside B01. The review references the exact attempt and specification, and findings must cover every pinned acceptance criterion in ordinal order. The human remains accountable for content quality.

## Q — Changes and revisions

Only the latest changes decision permits resubmission. Match previous UUID and updatedFrom head, retain the PR and base branch, and require a distinct head under the original deadline. Do not reassign feedback to a changed head. A force push can make a pending attempt unreviewable. No replacement or automatic dispute remedy exists. Changes left unresolved after cutoff remain historical, potentially blocking participation.

## R — Technical decisions

Map changes, accept and reject into changes, accepted and rejected. Acceptance requires explicit compliance, current matching provider evidence, successful trusted checks for the exact revision and a timely merge. Check names alone confer no authority. No reopening. Further changes requests after cutoff are denied. A pending timely submission may still receive an independently justified acceptance or rejection. Outcomes grant no winner priority.

## S — Financial quarantine and restrictions

The issue row serializes B08 disputes with contribution decisions. A prior hold stops all new decisions, including changes and rejection, without deleting valid historical work. Existing eligible commitments can still submit and revise while timely under a financial-only hold. A later dispute preserves a prior decision. Restricted repository authority prevents access. Only B12 may address financial resolution and release.

## T — Private projections

The attempts page belongs to the claimant or a currently independent reviewer. GET supplies the conditional tag for the current claim even before its first attempt. Review commands also bind the latest attempt ID. Governance combines public repository identity, authorized proposals, latest attempts and the caller's consent decisions. The response never returns credentials, raw provider documents or financial dispute details. See API_ENDPOINT_CATALOG for query semantics. Nested arrays are capped, so larger repositories need future paging qualification.

## U — Persistence and atomicity

The migration grants guarded functions with fixed search paths. The runtime lacks direct evidence-table privileges. Command scope combines principal, target, idempotency key, semantic fields and tag. Receipt lookup allows replay without a new provider trip while checking current authorization. The local transaction includes domain changes, audit and outbox. The restart comparison includes hashed submissions, attempts, reviews and contribution events. No claim of exactly-once downstream notification.

## V — Findings and remediation

The first two development integrations each ran 159 native tests with six failures in contribution cases. Both mixed a previously packaged migration and a newer verifier during iterative development. The diagnostic run traced missing context to Verification.observe. Provider input now guards positive installation, repository, issue ID and issue number. Later runs package and migrate from the same frozen sources. Temporary diagnostic logging was removed.

## W — Automated verification

The eight additions in IdentityIT.CompanyTenancy use disposable PostgreSQL and controlled provider evidence. The matrix above includes design review and shared assertions. Its rows are not independent test counts.

| Journey | Evidence |
| --- | --- |
| contributionTwoRevisions | Studio proposal and simulated funding, Ada consent, Lin claim, submission and replay, changes, same PR revision bound to previous attempt and head, stale tag and spoofed check handling, acceptance, replay and conflicting reuse. Two immutable attempts, one acceptance, no winner or transfer. |
| contributionFailures | Invalid host, timeout, stale evidence, draft, issue and author mismatch, outbox rollback and delayed deadline. |
| contributionFinancialHold | Both issue lock orderings, protected revision after changes requested, quarantine blocks writes and preserves accounting. |
| contributionClosedIssue | D11 distinguishes provider-confirmed closure by the timely PR from unrelated closure. |
| contributionLateReview | D10 blocks late changes, permits justified rejection and preserves the global commitment limit. |
| contributionReviewRace | Competing submissions and reviews each yield one success and one failed precondition. |
| contributionAuthorityAndRollback | Self-review, grant loss, review event rollback, changed head and restriction. |
| contributionDelayedAndConcurrent | Second paid commitment denied, prior changes remain historical after cutoff. |

GitHubPullRequestsTest adds two controlled transport tests including incomplete GraphQL results. The native checks also inspect protected claims, event associations and restart persistence. No contributor code was run.

The first frontend run passed 602/603. The homepage smoke test exceeded its ten-second timeout. A complete unchanged retry passed 603/603 including all ten F14 scenarios A–J. No timeout was relaxed. The architecture verifier covered 14 modules, 18 gates, 81 foreign keys and 72 transitions. Draft checks included 11 negative cases and 24 diagrams. Both the canonical contract and backend operations passed Redocly minimal validation.

Clean Maven package and dependency convergence passed. The frozen final run passed 45 unit/component, 13 architecture and 161 native tests (219 backend, 822 combined with frontend, zero final failures, errors or skips). Repeated unit tests during native verification count once. Migration, upgrade, repeat application and restart checks passed. Two earlier due synthetic GitHub retries remained visible in the B05 isolation check. No new dependencies, frontend edits or historical migration changes.

## X — Performance, resources and inventory

Windows native verification ran sequentially. Initial available memory/disk in bytes were 931983360/10204078080 and final samples were 759009280/9853431808. Clean package took 34.432 s. Final native log span was about 314 s. All four retained clusters (about 109 MB each) had no postmaster PID or bootstrap directory and ports 53453, 56505, 52778 and 50412 were free.

Final synthetic dataset included 9 submissions, 11 attempts and 8 reviews. EXPLAIN ANALYZE for PR 97301 used submission_pr_id_key (0.013 ms). Two revisions for one submission used attempt_submission_id_head_sha_key and a 28 kB descending sort (0.630 ms). The repository inbox sample used submission_repository and a backward attempt_submission_id_revision_key scan (0.053 ms). These measure query fragments. Participant history and maintainer authorization were exercised within journeys without independent latency measurements.

The deferred audit timing probe measured transaction start through the pre-commit trigger, excluding final commit flush. Successful submissions including revisions ranged from 16.519 to 48.456 ms (11), reviews from 29.723 to 55.014 ms (8). Controlled provider fixture samples ranged from 0.0072 to 1.2324 ms (40). These samples cannot predict network latency, production contention or throughput.

Changed files (20 modified, 11 new)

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
docs/B11_IMPLEMENTATION_REPORT.md
docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md
docs/CONTRIBUTION_VERIFICATION_ARCHITECTURE.md
docs/GITHUB_INTEGRATION_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Y — Remaining prerequisites

- B12 needs separate winner, commitment release, quarantine and financial resolution rules. Submitted work may remain unresolved indefinitely. Late changes and revisions are blocked without grace. Earlier requests remain historical at cutoff.
- B13 requires independent reputation policy. B14 needs recruitment disclosure and privacy controls.
- B15 needs authorized event delivery. B16 needs frontend adapter integration for conditional tags, history and cutoff states.
- B17 needs hosted CI, live provider permission and GraphQL qualification, load testing and operational verification. Monitor historical B03 intermittency and frontend smoke timing. Evidence older than the 60-second freshness budget or incomplete pagination fails closed. No live GitHub configuration was changed. Funding remains simulated.

## Z — Final implementation disposition

**READY FOR SEPARATE FINAL ENGINEERING AUDIT**

This was the pre-audit checkpoint. See the [independent final audit](B11_FINAL_AUDIT.md) for subsequent corrections, expanded verification and final disposition.
