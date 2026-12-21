# B06 final engineering audit · 21 December 2026

## A. Executive summary and final disposition

**PASSED WITH DOCUMENTED LIMITATIONS.** 64 audit modules assessed. All 60 original and 40 additional scenarios passed locally. Zero deferred, failed or inapplicable scenarios. Two validation findings corrected and one evidence gap closed. No unresolved critical or high local finding. The audit covers local learning and practice infrastructure. Production curriculum, integration cutover and release certification remain open.

## B. Repository integrity

The initial tree on feature/b06-learning-practice had 15 tracked modifications, 8 new files and an empty index. HEAD 5d005baf6300f6c0ebfe624802ee798579ce889d matched the requested baseline with 0/0 upstream divergence. The reachable history included every F00–F17 and B00–B05 checkpoint. F17 ba2e89e and B00 through B05 ac9c63a, db83438, a504acd, 4333df7, 1405dc3 and 5cf5d9b were preserved. The separate backup/f15-recovery reference remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d.

## C. Approved architecture reconciliation

The [four accepted decisions](LEARNING_CENTRE_ARCHITECTURE.md) govern this audit.

1. Internal audited curriculum, immutable publication and retained history with independent editions.
2. F11 explicit enrollment, self-reported lessons, exact server grading, unlimited retakes, diagnostic-only practice and six private achievements.
3. Optional current B05 repository and issue references alongside standalone exercises.
4. Internal owner history and current projections only. A separately approved contract for full history needs review before B16.

| F17 operation | Route under /api/v1 | Policy | Request → response |
| --- | --- | --- | --- |
| catalogue | GET /learning | public | List parameters → ContentPage |
| progress | GET /me/learning | learner | List parameters → ProgressItemPage |
| learn | POST /me/learning | learner | Learn → ProgressItem |
| assess | POST /me/assessments | learner | Assessment → ProgressItem |
| practice | POST /me/practice | learner | Practice → ProgressItem |

Controller mappings reconcile to 27/73 business operations including 24 success paths. The two B02 restrictions and partial B03 operation remain. The separate operational document continues to cover three probes. No F17 contract change. The simulator uses local references. A future adapter must translate catalogue IDs and editions, use ETags and omit empty URLs.

## D. LA01–LA64 audit module matrix

64 assessed. Pass denotes verification of the local requirement within its stated scope.

| ID | Requirement | Result and evidence |
| --- | --- | --- |
| LA01 | Repository integrity | Pass · Git preflight and ancestry in B |
| LA02 | Architecture approval compliance | Pass · Four reconciled decisions in C |
| LA03 | Scope integrity | Pass · Controller, DDL and manifest comparison in E and W |
| LA04 | Canonical database inventory | Pass · Five tables mapped in E |
| LA05 | Migration integrity | Pass · Fresh, stepped and repeat Flyway in F |
| LA06 | Database constraints | Pass · UUIDs, FKs, open draft and user constraints in E |
| LA07 | Database privileges | Pass · verify.sql and invalidCurriculum |
| LA08 | Modular architecture | Pass · ArchitectureTest and ForbiddenLearning |
| LA09 | Content provisioning authority | Pass · Owner-only DML and SYSTEM audit |
| LA10 | Content edition identity | Pass · Unique slug and edition, stable UUID in retirement |
| LA11 | Published edition immutability | Pass · invalidCurriculum rejects published assessment update |
| LA12 | Content lifecycle | Pass · Deferred complete_tree and retirement |
| LA13 | Catalogue visibility | Pass · publicCurriculum omits drafts and retired rows |
| LA14 | Content relationships | Pass · course and invalidCurriculum |
| LA15 | Content validation | Pass · invalidCurriculum plus Unicode validation, findings 1 and 2 |
| LA16 | Production content separation | Pass · Executable archive listing in W |
| LA17 | Explicit enrollment | Pass · course rejects premature completion |
| LA18 | Enrollment consistency | Pass · concurrentEnrollmentAndGrade and course |
| LA19 | Lesson start semantics | Pass · course completes five lessons directly |
| LA20 | Lesson completion semantics | Pass · course returns reported |
| LA21 | Module completion | Pass · course and concurrentEnrollmentAndGrade |
| LA22 | Progress calculation | Pass · Persisted 2/3 and 9/9 in K |
| LA23 | Duplicate progression | Pass · Repeated course responses and atomicCompletion |
| LA24 | Historical progression | Pass · retirement retains prior evidence |
| LA25 | Assessment authority | Pass · Private SQL rules, forged grade rejected |
| LA26 | Exact-set grading | Pass · exactSetsAndDurableHistory and course |
| LA27 | Passing threshold | Pass · 60, 80 and 100 in M |
| LA28 | Assessment input validation | Pass · invalidSubmission, retakes and answerSets |
| LA29 | Answer-key confidentiality | Pass · Projection allowlist, storage and log checks in L |
| LA30 | Assessment retakes | Pass · Four consecutive grades and no lifetime count predicate |
| LA31 | Preservation of successful outcomes | Pass · retakes preserves pass at zero |
| LA32 | Assessment history integrity | Pass · test_grades and restart comparison |
| LA33 | Practice catalogue | Pass · publicCurriculum and repositoryPractice |
| LA34 | Practice lifecycle | Pass · diagnostics requires start |
| LA35 | Diagnostic evaluation | Pass · diagnostics checks all three outcomes |
| LA36 | Practice submission validation | Pass · inertEvidence and invalidSubmission |
| LA37 | Practice history integrity | Pass · retirement and repositoryPractice count retained attempts |
| LA38 | Practice completion | Pass · diagnostics and concurrentPractice |
| LA39 | Repository reference integrity | Pass · repositoryPractice rejects mismatched issue |
| LA40 | Current repository authorization | Pass · github_public at read and write |
| LA41 | Repository lifecycle integration | Pass · B05 provider suite and transfer replay in P |
| LA42 | Historical repository evidence | Pass · repositoryPractice verifies evidence after transfer |
| LA43 | Achievement criteria | Pass · Badge assertions in Q |
| LA44 | Achievement uniqueness | Pass · concurrentPractice and concurrentEnrollmentAndGrade |
| LA45 | Achievement confidentiality | Pass · protectedProgress and public projection inspection |
| LA46 | Educational evidence classification | Pass · Classification in R |
| LA47 | Contribution isolation | Pass · Negative ArchUnit fixture and F14 F |
| LA48 | Financial isolation | Pass · V0014 write set and event inspection |
| LA49 | Reputation isolation | Pass · No professional event or dependency in T |
| LA50 | Participant authentication | Pass · protectedProgress checks current role and logout |
| LA51 | Participant record isolation | Pass · Account-scoped query and foreign ETag denial |
| LA52 | Operator boundary | Pass · Valid Moderator denied, OperatorIT |
| LA53 | Idempotency | Pass · diagnostics and restart replay |
| LA54 | Audit integrity | Pass · Actor and correlation checks via test_learning_evidence |
| LA55 | Transactional outbox | Pass · Event reference guard and rollback tests |
| LA56 | Transaction atomicity | Pass · atomicCompletion and grade fault |
| LA57 | Concurrency | Pass · Four native race tests in U |
| LA58 | Recovery and durability | Pass · Application and cluster restart in U |
| LA59 | API contract reconciliation | Pass · Five F17 projections in C |
| LA60 | Complete backend regression | Pass · Maven results in W |
| LA61 | Frontend and F14 regression | Pass · Node and F14 evidence in W |
| LA62 | Build and operational qualification | Pass · Artifact, CI and contract inspection in W |
| LA63 | Resource and environment safety | Pass · Launcher and host observations in X |
| LA64 | Documentation and acceptance | Pass · Limitations and prerequisites in Y and Z |

## E. Canonical database schema

23/53 tables. All five additions retain the F17 UUID, timestamp and version pattern. Content has edition and slug uniqueness, parent links, publication state and optional B05 references. Progress is unique per account and content with persisted status, percentage and saved flag. Assessment attempts have a single open draft per owner and assessment. Practice attempts append diagnostic evidence. Each attempt and achievement references the owning progress pair. Achievement uniqueness covers user, badge and edition. Runtime callers cannot update historical rows directly.

## F. Migration and database privilege verification

14 migrations. V0001–V0013 unchanged. V0014 was still uncommitted and was corrected before acceptance. Fresh local applied 14 then 0. The upgrade sequence applied 3, 2, 3, 4, 1 to reach B05, then 1 and 0. Flyway revalidated checksums. Native app-role checks enforce table denial, four owner-controlled entry points, pinned function paths and inaccessible internal helpers. Direct test reads failed for all five tables. The trusted database owner remains privileged.

## G. Content authority and provisioning

Owner transactions create drafts and record SYSTEM learning.content events. No curriculum administration API exists. Controlled fixtures live in test resources. The production migration contains no synthetic curriculum. Author review and production curriculum approval remain required.

## H. Content editions and lifecycle

Publication freezes body, grading rules, identity and relationships. A deferred trigger requires an intact tree. Retirement hides current projections and rejects even previously successful command replay. The retirement test published the same slug at edition 2 with a different UUID. Its first submission without a start failed. Edition 1 retained a progress row, attempted response and private award. No automatic credit transfer.

## I. Learning catalogue and relationships

Paths have three modules, each with two lessons and one assessment. Practice stands apart. Invalid parents, unsupported difficulty, invalid metadata, oversized answer sets and immutable edits are rejected. The public page uses a field allowlist, stable time and UUID ordering, a 100-item maximum and query-bound signed continuations. Publication and B05 visibility are reapplied.

## J. Enrollment and lesson progression

An explicit enrollment is required before lesson activity or quiz start. A bookmark alone leaves status idle. Lesson starts are optional. Repeat enrollment and completion leave prior results intact. Two database clients competing on the same revision produce one mutation and a stale response.

## K. Module completion and progress calculation

Independently counted steps from F11 give floor(100 × steps / 3) per module and floor(100 × steps / 9) per path. Two reports give 66%. A pass alone cannot finish a module. Both lessons and the pass give 100%. Three complete modules give one complete path. The test observes four complete aggregates.

## L. Assessment grading authority

Only the stored immutable key defines grades. The client supplies selections. The controller rejects malformed, duplicate and unknown fields. Private result fields are explicitly checked in exactSetsAndDurableHistory. Public questions contain IDs, prompts and choices. Owner responses may echo their own selections. SQL projections exclude the key and private diagnostic configuration. B01 stores semantic digests and references. Audit metadata and progress envelopes carry no answers. Inspected serialization, error handling, test log markers and archive contents. Production logging configuration requires separate review.

## M. Exact-set grading and threshold verification

The independent oracle uses five equally weighted questions, no partial credit and four correct sets to pass. Integer arithmetic makes 60 and 100 the closest attainable scores on either side of 80. A fifth selection of A alone or A+B+C against A+B earns zero. B+A earns all 20 points. Duplicate choices fail validation. A missing answer earns zero. Forged grades are refused.

## N. Assessment retakes and historical outcomes

No lifetime counter limits retakes. Each new quiz after grading opens a separate draft. The owner-only test fixture read grades 80, 100, 60 and 0 in order. The later failures retained the passed state and a single badge. Operational request bounds remain in effect. The public contract exposes no history endpoint.

## O. Practice catalogue and diagnostic evaluation

Start is required. The empty choice records unassessed, an incorrect choice retry and a correct choice matched. Only matched diagnostics count. Text, sample, self-check and optional HTTPS reference supply no grading authority. No network retrieval or code execution occurs. The first three distinct matched exercises trigger the two practice milestones.

## P. Repository references and authorization

A matching open issue and repository are verified through B05 UUIDs when an issue is supplied. github_public enforces the current installation, owner, seat, grant freshness, organization and repository conditions. Writes lock authority rows and recheck eligibility. Controlled transfer removed discovery and private progress, prevented replay and preserved the old attempt. A fictional exercise remained visible. Other private, restricted and inaccessible cases rely on the same B05 predicate and provider regression. No live provider test.

## Q. Private educational achievements and independent rule matrix

Expected outcomes come from the approved decisions and F11 engine, including its awards function. Each criterion is per learner and edition. The tests inspect exact badge lists, including absence before qualification.

| Rule | Expected evidence | Native verification |
| --- | --- | --- |
| Explicit enrollment | No premature activity, one association | course, concurrentEnrollmentAndGrade |
| Optional start | Direct report accepted | course |
| Self-report and first lesson | First report earns lesson, begin earns nothing | course |
| Two lessons and assessment | Neither two reports nor a pass alone suffices | course, concurrentEnrollmentAndGrade |
| First module | Both reports and pass earn module once | course |
| First path | All three modules earn path once | course |
| Exact grading | Equal sets only, order irrelevant | course, exactSetsAndDurableHistory |
| First assessment pass | 60 fails, 80 and 100 pass and earn assessment once | retakes, exactSetsAndDurableHistory |
| Unlimited retakes | No lifetime predicate and multiple new attempts | education_mutate, exactSetsAndDurableHistory |
| Preserve pass | A later zero retains passed state | retakes |
| Diagnostic and first practice | First match earns practice, retry earns nothing | diagnostics |
| Three practice checks | Three distinct matches earn three-practice | diagnostics |
| Published immutability | Published assessment alteration denied | invalidCurriculum |
| Preserve history | Prior counts and grades survive | retirement, test_grades, restart |
| Independent editions | New ID requires new start | retirement |

## R. Educational evidence classification

A lesson report is a participant assertion. An assessment grade measures answers on one edition. Diagnostic practice measures a selected signal and proves neither execution nor correctness. A private badge marks only a learning milestone. None establishes professional experience, contribution acceptance, recruitment credentials or payment rights.

## S. Participant authentication and record isolation

B02 resolves the current participant and verifies an active granted Learner role. Session, origin and CSRF checks precede writes. A valid B03 Moderator was accepted by the admin endpoint and denied participant progress. The second learner could neither use another account's tag nor submit against its started practice. Logout invalidated read and write access.

## T. Contribution, financial and reputation isolation

Reviewed V0014 writes and emitted event types, the adapter's allowed imports and the negative bounty caller fixture. No contribution, finance, reputation, Passport or recruiter mutation is present. F14 group F checks continued simulation isolation. Future domains still require their own tests.

## U. Idempotency, audit, outbox and transaction integrity

B01 binds the participant, operation, resource, request key, edition, signed precondition and canonical payload. Replays reauthorize and reload the current projection. Conflicting payloads fail. Fault injection at receipt, progress event and audit event boundaries preserves educational state and related row counts. Grade failure rolls back progress, attempt and badge. Correlation checks join USER audit rows with learning.progress.v1 versions. Two independent clients test enrollment, completion, grading and practice. Application restart preserves replay and PostgreSQL restart compares persistent state across all five tables and foundation infrastructure.

## V. Original and additional verification scenarios

Scenario evidence uses IdentityIT native HTTP and SQL checks unless a specific build, architecture or regression method is named. All local scenarios use synthetic data. The same execution can verify multiple requirements. The scope limit for each row is local verification, with provider simulation in P and deferred history delivery in N. No row requires further remediation. Findings 1–2 in Y apply to content and submission validation. S39 verifies owner scoping internally.

| ID | Requirement and expected outcome | Method or reference | Observed | Result |
| --- | --- | --- | --- | --- |
| S01 | Available learning content is discoverable. | publicCurriculum | Path and practice IDs returned | Pass |
| S02 | Unpublished learning content is excluded. | publicCurriculum | Draft omitted | Pass |
| S03 | Retired content follows approved visibility rules. | publicCurriculum and retirement | Retired row omitted | Pass |
| S04 | Learning catalogue ordering is deterministic. | publicCurriculum | First page repeated | Pass |
| S05 | Invalid content identifiers are rejected. | invalidSubmission | Malformed UUID 400 | Pass |
| S06 | Content relationships remain consistent. | course | Three units completed through matching parents | Pass |
| S07 | Invalid parent-child relationships are rejected. | invalidCurriculum | Invalid parent refused | Pass |
| S08 | Approved prerequisite requirements are enforced. | course | Premature report 409 | Pass |
| S09 | Content metadata validation rejects invalid input. | invalidCurriculum | Blank and oversized definitions refused | Pass |
| S10 | Catalogue pagination remains bounded and deterministic. | publicCurriculum | Limit 101 and altered cursor rejected | Pass |
| S11 | Authenticated participant begins approved learning progression. | course | Enrolled state persisted | Pass |
| S12 | Duplicate enrollment or association does not create duplicate records. | course and concurrentEnrollmentAndGrade | One enrollment won race | Pass |
| S13 | Authorized participant records valid completion evidence. | course | Lesson became reported | Pass |
| S14 | Repeated completion does not inflate progress. | course | Unchanged version on repeat | Pass |
| S15 | Progress is calculated from authoritative persisted state. | course | Two lessons produced 66% | Pass |
| S16 | Incomplete requirements do not produce completed status. | course | No premature complete state | Pass |
| S17 | Module completion follows approved requirements. | course | Module badge earned after pass | Pass |
| S18 | Path completion follows approved requirements. | course | Four complete aggregates | Pass |
| S19 | Concurrent completion produces consistent results. | atomicCompletion | One 200, one 412 | Pass |
| S20 | Historical progress survives approved content lifecycle changes. | retirement | Original progress count remained one | Pass |
| S21 | Available practice challenges are discoverable. | publicCurriculum | Standalone challenge returned | Pass |
| S22 | Restricted challenges are excluded. | repositoryPractice | Transferred challenge hidden | Pass |
| S23 | Unsupported challenge classification is rejected. | invalidCurriculum | Unknown level refused | Pass |
| S24 | Authenticated participant creates a valid practice attempt. | diagnostics | Start and submit succeeded | Pass |
| S25 | Invalid challenge references are rejected. | invalidSubmission | Unknown content 404 | Pass |
| S26 | Unavailable challenge attempt creation follows approved policy. | retirement | Retired start 404 | Pass |
| S27 | Malformed practice submission is rejected. | invalidSubmission and inertEvidence | Invalid choice 400 | Pass |
| S28 | Excessive submission size is rejected. | invalidSubmission | Oversized body 413 | Pass |
| S29 | Valid submission enters the approved lifecycle. | diagnostics | Diagnostic persisted | Pass |
| S30 | Repeated submissions follow canonical attempt and idempotency rules. | diagnostics | Identical replay preserved digest | Pass |
| S31 | Trusted evaluation produces an approved outcome. | diagnostics | Matched correct choice | Pass |
| S32 | Participant-supplied evaluation status cannot establish success. | invalidSubmission | Forged pass 400 | Pass |
| S33 | Invalid evaluation transitions are rejected. | diagnostics and course | Submit before start 409 | Pass |
| S34 | Evaluation result is persisted durably. | diagnostics and concurrentPractice | Restart preserved evidence | Pass |
| S35 | Failed evaluation does not produce unauthorized completion. | diagnostics | Retry remained submitted | Pass |
| S36 | Successful evaluation produces only approved educational effects. | diagnostics and evidence counts | Match and private badge only | Pass |
| S37 | Duplicate evaluation does not duplicate completion effects. | concurrentPractice | Single attempt on replay | Pass |
| S38 | Concurrent evaluation preserves authoritative state. | concurrentEnrollmentAndGrade | One grade and badge | Pass |
| S39 | Attempt history is correctly scoped to its participant. | protectedProgress and scoped counts | Foreign account counts zero | Pass |
| S40 | Historical evaluation evidence survives approved challenge changes. | retirement | Old evidence retained | Pass |
| S41 | Valid approved repository reference is accepted. | repositoryPractice | Linked exercise published | Pass |
| S42 | Invalid repository or issue relationship is rejected. | repositoryPractice | Mismatched issue refused | Pass |
| S43 | Restricted repository metadata is not disclosed. | repositoryPractice | Protected item absent | Pass |
| S44 | Repository visibility loss is respected by practice functionality. | repositoryPractice | Replayed submission blocked | Pass |
| S45 | Repository transfer quarantine is respected. | repositoryPractice | Transfer removed listing | Pass |
| S46 | Unauthenticated access to protected educational records is rejected. | protectedProgress | Guest GET 401 | Pass |
| S47 | Cross-account progress access is rejected. | protectedProgress | Foreign tag 412 | Pass |
| S48 | Cross-account practice attempt access is rejected. | protectedProgress | Other account submit 409 | Pass |
| S49 | Revoked participant session cannot perform protected mutations. | protectedProgress | Revoked POST 403 | Pass |
| S50 | Operator authentication does not implicitly grant participant identity. | protectedProgress and separate B03 filter chain | Operator alone 401 | Pass |
| S51 | Duplicate idempotent request produces one approved effect. | concurrentPractice | One recorded practice attempt | Pass |
| S52 | Conflicting idempotency fingerprint is rejected. | diagnostics | Changed payload 409 | Pass |
| S53 | Unauthorized replay of protected educational results is rejected. | repositoryPractice and protectedProgress | Protected replay 404 | Pass |
| S54 | Transaction failure rolls back associated educational state. | atomicCompletion and concurrentEnrollmentAndGrade | Fault left snapshot unchanged | Pass |
| S55 | Required audit and outbox records remain transactionally consistent. | evidence counts and atomicCompletion | Correlated event counts matched | Pass |
| S56 | Practice completion does not create verified contribution evidence. | rejectsBountyAccessToEducation and T | No contribution dependency | Pass |
| S57 | Learning and practice do not create financial obligations or payouts. | enforceOwnershipAndLayers and T | No payment write | Pass |
| S58 | Educational completion does not create unauthorized contribution reputation. | enforceOwnershipAndLayers and T | No professional event | Pass |
| S59 | Application and PostgreSQL restart preserve authoritative educational state. | concurrentPractice and native restart comparison | Restart digests equal | Pass |
| S60 | Complete B00–B05 and frontend regression remains successful. | Full regression in W | Baseline suites green | Pass |

| ID | Requirement and expected outcome | Method or reference | Observed | Result |
| --- | --- | --- | --- | --- |
| AV01 | Published content remains immutable. | invalidCurriculum | Published key removal refused | Pass |
| AV02 | New content edition receives independent progression state. | retirement | Replacement UUID had no started state | Pass |
| AV03 | Previously earned progress remains associated with its original edition. | retirement | One original progress row persisted | Pass |
| AV04 | Retired content follows approved new-participation restrictions. | retirement | New start and old replay returned 404 | Pass |
| AV05 | Historical achievements survive content retirement. | retirement | One badge remained on the old UUID | Pass |
| AV06 | Invalid content relationships are rejected. | invalidCurriculum | Lesson directly under path rejected | Pass |
| AV07 | Synthetic curriculum remains excluded from production content. | Archive and migration inspection | V0014 present, fixture absent, no seed | Pass |
| AV08 | Catalogue ordering and visibility remain deterministic. | publicCurriculum | Repeated page stable, next page distinct | Pass |
| AV09 | Explicit enrollment produces one authoritative participant association. | concurrentEnrollmentAndGrade | One write, second contender stale | Pass |
| AV10 | Repeated enrollment preserves existing progress. | course | Duplicate enroll preserved two reports | Pass |
| AV11 | Optional lesson starts remain optional. | course | Direct completion succeeded without begin | Pass |
| AV12 | Repeated lesson completion produces no duplicate progression. | course | Same version and state returned | Pass |
| AV13 | Two completed lessons without a passed assessment do not complete a module. | course | Two reports yielded 66%, no module badge | Pass |
| AV14 | A passed assessment without both completed lessons does not complete a module. | concurrentEnrollmentAndGrade | Grade alone left module incomplete | Pass |
| AV15 | All approved module requirements produce the correct completion state. | course | Three modules and path reached 100% | Pass |
| AV16 | Concurrent completion preserves authoritative progress. | atomicCompletion | One accepted write and one 412 | Pass |
| AV17 | Correct exact-set answer selection produces the expected grade. | exactSetsAndDurableHistory | All five sets correct earned 100 | Pass |
| AV18 | Incomplete answer selection follows exact-set grading rules. | course | Subset on fifth question earned zero for that set | Pass |
| AV19 | Additional incorrect selections follow exact-set grading rules. | exactSetsAndDurableHistory | Superset on fifth earned zero for that set | Pass |
| AV20 | Duplicate selections cannot inflate grading outcomes. | retakes | Duplicate choice rejected with 400 | Pass |
| AV21 | A score below 80% does not pass. | retakes | Three correct earned 60 and failed | Pass |
| AV22 | A score of exactly 80% passes. | course | Four correct earned 80 and passed | Pass |
| AV23 | A score above 80% passes. | retakes | Five correct earned 100 and passed | Pass |
| AV24 | An unsuccessful retake preserves an earlier passing outcome. | exactSetsAndDurableHistory | Later 60 and 0 retained passed state | Pass |
| AV25 | Multiple valid retakes preserve complete internal history. | test_grades via exactSetsAndDurableHistory | Stored 80,100,60,0 chronologically | Pass |
| AV26 | Participant-facing responses contain only approved assessment projections. | exactSetsAndDurableHistory and publicCurriculum | Only approved result fields and no private key | Pass |
| AV27 | Valid diagnostic practice produces the approved educational outcome. | diagnostics | Correct choice matched | Pass |
| AV28 | Unsuccessful diagnostic evaluation does not produce unsupported completion. | diagnostics | Retry remained submitted without badge | Pass |
| AV29 | Standalone fictional practice remains independent of repository availability. | repositoryPractice | Standalone challenge visible after transfer | Pass |
| AV30 | Repository-backed practice follows current B05 authorization. | repositoryPractice | Linked challenge visible with live grant | Pass |
| AV31 | Repository transfer quarantine remains effective across educational operations. | repositoryPractice | Hidden on transfer, replay refused | Pass |
| AV32 | Historical practice evidence survives repository access loss. | repositoryPractice | One attempt and one badge retained | Pass |
| AV33 | Each of the six private achievements requires its exact approved evidence. | course, diagnostics and badges | All six earned at defined steps | Pass |
| AV34 | Concurrent qualifying educational activity produces the correct unique achievement records. | concurrentEnrollmentAndGrade and concurrentPractice | One qualifying badge per race | Pass |
| AV35 | Participant-scoped educational records remain isolated between synthetic accounts. | protectedProgress | Other account had zero evidence and no progress | Pass |
| AV36 | Repeated authorized commands preserve approved idempotency semantics. | diagnostics | Same key preserved snapshot, changed data conflicted | Pass |
| AV37 | Transaction rollback preserves consistency across educational state, audit, receipts and outbox. | atomicCompletion | Faults preserved digest and receipt, audit and outbox counts | Pass |
| AV38 | Learning and practice produce no verified contribution, financial or unauthorized reputation effects. | ArchitectureTest, V0014 review and F14 F | No professional, paid or contribution effects | Pass |
| AV39 | Application and PostgreSQL restart preserve educational history. | concurrentPractice and verify-native | Application and cluster comparisons matched | Pass |
| AV40 | Complete backend, frontend and F14 regression remains successful. | Regression in W | Mandatory suites green | Pass |

## W. Final regression, build and contract verification

| Local checks | Passed | Failed | Errors | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Unit and component | 36 | 0 | 0 | 0 |
| Architecture | 13 | 0 | 0 | 0 |
| Native PostgreSQL | 106 | 0 | 0 | 0 |
| Backend | 155 | 0 | 0 | 0 |
| Frontend | 603 | 0 | 0 | 0 |
| Combined | 758 | 0 | 0 | 0 |

The audit added one unit and one integration test over the implementation checkpoint and strengthened existing assertions. Native breakdown covers AuditIT 23, NativeIT 8, IdentityIT 56 and OperatorIT 19. All ten F14 groups A–J appear within the frontend count. No second count for packaging or F14. Synthetic failure injection generated expected negative responses.

Java 21 Maven clean package and dependency convergence passed. The archive contains V0014 and excludes test fixture SQL and SubmissionTest. The hosted workflow retains verification and expects 14 then 0. Local architecture and draft checks cover 14 modules, 53 planned tables, 73 operations, 32 policies and 24 diagrams. Redocly minimal checks passed for both documents. A controller method and path comparison matched all 27 mappings to the canonical API. No private study marker or synthetic q1 key was found in the native launcher output. Local credential pattern, artifact, whitespace and inventory inspection covered tracked edits and new files. This is a scoped check of the local change.

## X. Resource measurements and changed-file inventory

Free RAM before and after verification was 557,395,968 and 836,374,528 bytes. Free disk was 19,366,473,728 and 19,252,965,376 bytes. These are host samples. Peak usage was not measured. Maven and test JVMs each have 384 MiB heap limits, migration JVM 256 MiB, two active processors. Local/test pool defaults are 3/2. Sequential jobs with one disposable native server at a time, two competing requests per B06 race. PostgreSQL 17.10, 20 connections maximum and 32 MiB shared buffers.

Clean packaging took 29.860 s. Maven native verify took 1 min 47 s within approximately 154.75 s for the launcher measured by log timestamps. Node reported 10.910 s. Five retained B06 clusters including one new audit run. All had no postmaster PID file, temporary bootstrap file or listener on their verification port at inspection.

| Temporary directory under Windows TEMP | Port | Bytes |
| --- | ---: | ---: |
| mergebase-8a3f1836-b959-4fcc-a18b-43be0998bbd2 | 54839 | 78,796,643 |
| mergebase-4de7e5f3-251e-4eb8-aaeb-d280165f570f | 51633 | 81,569,648 |
| mergebase-dfe0a61a-2095-487d-83ce-5f12b3063ddc | 61192 | 81,377,205 |
| mergebase-e6963d26-2bac-4e88-aa2a-5e2f694163ea | 55056 | 81,409,880 |
| mergebase-4d43dca9-1938-437b-ba51-5a94bf211440 | 63319 | 81,435,145 |

25 intended files, 16 modified and 9 new. Zero dependency or frontend changes. The [implementation inventory](B06_IMPLEMENTATION_REPORT.md) lists the original 23 paths. The audit additionally updates docs/ARCHITECTURE_DECISIONS.md and adds docs/B06_FINAL_AUDIT.md.

## Y. Findings, remediation and remaining limitations

1. **Medium · Assessment authoring · Closed.** Independent choice limits permitted a correct answer exceeding the 65,536-byte request cap. Five sets of ten 1,600-character values already require 80,000 characters. V0014 now checks serialized key size with 256 bytes reserved for the compact request envelope. invalidCurriculum rejects this oversized fixture. Ordinary submissions remain bounded. Authors should leave room for encoding overhead.
2. **Low · Text validation · Closed.** PostgreSQL trimmed ordinary spaces while Java counted UTF-16 units. Tab-only titles and nonbreaking-space reflections could pass, and valid supplementary characters could consume the submission budget twice. The migration rejects whitespace-only catalogue fields using PostgreSQL character classes. Submission checks code points and rejects space-only notes. invalidCurriculum and unicodeBoundsMatchPostgres verify the controlled edge cases. The byte cap still applies and database character categories depend on locale.
3. **Informational · Evidence coverage · Closed.** Earlier tests sampled badges and current results. Exact award lists, ordered grade history, a superset answer and receipt, audit and outbox rollback counts now have explicit assertions. These tests cover the approved synthetic curriculum and two-client races. They do not measure production concurrency.

**B03 follow-up.** The earlier B05 observation of an expected 200 and actual 401 at GatewayFixture.login during OperatorIT.privilegeBoundariesAndRollback remains unexplained. It did not recur during the 19 operator tests. No retry or lifetime change. Keep the investigation open for B17 and capture sanitized rejection-stage and clock evidence on recurrence.

Production curriculum approval, full history delivery with contract review due before B16, frontend API cutover and live GitHub integration including OAuth and App credentials are outstanding. Submitted code is never executed. Production administrative authentication, real gateway and MFA verification remain outside this run. Hosted CI and Docker were not executed. Persistent infrastructure, PostgreSQL host patching, distributed throttling, automated retention, production key custody, performance measurement and independent production security assessment remain release gates. Visibility snapshots scan the catalogue. Validate paging costs and lock contention at production scale.

## Z. Final acceptance, Git verification and B07 prerequisites

Local acceptance only. The final Git receipt is reported after the commit so its hash can be compared with the pre-commit index tree without rewriting history. No push or merge is authorized.

B07 review should start with F17 propose and proposals (funder), consent (party), decideConsent (maintainer) and the repository governance projection. Review dependencies on later funding separately. Revalidate current B02 eligibility, B03 separation, B04 organization membership and B05 repository authority, stable issue identity and transfer quarantine. Preserve historical education, avoid granting privileges from learning records and keep B01 authorization, receipts, atomic audit and outbox guarantees. No B07 implementation was started.
