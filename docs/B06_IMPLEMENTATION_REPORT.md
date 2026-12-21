# B06 · Learning and practice implementation · 2026-12-21

The [final audit](B06_FINAL_AUDIT.md) supersedes the checkpoint counts and qualification below. It records two fixes, 155 backend tests, 603 frontend tests and 25 intended files.

## A. Executive summary

The backend now supports edition-specific learning, private assessment and diagnostic practice through five canonical operations. Test-only curriculum exercises the full lifecycle. Production starts with an empty catalogue. The frontend remains simulated. This report preserves the pre-audit implementation evidence.

## B. Repository integrity

Initial HEAD 5d005baf6300f6c0ebfe624802ee798579ce889d on feature/b06-learning-practice matched develop and origin/develop, with a clean tree and index and 0/0 divergence from the tracking branch. Verified all 24 finalized F00–F17 and B00–B05 ancestors, including F17 ba2e89e, B00 ac9c63a, B01 db83438, B02 a504acd, B03 4333df7, B04 1405dc3 and B05 5cf5d9b. B05 and initial HEAD have identical trees. backup/f15-recovery remains at 79d9b49. No history changes.

## C. Canonical architecture reconciliation

F17 learning owns all five entities. B02 resolves the participant, B01 owns atomic delivery and B05 decides repository visibility. F11 supplies the learning model. The [runbook](../backend/README.md#b06-learning-and-practice) lists exact routes. Public catalogue returns ContentPage. The learner policy protects progress (ProgressItemPage), learn, assess and practice (ProgressItem). Existing Problem, correlation, CSRF, origin, precondition and receipt conventions apply. No new schema, operation or policy in the F17 contracts. The operational OpenAPI file covers only the three health probes.

The cumulative inventory is 23 of 53 tables, 14 Flyway migrations and 27 of 73 mapped API operations. 24 have success paths, two B02 operations remain restricted, one B03 mapping is partial and 46 are unmapped.

## D. Approved architecture decisions

Product owner approved option 1 for all four [decisions](LEARNING_CENTRE_ARCHITECTURE.md).

1. Audited internal drafts, immutable published editions and retirement with retained evidence. No automatic credit on replacement and no production curriculum approval.
2. Explicit enrollment, self-reports, two lessons plus one exact-set pass per module, 80% threshold, unlimited retakes and six private milestones. Diagnostic choice alone can earn a practice match.
3. Standalone or B05-backed practice. Current authorization and issue relationships govern visibility. Submitted links remain inert.
4. All attempts retained internally. Deliver only the current permitted projection. Review full owner history delivery before B16.

## E. LP01–LP44 engineering module matrix

44 assessed. Each row records the implementation or its approved boundary.

| Module | Scope | Evidence |
| --- | --- | --- |
| LP01 | Architecture and contract reconciliation | Contracts and policy mapping in C |
| LP02 | Learning domain architecture | LearningController → Learning → PostgresLearning with Submission validation |
| LP03 | Practice domain architecture | Practice uses the same educational boundary |
| LP04 | Database schema reconciliation | Five tables in F |
| LP05 | Forward-only database migrations | Fresh, upgrade, repeat in G |
| LP06 | Learning catalogue persistence | Public page query and stable UUIDs |
| LP07 | Learning path management | Complete path publication trigger |
| LP08 | Module and lesson relationships | Parent checks and module uniqueness |
| LP09 | Learning content lifecycle | Draft, published, retired |
| LP10 | Learning prerequisites | Explicit enrollment only |
| LP11 | Participant enrollment | Unique account and content |
| LP12 | Learning progress persistence | Versioned rows and restart comparison |
| LP13 | Lesson completion | Optional begin and self-report |
| LP14 | Module completion | Three steps per module |
| LP15 | Learning path completion | Nine steps per path |
| LP16 | Progress calculation | Integer rollups from persisted evidence |
| LP17 | Learning resource validation | Plain text allowlist and inert URLs |
| LP18 | Practice challenge catalogue | Public practice projections |
| LP19 | Practice challenge lifecycle | Publication plus current B05 visibility |
| LP20 | Challenge difficulty classification | Four internal levels validated |
| LP21 | Repository and issue references | Repository and matching open issue |
| LP22 | Repository authorization | Live B05 eligibility on reads and writes |
| LP23 | Practice attempt creation | Start precedes submission |
| LP24 | Practice submission validation | Bounded strict JSON, notes, URL and choice checks |
| LP25 | Practice evaluation | Server-only diagnostic comparison |
| LP26 | Evaluation result persistence | Append-only submitted history for runtime |
| LP27 | Practice completion | Matched state retained |
| LP28 | Attempt history | Internal participant history implemented, full delivery deferred by decision 4 |
| LP29 | Duplicate submission protection | Receipt and open-draft uniqueness |
| LP30 | Participant authorization | B02 session plus active Learner |
| LP31 | Cross-account isolation | User-bound queries, tags and receipts |
| LP32 | Learning API implementation | catalogue, progress, learn and assess |
| LP33 | Practice API implementation | practice |
| LP34 | Idempotency integration | B01 semantic fingerprints |
| LP35 | Audit attribution | USER and SYSTEM attribution |
| LP36 | Transactional outbox integration | Atomic learning.progress.v1 and audit |
| LP37 | Contribution evidence isolation | ArchUnit separation and evidence checks |
| LP38 | Financial and reputation isolation | No professional or economic event |
| LP39 | Database privilege enforcement | Owner functions and runtime checks |
| LP40 | Concurrency and transaction verification | Two-client tests and injected failures |
| LP41 | Security and negative testing | Negative HTTP and database checks |
| LP42 | Complete regression verification | Regression record in W |
| LP43 | Documentation and contract reconciliation | Runbook and decision record |
| LP44 | Final implementation qualification | Qualification in Z |

## F. Database schema

V0014 uses UUIDs, creation times and versions. Content retains F17 slug and edition uniqueness and adds publication and optional repository and issue references. Progress adds percentage to the unique account/content relation. Assessment attempts add submission time and a partial unique index for the open draft. Practice attempts retain responses and diagnostics. Achievement links to the earning progress row and is unique by user, badge and edition. Attempts and achievements reference the owning account/content pair. Immutable content UUIDs identify exact editions.

## G. Migration integrity

V0001–V0013 unchanged. The native launcher exercised fresh 14 then 0 and sequential test upgrades of 3, 2, 3, 4, 1, 1 then 0, including the explicit B05 stop at 13. Flyway validation ran on repeat. Hosted fresh counts now expect 14 then 0. No hosted run claimed. Runtime startup checks baseline and column privileges. Native verification checks function ownership, fixed search paths, execution grants and denied direct access. The JAR includes V0014 and excludes fixture SQL and test classes.

## H. Learning catalogue and content authority

Only internal owner transactions can provision content. Public projection selects approved fields and excludes answer keys and private diagnostics. Search is literal across slug and title. Sort by creation timestamp and UUID resolves ties. Signed continuations bind the query and visible revision for five minutes. The page limit is 1–100. No automatic curriculum import. Plain text carries display guidance, with no executable resource field.

## I. Learning lifecycle and relationships

Insert draft content parent first. Publish a complete path atomically. The deferred constraint checks children and edition relationships. Each module has one assessment. Lessons have no invented prerequisites beyond enrollment. Publication locks content. Whole-tree retirement hides new participation and retains rows. Replacements require distinct edition identities. Suggested sequence uses catalogue ordering and carries no authorization meaning.

## J. Participant progression

Enroll once per path edition. Save toggles an independent flag on path, module or lesson. Beginning a lesson is optional. Completing one records a self-report and cannot be undone by a later start. Starting a quiz selects a single open assessment draft. Both module and assessment UUIDs resolve to that assessment. The client must use contentId and edition rather than a local attempt reference.

## K. Completion and progress calculation

Recompute from distinct recorded reports and passed assessments. Divide completed steps by 3 or 9 with integer flooring after multiplying by 100. The approved hierarchy prevents zero denominators. Only all steps produce 100. The state string on modules and paths includes the percentage after a colon. Saved items carry a saved suffix. Private badges mark first reported lesson, module, assessment pass, path, diagnostic match and three distinct matched challenges per edition. Unique constraints prevent duplicate awards.

## L. Practice catalogue

Practice is a content kind. Internal difficulty is Beginner, Intermediate, Advanced or Expert. The canonical Content schema has no separate difficulty or diagnostic options field. Authors must include participant-facing instructions in body. Standalone exercises have no provider dependency.

## M. Practice attempt lifecycle

Start the eligible challenge before submitting. Each intentional submission appends an attempt. Unassessed and retry outcomes leave the challenge submitted unless a previous match exists. A new match records matched progress. A repeat attempt can update the displayed diagnostic without erasing a previous match.

## N. Submission validation

Strict JSON objects only. Reject duplicate properties, trailing JSON, unsupported fields, invalid types, malformed UUIDs, unexpected editions and bodies over 65,536 bytes. Practice needs nonblank notes, sample, self-declared checked flag and empty, a or b choice. Strings are limited to 2,000 Unicode code points after audit remediation. Optional HTTPS references require a host and exclude user information. No submitted URL retrieval, HTML rendering or code execution. F11 accepts longer samples and shorter notes and URLs. The future adapter must enforce the intersection and omit absent URLs.

## O. Evaluation authority and result persistence

PostgreSQL reads private immutable rules. Five distinct question IDs, bounded choices, exact unordered sets and no duplicates. Missing selections earn zero. Each correct set gives 20 points. Tests exercise 60, 80 and 100, partial multiple selection, failed retake after success and unknown questions. Only an open draft can be graded. No lifetime cap. Progress retains passed status while the projection can show a later lower grade or open draft. Practice compares one diagnostic selection to the stored rule. It proves no coding ability.

## P. Repository integration and visibility

A challenge may reference a repository and optionally its open issue. A mismatched issue is invalid. The B05 public predicate checks installation, owner seat, organization, role, account, grant freshness, visibility and opt-out. Writes lock the linked authority rows and recheck availability. Transfer quarantine removes public and private projections and blocks old receipt replay. The controlled provider test confirms retained counts without exposing protected metadata. No GitHub mutation or live provider test.

## Q. Authentication and participant authorization

An active B02 participant needs a currently granted and selected Learner role. The filter handles browser credentials and CSRF. The service resolves current authority in the transaction. Restricted functions validate the identity capability and live account, role and session. Separate B03 authority gives no participant permission.

## R. Cross-account isolation

No client-supplied user selector. Progress, attempts and badges use the resolved account. A different learner cannot reuse a progress tag or submit against the first learner's started challenge. Receipts retain references. Replays reauthorize and read current owner projections. Full internal history stays beyond the runtime table grants.

## S. Idempotency and transaction integrity

B01 scopes receipts to participant, operation, resource and key. The digest includes edition, signed precondition and a domain-separated keyed representation of canonical input. Selection order is normalized. Conflicting payloads return 409. A stale precondition on a fresh command returns 412. Session and account locks serialize authorizations. Concurrent clients exercise enrollment, lesson completion, grading and duplicate practice. Receipt, progress event and audit failure injection verifies rollback, including a graded attempt.

## T. Audit and transactional outbox

Internal provisioning records SYSTEM learning.content. Successful commands use the resolved USER identity and correlation. Changes to individual and aggregate progress rows emit learning.progress.v1 with the row ID and version. The event guard checks the matching persisted version. B01 records audit.recorded.v1 in the same transaction. No raw submission, key or score in audit metadata or event envelopes. Unchanged commands can be audited without an additional progress event.

## U. Contribution, financial and reputation isolation

ArchUnit rejects cross-domain consumers, including a negative bounty fixture. The learning adapter imports only permitted identity and command ports. V0014 writes educational rows and existing audit and delivery infrastructure. It creates no paid claim, contribution, ledger, payout, recruitment, Passport or reputation record. F14 group F verifies the frontend isolation invariant. Future services still require independent checks.

## V. S01–S60 scenario dispositions

60 applicable passed, 0 deferred, 0 not applicable and 0 failed. S39 concerns internal participant scoping. Full HTTP attempt history remains separately deferred. Evidence includes native JUnit methods, regression groups and source inspection where downstream domains do not yet exist.

| ID | Scenario | Disposition and evidence |
| --- | --- | --- |
| S01 | Available learning content is discoverable. | Pass · publicCurriculum |
| S02 | Unpublished learning content is excluded. | Pass · publicCurriculum |
| S03 | Retired content follows approved visibility rules. | Pass · publicCurriculum and retirement |
| S04 | Learning catalogue ordering is deterministic. | Pass · publicCurriculum |
| S05 | Invalid content identifiers are rejected. | Pass · invalidSubmission |
| S06 | Content relationships remain consistent. | Pass · course |
| S07 | Invalid parent-child relationships are rejected. | Pass · invalidCurriculum |
| S08 | Approved prerequisite requirements are enforced. | Pass · course |
| S09 | Content metadata validation rejects invalid input. | Pass · invalidCurriculum |
| S10 | Catalogue pagination remains bounded and deterministic. | Pass · publicCurriculum |
| S11 | Authenticated participant begins approved learning progression. | Pass · course |
| S12 | Duplicate enrollment or association does not create duplicate records. | Pass · course and concurrentEnrollmentAndGrade |
| S13 | Authorized participant records valid completion evidence. | Pass · course |
| S14 | Repeated completion does not inflate progress. | Pass · course |
| S15 | Progress is calculated from authoritative persisted state. | Pass · course |
| S16 | Incomplete requirements do not produce completed status. | Pass · course |
| S17 | Module completion follows approved requirements. | Pass · course |
| S18 | Path completion follows approved requirements. | Pass · course |
| S19 | Concurrent completion produces consistent results. | Pass · atomicCompletion |
| S20 | Historical progress survives approved content lifecycle changes. | Pass · retirement |
| S21 | Available practice challenges are discoverable. | Pass · publicCurriculum |
| S22 | Restricted challenges are excluded. | Pass · repositoryPractice |
| S23 | Unsupported challenge classification is rejected. | Pass · invalidCurriculum |
| S24 | Authenticated participant creates a valid practice attempt. | Pass · diagnostics |
| S25 | Invalid challenge references are rejected. | Pass · invalidSubmission |
| S26 | Unavailable challenge attempt creation follows approved policy. | Pass · retirement |
| S27 | Malformed practice submission is rejected. | Pass · invalidSubmission and inertEvidence |
| S28 | Excessive submission size is rejected. | Pass · invalidSubmission |
| S29 | Valid submission enters the approved lifecycle. | Pass · diagnostics |
| S30 | Repeated submissions follow canonical attempt and idempotency rules. | Pass · diagnostics |
| S31 | Trusted evaluation produces an approved outcome. | Pass · diagnostics |
| S32 | Participant-supplied evaluation status cannot establish success. | Pass · invalidSubmission |
| S33 | Invalid evaluation transitions are rejected. | Pass · diagnostics and course |
| S34 | Evaluation result is persisted durably. | Pass · diagnostics and concurrentPractice |
| S35 | Failed evaluation does not produce unauthorized completion. | Pass · diagnostics |
| S36 | Successful evaluation produces only approved educational effects. | Pass · diagnostics and evidence counts |
| S37 | Duplicate evaluation does not duplicate completion effects. | Pass · concurrentPractice |
| S38 | Concurrent evaluation preserves authoritative state. | Pass · concurrentEnrollmentAndGrade |
| S39 | Attempt history is correctly scoped to its participant. | Pass · protectedProgress and scoped counts |
| S40 | Historical evaluation evidence survives approved challenge changes. | Pass · retirement |
| S41 | Valid approved repository reference is accepted. | Pass · repositoryPractice |
| S42 | Invalid repository or issue relationship is rejected. | Pass · repositoryPractice |
| S43 | Restricted repository metadata is not disclosed. | Pass · repositoryPractice |
| S44 | Repository visibility loss is respected by practice functionality. | Pass · repositoryPractice |
| S45 | Repository transfer quarantine is respected. | Pass · repositoryPractice |
| S46 | Unauthenticated access to protected educational records is rejected. | Pass · protectedProgress |
| S47 | Cross-account progress access is rejected. | Pass · protectedProgress |
| S48 | Cross-account practice attempt access is rejected. | Pass · protectedProgress |
| S49 | Revoked participant session cannot perform protected mutations. | Pass · protectedProgress |
| S50 | Operator authentication does not implicitly grant participant identity. | Pass · protectedProgress and separate B03 filter chain |
| S51 | Duplicate idempotent request produces one approved effect. | Pass · concurrentPractice |
| S52 | Conflicting idempotency fingerprint is rejected. | Pass · diagnostics |
| S53 | Unauthorized replay of protected educational results is rejected. | Pass · repositoryPractice and protectedProgress |
| S54 | Transaction failure rolls back associated educational state. | Pass · atomicCompletion and concurrentEnrollmentAndGrade |
| S55 | Required audit and outbox records remain transactionally consistent. | Pass · evidence counts and atomicCompletion |
| S56 | Practice completion does not create verified contribution evidence. | Pass · rejectsBountyAccessToEducation and U |
| S57 | Learning and practice do not create financial obligations or payouts. | Pass · enforceOwnershipAndLayers and U |
| S58 | Educational completion does not create unauthorized contribution reputation. | Pass · enforceOwnershipAndLayers and U |
| S59 | Application and PostgreSQL restart preserve authoritative educational state. | Pass · concurrentPractice and native restart comparison |
| S60 | Complete B00–B05 and frontend regression remains successful. | Pass · Full regression in W |

## W. Automated tests and build verification

| Final local suite | Passed | Failed | Errors | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Unit and component | 35 | 0 | 0 | 0 |
| ArchUnit | 13 | 0 | 0 | 0 |
| Native PostgreSQL | 105 | 0 | 0 | 0 |
| Backend total | 153 | 0 | 0 | 0 |
| Frontend Node | 603 | 0 | 0 | 0 |
| Combined | 756 | 0 | 0 | 0 |

The 137 backend baseline tests remain, plus 3 domain, 1 architecture and 12 native tests. Native counts were AuditIT 23, NativeIT 8, IdentityIT 55 and OperatorIT 19. All ten F14 groups A–J passed within the 603. Repeated packaging and verification runs are counted once. The final run included a valid independent operator session rejected on participant progress, exact partial-set grading and denial of internal helper execution. The prior B03 intermittent denial did not recur.

Maven clean package, dependency convergence, native verify, application restart and PostgreSQL restart snapshot all passed. Architecture verification passed across 14 modules, 18 gates, 53 tables, 73 operations and 32 policies. Draft checks included 11 rejected examples and 24 diagrams. Redocly minimal lint passed for both OpenAPI descriptions. Git diff whitespace checks and separate inspection of changed and untracked files found no generated artifacts or credential patterns. This local inspection does not certify repository history.

## X. Resource measurements and changed-file inventory

Initial free RAM 740,110,336 bytes and disk 27,125,637,120 bytes. Final free RAM 844,328,960 bytes and disk 19,354,255,360 bytes. Host snapshots include unrelated system activity. Clean package took 25.235 s. Backend Maven verify took 1 min 39 s within the native launcher interval of approximately 140.28 s measured from log timestamps. Frontend Node tests took 21.726 s. Maven and test JVM limits 384 MiB each, migration JVM 256 MiB, two active processors. One verification job and disposable server at a time. PostgreSQL 17.10 with 32 MiB shared buffers, 20 connections maximum. Pool defaults 3 local and 2 test. Two contenders in B06 race tests. No measured peak usage.

Four disposable B06 clusters retained under the Windows temporary directory. All four lacked a live PID file and temporary bootstrap file. No TCP listener remained on their verification ports. Earlier milestone directories were left untouched.

| Directory | Port | Bytes |
| --- | ---: | ---: |
| mergebase-8a3f1836-b959-4fcc-a18b-43be0998bbd2 | 54839 | 78,796,643 |
| mergebase-4de7e5f3-251e-4eb8-aaeb-d280165f570f | 51633 | 81,569,648 |
| mergebase-dfe0a61a-2095-487d-83ce-5f12b3063ddc | 61192 | 81,377,205 |
| mergebase-e6963d26-2bac-4e88-aa2a-5e2f694163ea | 55056 | 81,409,880 |

15 modified, 8 new, 0 staged. No new dependencies or frontend changes.

```text
 M .github/workflows/backend.yml
 M CHANGELOG.md
 M DEVELOPMENT_STATUS.md
 M README.md
 M backend/README.md
 M backend/database/verify.sql
 M backend/src/main/java/com/mergebase/foundation/Database.java
 M backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
 M backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
 M backend/src/main/java/com/mergebase/foundation/Problems.java
 M backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
 M backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
 M backend/src/test/resources/fixture.sql
 M docs/LEARNING_CENTRE_ARCHITECTURE.md
 M scripts/verify-native.ps1
?? backend/src/main/java/com/mergebase/learning/api/LearningController.java
?? backend/src/main/java/com/mergebase/learning/application/Learning.java
?? backend/src/main/java/com/mergebase/learning/domain/Submission.java
?? backend/src/main/java/com/mergebase/learning/infrastructure/PostgresLearning.java
?? backend/src/main/resources/db/migration/V0014__learning.sql
?? backend/src/test/java/com/mergebase/bounties/application/ForbiddenLearning.java
?? backend/src/test/java/com/mergebase/learning/domain/SubmissionTest.java
?? docs/B06_IMPLEMENTATION_REPORT.md
```

## Y. Findings, remediation and remaining limitations

An early development run picked up an incomplete service and a fixture that populated the B01 outbox too early. Completed service registration and moved curriculum creation into the learning test setup. An intermediate native run passed 99/100. The revoked POST was rejected with 403 by CSRF before the expected 401. Separate assertions now check the GET 401 and POST 403. A test helper name collision was qualified before repackaging. No authentication control was relaxed. The historical intermittent B03 synthetic authentication denial from B05 remains unexplained.

Remaining work includes production curriculum approval, content review procedures, operational access and retention policy, deployment secrets, hosted verification, accessibility and live client integration. Snapshot generation scans visible content and uses offset paging. Measure production scale, query cost and lock contention before launch. No browser, live GitHub, production gateway, failover or load certification. Existing B00–B05 operational limitations remain in force.

## Z. Final implementation qualification and B07 prerequisites

**IMPLEMENTATION COMPLETE — READY FOR SEPARATE FINAL ENGINEERING AUDIT**

The subsequent separate audit passed with documented limitations. B07 needs independent participant and operator authority, current membership, verified repository and issue IDs, transfer quarantine, preserved educational history and B01 atomicity. No proposal, consent, funding, competition, paid claims or settlement work began. B07 requires separate authorization.
