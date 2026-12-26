# B15 independent final engineering audit

## A. Executive disposition

Local acceptance with documented limitations. This review covers the backend and unchanged simulated frontend. No production qualification or deployment. The implementation report remains a separate historical checkpoint.

## B. Starting repository

Branch feature/b15-notifications-oversight, HEAD ce8f911c953a0096ae7446018cac181639e60bc7, committed tree 603d03096775ba689e83447180cc32d40ba4c5fa. B14 9d95aaacc6a1067ae6576b6ec8b6209c1ec3b1a1 is an ancestor. Git history contains all 33 milestone commits F00-F17 and B00-B14. backup/f15-recovery points to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Initial upstream divergence 0/0, empty index, 20 modified files and nine new files.

## C. Architecture inventory

Compared contracts/openapi/mergebase.json operations to HTTP method and path annotations, including array mappings and controller prefixes. All 73 matched. The separate backend/openapi/operations.json describes three local probes. The 95 schema definitions, 32 keys in contracts/policies.json and 30 event types in contracts/events.schema.json remain stable. Of the 73 operations, 70 have configured success paths under the historical accounting rule. GET /admin/reports/{area} also has tested success for supported areas and remains partial. B02 refuses both GitHub link and unlink. These are capability counts, not 73 independent success tests.

The 53 canonical tables in architecture/database/draft.sql are complete across 25 migrations. No dependency manifest, lockfile, earlier migration or frontend implementation changed.

## D. Change review

Y lists exact paths. The controller/filter changes route the six operations, with separate staff authentication, participant CSRF and public read boundaries. Database.java adds an isolated V24 target for rehearsals. ArchitectureTest keeps the existing restrictions with named B15 additions. Dispatch.java retains its six-argument constructor. PostgresDispatch reads nullable scope for earlier events. The schema requires scope only for notification.changed.v1. No provider integration, secrets or generated reports are intended for Git.

## E. Database and migration

V0025__notifications.sql adds account foreign keys, one preferences row per user, recipient/event/category uniqueness, inbox ordering index, UUID-format references, positive business versions and non-negative BIGINT inbox_revision. Nullable lifecycle timestamps encode independent states. Provenance is checked by functions and live joins rather than a foreign key to every domain. Runtime roles cannot access either table directly. backend/database/verify.sql, Flyway validation, app startup and native tests exercise the owner/runtime split, fresh 25 + 0 run and restart. Use scripts/verify-native.ps1 on an isolated cluster.

## F. Populated upgrade

-Historical used git archive of the starting HEAD and the original concurrentPractice, consentBindingAndCurrentInbox, reputationPublication, exceptionalReleaseRetainsSeat, independentSettlementAndClosure and contradictoryMovementUnderQuarantine. All six ran against V0024. Ordered row digests and counts matched for 51/51 tables, 41 populated and ten empty, including audit, outbox and pre-existing consumer receipts. This checks logical values on synthetic data. Only new notifications.projector.v1 receipts are excluded from the digest. Each pre-existing event must have a receipt and no notification may be backfilled. The migration also adds the B15 schema and Flyway history entry. Final populated run used cluster dbf9fd47-22ad-4827-84ad-4b5e5f59368d.

## G. Durable activation

notification-activation.sql runs the actual migration inside a rolled-back transaction and checks absence of the table and receipts. A separate transaction inserts a genuine event and acknowledges it through B01. Its own uncommitted view supplies the comparison baseline. It commits only after detecting a waiting AccessExclusiveLock on outbox, conflicting with its RowExclusiveLock. Flyway then obtains the lock and the subsequent statement sees committed events under READ COMMITTED. notification-late.sql begins before Flyway, waits for transactional DDL visibility, verifies baseline coverage and publishes afterward without an activation receipt. Its disposable insert rolls back. notifications.sql separately exercises post-activation processing. No clock cutoff.

## H. Consumer

notice_project locks a single outbox row, detects independent receipts, resolves exact candidates and commits notice, audit and receipt in one statement. SQL cases cover acknowledged events, duplicates, muting, recipient loss, missing authority and subsequent unrelated progress. Audit and notification events are skipped by the worker. PostgresNotifications scans 16 jobs per call, advances past failures and wraps at exhaustion. The scheduler is opt-in. Deferred work remains observable through backlog counts. Durable retry timing, dead-letter storage and fair scheduling across repeated crashes remain open.

## I. Transition evidence

The [source and recipient matrix](B15_NOTIFICATION_ARCHITECTURE.md) is read alongside V0025 verify_audit_reference, notice_candidates and notice_pending. Exact source UUID and revision, immutable consent or claim relationships and current visibility govern eligibility. Learning completion, active seats, governance, competition, review, settlement, evidence and recruitment use generic templates. Permanent exclusions cover unsupported event classes and superseded revisions. An eligible but inaccessible exact revision stays pending. No inferred history. Some permanently hidden revisions can remain pending indefinitely.

## J. Current authority

notice_visible checks the active account, live session, active role, current candidates and category settings before search, ordering, filtering, pagination and counts. notice_page derives the page digest from visible records and the bulk digest from visible unarchived records. Session-bound cursor and ETag generation exclude the internal revision. Mutation and replay resolve current authority. Tests cover revoked roles, profile and organization changes, removed seats, transferred or hidden repositories and cross-account refusal. Historical B02 and B12 regressions cover account restrictions and financial holds. Quarantine propagation to review disclosure also has SQL predicate inspection. No timing-channel guarantee.

## K. Recruitment

noticeIntroductionConsentBinding exercises creation, authorized retrieval, profile withdrawal/restoration, organization restriction, removal of a company seat, accepted response, consent withdrawal and re-consent. Obsolete notices stay hidden and a repeated organization-recipient introduction returns 409. V0024 recruitment_current binds the original sender and consent version. Notice bodies contain no interest text, contact data or pipeline stage.

## L. Preferences

notice_defaults returns muted [], email/push/quiet/reduce false, digest Off, 22:00 to 07:00 UTC. GET leaves no row. Java validates all nine fields, unique optional categories, time and zone. SQL enforces canonical types. Tests exercise invalid categories, duplicate categories, invalid zone, stale preference version, suppression and authorized restoration without retroactive creation. No external delivery.

## M. Lifecycle

notice_write separates read/unread from archive/restore. Equivalent updates preserve versions. The SQL and HTTP fixtures cover state transitions, no-op, stale precondition, cross-account denial, protected replay after muting and fresh destination checks. No delete route.

## N. Aggregate and revision

Individual events carry notification UUID and version under notification scope. Bulk uses the recipient account UUID and inbox_revision under recipientInbox. Scope participates in uniqueness and event shape. Historical envelopes lack this field. Revision zero is internal, independent of preference version one. PostgreSQL arithmetic overflow aborts the transaction. Concurrent initialization and restart coverage appear in O and T.

## O. Bulk mutation and concurrency

The recipient lock precedes snapshot validation. A single materialized authorized set supplies both the digest and UPDATE. SQL reproduced 103 notices with one archived and 102 updated across pages, one inbox increment and one synchronization event. The individual event count remained 104 including archive. A mixed subtransaction also included hidden and already-read records. Rollback left no bulk event or changed state. A second bulk preserved prior reads. notificationBulkReplayAndPrivacy checks duplicate keys, command receipt joined to one audit record, new arrivals and competing keys. individualAndBulkShareSnapshotBoundary races archive against readAll. concurrentInboxAndPreferenceInitialization races first preference and bulk writes. Event volume is constant per meaningful bulk, database work grows with the authorized set.

## P. Administrative inspection and reporting

Inspection uses a live B03 operator session, existing gateway MFA, role/target checks, validated reason, confirmation, CSRF, If-Match and idempotency. The reason contributes to the fingerprint. The audit records operator, operation and target. No raw reason or inspected payload is returned. inspectionIsScopedAndNonMutating checks invalid purpose/confirmation, duplicate replay, one attributed action, unchanged target and aggregate health. unsupportedReportIsNotAnEmptyAuthorizedResult covers restricted Superadmin, verification and moderator exclusions. Financial and dispute reporting delegates only the matching domain roles to resolution_report.

## Q. Public specification and finance

notice_spec joins the listed funded marketplace key to bounty.spec_id, proposal and exact funding specification. publicSpecificationAndReviewNotice checks successful title and problem disclosure followed by 404 after hiding. governanceNoticeDoesNotInitiateFunding checks transfer suppression. Full edition selection is a SQL join review. B12 regression retains independent authorization, immutable journals, quarantine and contradictory settlement restrictions. No notification operation authorizes payments or adjusts obligations.

## R. API and transactions

Under /api/v1, GET /me/notifications returns Inbox, POST returns Receipt, POST /me/notifications/preferences accepts and returns Channels, GET /me/notifications/{id}/destination returns a local path, POST /admin/reviews accepts Inspection and returns Receipt, and GET /bounties/{id}/specification returns the bound specification. Invalid, unavailable and stale cases use the shared error boundary. PostgresCommands.execute wraps authority, receipt reservation, effect, audit and outbox. Replay reauthorizes and checks fingerprint. Database effects do not call external services. In-flight reads retain ordinary transaction visibility.

## S. Test adequacy

The seven original B15 additions and extended settlement scenario covered major journeys. They lacked actual in-flight insert contention, publication after activation by an earlier transaction, explicit unavailable report coverage and a concurrent archive/bulk assertion. Audit changes add two native test methods and expand existing SQL and Java assertions. SQL scripts are separate from automated test counts.

## T. Integrated journeys

| Journey | Executed evidence |
| --- | --- |
| J1 Learning and achievements | notificationBulkReplayAndPrivacy, concurrentPractice and reputationPublication. Practice notice observed directly, achievement mapping inspected |
| J2 Governance | governanceNoticeDoesNotInitiateFunding |
| J3 Competition | queueNotificationDoesNotAcceptOffer |
| J4 Technical review | publicSpecificationAndReviewNotice |
| J5 Settlement | independentSettlementAndClosure and contradictoryMovementUnderQuarantine |
| J6 Recruitment | noticeIntroductionConsentBinding |
| J7 Preferences and lifecycle | notifications.sql and both inbox races |
| J8 Staff | inspectionIsScopedAndNonMutating and permissionScopingAndRace |
| J9 Specification | publicSpecificationAndReviewNotice and transfer test |
| J10 Recovery | verify-native.ps1 compares durable business, notification, preferences and receipt snapshots across server restart |


## U. Independent verification accounting

| Verification | Passed |
| --- | ---: |
| Unit and component | 53 |
| Architecture | 13 |
| Native PostgreSQL | 197 |
| Backend | 263 |
| Frontend Node | 603 |
| Combined unique | 866 |
| Original F14 groups within Node | 10 |
| Production Chrome suites | 10 |

All 254 historical backend cases, seven implementation additions and two audit additions are included. Three historical rehearsals ran six archived cases each, including the initial run that subsequently hit the migration fixture timeout. Full backend runs executed 262 and then 263 cases. This gives 543 backend executions, 280 repeats beyond 263 unique cases. With Node, 1146 test executions. Final automated failures, errors and skips were zero. SQL scripts, browser runs and register entries are counted separately.

The final server restart matched both snapshots. Production generated 22/22 static pages. Strict tsc --noEmit and ESLint with zero warnings allowed passed. The historical F14 A-J groups remain in frontend/tests/integration.mjs. Chrome production suites were notifications, integration, hunter, funder, maintainer, admin, profile, learning, company and visual. Each returned zero using the corresponding frontend/tests/*-browser.mjs. Historical notification focus restoration observation — Not reproduced in the executed audit sample. No claim of permanent resolution.

The separate 16 development suites in docs/F16_ENGINEERING_SECURITY_AUDIT_REPORT.md were not run. This leaves the development versions of those ten plus browser, landing, market, workflows, identity and journey unqualified here. Given available RAM below the preferred range and development server overhead, browser execution used the production build. These tests do not exercise B16 adapters.


## V. Independent registers

Checked means a script, SQL fixture or repository check. Passed refers to the named automated case. Static rows record inspection only. The register records representative evidence, including shared tests. Refer to E-T for results and Y for full paths.

### Original 100

| ID | Obligation | Location | Method and evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- |
| R01 | Correct starting branch verified. | Git / contracts | Git checkpoint | Checked | Local history |
| R02 | Exact starting HEAD verified. | Git / contracts | Git checkpoint | Checked | Local history |
| R03 | Exact starting source tree verified. | Git / contracts | Git checkpoint | Checked | Local history |
| R04 | All 33 milestone ancestors preserved. | Git / contracts | Git checkpoint | Checked | Local history |
| R05 | F15 recovery checkpoint preserved. | Git / contracts | Git checkpoint | Checked | Local history |
| R06 | Historical migrations unchanged. | Git / contracts | Git checkpoint | Checked | Local history |
| R07 | Finalized frontend implementation unchanged. | Git / contracts | Git checkpoint | Checked | Local history |
| R08 | Canonical event inventory preserved. | Git / contracts | Static code review | Static | Inspection only |
| R09 | Canonical authorization policy inventory preserved. | Git / contracts | Static code review | Static | Inspection only |
| R10 | No unauthorized dependency or scope expansion. | Git / contracts | Git checkpoint | Checked | Local history |
| DB01 | Both remaining canonical tables implemented. | V0025 DDL | Migration harness | Checked | Local sample |
| DB02 | Notification ownership constraints verified. | V0025 DDL | notifications.sql | Checked | Local sample |
| DB03 | Semantic uniqueness verified. | V0025 DDL | notifications.sql | Checked | Local sample |
| DB04 | Preference validation and ownership verified. | V0025 DDL | notifications.sql | Checked | Local sample |
| DB05 | Fresh migration verified. | V0025 DDL | Migration harness | Checked | Local sample |
| DB06 | Populated V0024 upgrade verified. | V0025 DDL | Migration harness | Checked | Local sample |
| DB07 | All 51 historical business tables compared. | V0025 DDL | Migration harness | Checked | Local sample |
| DB08 | Audit, outbox and consumer receipt preservation verified. | V0025 DDL | Migration harness | Checked | Local sample |
| DB09 | Runtime database privileges verified. | V0025 DDL | Migration harness | Checked | Local sample |
| DB10 | Controlled restart durability verified. | V0025 DDL | Restart comparison | Passed | Local sample |
| EV01 | Independent notification consumer verified. | notice_project | notifications.sql | Checked | Local sample |
| EV02 | Existing audit consumer unaffected. | notice_project | Backend regression | Passed | Shared regression |
| EV03 | Existing reputation consumer unaffected. | notice_project | Backend regression | Passed | Shared regression |
| EV04 | Historical activation exclusions verified. | notice_project | Migration harness | Checked | Local sample |
| EV05 | Concurrent activation boundary verified. | notice_project | notification-activation.sql | Passed | Local sample |
| EV06 | Duplicate event processing produces no duplicate effect. | notice_project | notifications.sql | Checked | Local sample |
| EV07 | Projection and receipt commit atomically. | notice_project | notifications.sql | Checked | Local sample |
| EV08 | Transient failure does not create successful receipt. | notice_project | notifications.sql | Checked | Local sample |
| EV09 | Representative unrelated-event progress verified. | notice_project | notifications.sql | Checked | Local sample |
| EV10 | Recursive notification generation prevented. | notice_project | Static code review | Static | Inspection only |
| NT01 | Stable notification identity verified. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| NT02 | Authoritative transition evidence verified. | notice_candidates / notice_page | notificationBulkReplayAndPrivacy | Passed | Local sample |
| NT03 | Authoritative recipient attribution verified. | notice_candidates / notice_page | noticeIntroductionConsentBinding | Passed | Local sample |
| NT04 | Bounded legitimate fan-out verified. | notice_candidates / notice_page | independentSettlementAndClosure | Passed | Local sample |
| NT05 | Unsupported transition exclusion verified. | notice_candidates / notice_page | Static code review | Static | Inspection only |
| NT06 | Current inbox retrieval verified. | notice_candidates / notice_page | notificationBulkReplayAndPrivacy | Passed | Local sample |
| NT07 | Stable bounded pagination verified. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| NT08 | Authorized unread count verified. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| NT09 | Retrieval causes no implicit read mutation. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| NT10 | Meaningful notification change-event behavior verified. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| PR01 | Cross-account notification isolation verified. | notice_visible | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PR02 | Hidden notification counts excluded. | notice_visible | notifications.sql | Checked | Local sample |
| PR03 | Hidden notification validators excluded. | notice_visible | notifications.sql | Checked | Local sample |
| PR04 | Repository restriction suppresses dependent disclosure. | notice_visible | publicSpecificationAndReviewNotice | Passed | Local sample |
| PR05 | Organization restriction suppresses dependent disclosure. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| PR06 | Membership revocation suppresses dependent disclosure. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| PR07 | Profile unpublication suppresses dependent disclosure. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| PR08 | Recruitment withdrawal suppresses dependent disclosure. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| PR09 | Re-consent does not restore obsolete notifications. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| PR10 | Protected replay reauthorizes current disclosure. | notice_visible | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PF01 | Deterministic default preferences verified. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| PF02 | Default retrieval does not create records. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| PF03 | Independent preference ownership verified. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| PF04 | Conditional preference revision verified. | notice_defaults / notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PF05 | Invalid category rejection verified. | notice_defaults / notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PF06 | Duplicate category rejection verified. | notice_defaults / notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PF07 | Time and timezone validation verified. | notice_defaults / notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| PF08 | Muted creation exclusion verified. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| PF09 | Authorized retained notification restoration after unmuting verified. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| PF10 | External delivery remains inactive. | notice_defaults / notice_write | Static code review | Static | Inspection only |
| LC01 | Read action verified. | notice_write | notifications.sql | Checked | Local sample |
| LC02 | Unread action verified. | notice_write | notifications.sql | Checked | Local sample |
| LC03 | Archive preserves read state. | notice_write | notifications.sql | Checked | Local sample |
| LC04 | Restore preserves read state. | notice_write | notifications.sql | Checked | Local sample |
| LC05 | Equivalent mutation is a semantic no-op. | notice_write | notifications.sql | Checked | Local sample |
| LC06 | Unauthorized mutation refused. | notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| LC07 | Bulk confirmation required. | notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| LC08 | Stale snapshot rejected. | notice_write | notifications.sql | Checked | Local sample |
| LC09 | New notification outside accepted snapshot remains unaffected. | notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| LC10 | Representative concurrent mutation behavior verified. | notice_write | individualAndBulkShareSnapshotBoundary | Passed | Local sample |
| AD01 | Destination requires current recipient authorization. | PostgresNotifications.read | notificationBulkReplayAndPrivacy | Passed | Local sample |
| AD02 | Destination requires current target authorization. | PostgresNotifications.read | notificationBulkReplayAndPrivacy | Passed | Local sample |
| AD03 | Arbitrary external destination excluded. | notice_report / Operators | Static code review | Static | Inspection only |
| AD04 | Independent operator authentication verified. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| AD05 | Inspection permission enforced. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| AD06 | Inspection purpose and confirmation enforced. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| AD07 | Inspection does not modify inspected resource. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| AD08 | Inspection audit attribution verified. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| AD09 | General report permission cannot bypass domain restrictions. | notice_report / Operators | unsupportedReportIsNotAnEmptyAuthorizedResult | Passed | Local sample |
| AD10 | Notification health excludes private participant inbox content. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| BF01 | Exact immutable bounty specification returned. | notice_spec / market_catalog | publicSpecificationAndReviewNotice | Passed | Local sample |
| BF02 | Restricted specification disclosure refused. | notice_spec / market_catalog | publicSpecificationAndReviewNotice | Passed | Local sample |
| BF03 | Repository transfer restrictions preserved. | notice_spec / market_catalog | governanceNoticeDoesNotInitiateFunding | Passed | Local sample |
| BF04 | Marketplace visibility restrictions preserved. | notice_spec / market_catalog | Static code review | Static | Inspection only |
| BF05 | Financial quarantine restrictions preserved. | notice_spec / market_catalog | Static code review | Static | Inspection only |
| BF06 | Notification mutations have no financial effect. | notice_spec / market_catalog | independentSettlementAndClosure | Passed | Local sample |
| BF07 | Simulated financial outcomes correctly identified. | notice_spec / market_catalog | independentSettlementAndClosure | Passed | Local sample |
| BF08 | Independent financial authorization preserved. | notice_spec / market_catalog | Backend regression | Passed | Shared regression |
| BF09 | Historical journal integrity preserved. | notice_spec / market_catalog | Backend regression | Passed | Shared regression |
| BF10 | No real payment, refund or quarantine-release capability introduced. | notice_spec / market_catalog | Static code review | Static | Inspection only |
| RG01 | Historical backend regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG02 | Historical frontend regression preserved. | regression suites | Frontend regression | Passed | Shared regression |
| RG03 | All ten original F14 scenarios preserved. | regression suites | Frontend regression | Passed | Shared regression |
| RG04 | B03 administrative isolation regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG05 | B05 synchronization regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG06 | B12 financial integrity regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG07 | B13 evidence and publication regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG08 | B14 recruitment consent binding regression preserved. | regression suites | Backend regression | Passed | Shared regression |
| RG09 | Historical notification focus-restoration observation reported. | regression suites | notifications-browser.mjs | Sample passed | Local sample |
| RG10 | B16 and B17 limitations accurately documented. | regression suites | Handoff review | Checked | Release work open |

### Additional 30

| ID | Obligation | Location | Method and evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- |
| D1801 | Individual notification aggregate identity remains stable. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1802 | Recipient inbox aggregate identity is stable and explicitly distinguished. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1803 | Canonical notification.changed.v1 event identity remains unchanged. | contracts/events.schema.json | Static code review | Static | Inspection only |
| D1804 | Durable inbox synchronization revision is implemented. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1805 | Inbox synchronization revision is independent from preference revision. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1806 | Revision initialization preserves canonical defaults. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1807 | Default preference retrieval creates no persistence. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1808 | Concurrent recipient-state initialization converges safely. | notice_write / notice_emit | concurrentInboxAndPreferenceInitialization | Passed | Local sample |
| D1809 | Meaningful bulk mutation advances the recipient revision exactly once. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1810 | Individual changed notification revisions advance correctly. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1811 | Already-read notifications remain unchanged. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1812 | Archive state remains unchanged during readAll. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1813 | Meaningful bulk mutation emits exactly one notification synchronization event. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1814 | Bulk event contains no unbounded notification identifier list. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1815 | Ordinary individual mutations preserve individual notification events. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1816 | Semantic no-op emits no notification synchronization event. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1817 | Failed bulk mutation advances no revisions. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1818 | Rolled-back bulk mutation leaves no successful event or audit effect. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1819 | Protected idempotent replay produces no duplicate mutation or event. | notice_write / notice_emit | notificationBulkReplayAndPrivacy | Passed | Local sample |
| D1820 | Internal inbox revision is excluded from publicly observable validators. | notice_page / validator | Static code review | Static | Inspection only |
| D1821 | Hidden records remain excluded from observable inbox metadata. | notice_page / validator | notifications.sql | Checked | Local sample |
| D1822 | Stale authorized snapshot is rejected. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1823 | Newly arriving notifications outside the accepted snapshot remain unaffected. | notice_write / notice_emit | notificationBulkReplayAndPrivacy | Passed | Local sample |
| D1824 | Bulk operation is not restricted to the current pagination page. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1825 | Representative multi-page bulk mutation completes atomically. | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D1826 | Concurrent meaningful bulk commands cannot lose revision increments. | notice_write / notice_emit | notificationBulkReplayAndPrivacy | Passed | Local sample |
| D1827 | Concurrent preference mutation preserves independent preference state. | notice_write / notice_emit | concurrentInboxAndPreferenceInitialization | Passed | Local sample |
| D1828 | Controlled restart preserves recipient synchronization revision. | Get-NotificationState | Restart comparison | Passed | Local sample |
| D1829 | Notification synchronization cannot create recursive notification fan-out. | notice_write / notice_emit | Static code review | Static | Inspection only |
| D1830 | Canonical table, API, event and policy inventories remain within approved boundaries. | contracts/events.schema.json | Static code review | Static | Inspection only |

### Supplemental safeguards

| ID | Obligation | Location | Method and evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- |
| SG01 | Complete all six canonical operations without introducing additional endpoints. | Controllers | Route comparison and J1-J9 | Checked | Local sample |
| SG02 | Public specification disclosure must not bypass B09 marketplace restrictions. | notice_spec / market_catalog | publicSpecificationAndReviewNotice | Passed | Local sample |
| SG03 | Preserve the exact immutable bounty specification edition. | notice_spec / market_catalog | publicSpecificationAndReviewNotice | Passed | Local sample |
| SG04 | Notification source and target references must remain immutable and verifiable. | notice_candidates / notice_page | notifications.sql | Checked | Local sample |
| SG05 | Independent consumer effects must not interfere with existing audit or reputation processing. | notice_project | Backend regression | Passed | Shared regression |
| SG06 | Transient processing failure must not produce a successful terminal receipt. | notice_project | notifications.sql | Checked | Local sample |
| SG07 | Persistent processing failure must remain observable and must not cause indefinite unrelated-event starvation. | notice_project | notifications.sql | Checked | Local sample |
| SG08 | Establish a durable activation boundary that accounts for concurrent upstream transactions. | notice_project | notification-activation.sql | Passed | Local sample |
| SG09 | Do not reconstruct unsupported historical transitions or recipients. | notice_candidates / notice_page | Static code review | Static | Inspection only |
| SG10 | Current authorization must govern every notification representation and associated count. | notice_visible | notifications.sql | Checked | Local sample |
| SG11 | Obsolete recruitment consent bindings must remain excluded after re-consent. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| SG12 | Hidden records must not influence publicly observable validators or pagination metadata. | notice_visible | notifications.sql | Checked | Local sample |
| SG13 | Protected command replay must reauthorize current disclosure. | notice_visible | notificationBulkReplayAndPrivacy | Passed | Local sample |
| SG14 | Preference mutation must remain independent from B02 settings. | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| SG15 | Inactive external preferences must never imply actual delivery. | notice_defaults / notice_write | Static code review | Static | Inspection only |
| SG16 | Read and archive states must remain independent. | notice_write | notifications.sql | Checked | Local sample |
| SG17 | Bulk read operations must preserve notifications outside the accepted snapshot. | notice_write | notificationBulkReplayAndPrivacy | Passed | Local sample |
| SG18 | Notification navigation must not establish business-action authority. | PostgresNotifications.read | notificationBulkReplayAndPrivacy | Passed | Local sample |
| SG19 | Notification events must never create recursive fan-out. | notice_project | Static code review | Static | Inspection only |
| SG20 | Administrative inspection must not modify inspected business state. | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| SG21 | General administrative roles must not bypass specific domain restrictions. | notice_report / Operators | unsupportedReportIsNotAnEmptyAuthorizedResult | Passed | Local sample |
| SG22 | Notification acknowledgement must have no financial effect. | notice_spec / market_catalog | independentSettlementAndClosure | Passed | Local sample |
| SG23 | Historical retention must not establish historical disclosure rights. | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| SG24 | Operational limitations must be reported without overstating guarantees. | regression suites | Handoff review | Checked | Release work open |
| SG25 | Production security, privacy, retention and distributed qualification remain separate release obligations. | regression suites | Handoff review | Checked | Release work open |

### Architecture decisions

| ID | Obligation | Location | Method and evidence | Result | Limit |
| --- | --- | --- | --- | --- | --- |
| D1 | Remaining milestone ownership | notice_spec / market_catalog | publicSpecificationAndReviewNotice | Passed | Local sample |
| D2 | Notification persistence and provenance | V0025 DDL | notifications.sql | Checked | Local sample |
| D3 | Independent notification consumer | notice_project | notifications.sql | Checked | Local sample |
| D4 | Controlled activation boundary | notice_project | notification-activation.sql | Passed | Local sample |
| D5 | Allowlisted notification transitions | notice_candidates / notice_page | notificationBulkReplayAndPrivacy | Passed | Local sample |
| D6 | Recipient attribution and fan-out | notice_candidates / notice_page | noticeIntroductionConsentBinding | Passed | Local sample |
| D7 | Current disclosure and revocation | notice_visible | notifications.sql | Checked | Local sample |
| D8 | Recruitment notification authority | notice_visible | noticeIntroductionConsentBinding | Passed | Local sample |
| D9 | Authoritative preferences | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| D10 | Muting and inactive delivery preferences | notice_defaults / notice_write | notifications.sql | Checked | Local sample |
| D11 | Notification lifecycle and snapshot semantics | notice_write | individualAndBulkShareSnapshotBoundary | Passed | Local sample |
| D12 | Minimum-necessary content and navigation | PostgresNotifications.read | notificationBulkReplayAndPrivacy | Passed | Local sample |
| D13 | Canonical notification change event | notice_write / notice_emit | notifications.sql | Checked | Local sample |
| D14 | Administrative inspection | notice_report / Operators | inspectionIsScopedAndNonMutating | Passed | Local sample |
| D15 | Administrative report coverage | notice_report / Operators | unsupportedReportIsNotAnEmptyAuthorizedResult | Passed | Local sample |
| D16 | Financial oversight | notice_spec / market_catalog | Backend regression | Passed | Shared regression |
| D17 | Retention and operational boundaries | regression suites | Handoff review | Checked | Release work open |
| D18 | Recipient-scoped bulk synchronization | notice_write / notice_emit | notifications.sql | Checked | Local sample |


## W. Findings and corrections

| Finding | Evidence and cause | Correction and verification | Remaining risk |
| --- | --- | --- | --- |
| A1 P1 | An empty candidate join produced a terminal receipt even when authority was unavailable | V0025 notice_pending distinguishes exact supported revisions. notifications.sql retires the active edition, verifies unresolved status and no receipt, then rolls back | Permanent invisibility may keep a job pending |
| A2 P1 | The technical review projection lacked the issue quarantine predicate | Added the disputed_issue check on the claim's bounty. SQL inspection, review and financial regression | Direct combined quarantine timing permutations were not exhaustively tested |
| A3 P2 | B12 fallback returned an empty success for unsupported report areas | Explicit role/area delegation or refusal. unsupportedReportIsNotAnEmptyAuthorizedResult | Some areas remain unavailable |
| A4 P2 | Earlier activation test held a lock without a pending insert | Real insertion, late writer and rollback rehearsal. First attempt timed out on account FK creation because the fixture waited while holding account DML. Commit the account before starting the publisher. Both subsequent historical comparisons matched | Production migration lock scheduling needs rehearsal |
| A5 P2 | Earlier multi-page test separated mixed states and did not race archive with bulk | Added mixed state SQL, upstream acknowledgment, event-count and rollback assertions, audit receipt join, actual HTTP race and repository transfer checks | Local samples, no large-scale throughput conclusion |

No unresolved critical or major finding. No guarantee of instantaneous revocation across in-flight transactions or immunity to timing inference.

## X. Handoff

B16 must implement typed adapters for inbox, counts, read/archive, preferences, explicit confirmed bulk and stale snapshot refresh, authorized navigation, current consent and role cache invalidation, operator inspection/reports and immutable specification reads. Keep polling bounded, manual refresh available and inactive delivery explicit. The unchanged browser product remains simulated.

B17 retains production identity, distributed revocation, privacy, retention/deletion, bulk scale, distributed consumer recovery and durable retries, monitoring, hosted CI, deployment security, browser and device qualification, external delivery governance, provider reconciliation, financial corrections, quarantine release, appeals and evidence correction. Neither milestone is implemented here.

## Y. Resources and inventory

The initial sample showed 1043 MiB available RAM, 14.69 GiB available storage, one Java process, no Node worker, seven postgres processes and WSLService. No active Docker engine or WSL VM was observed. The installed service used 5432. Ports 3000 and 8080 had no observed listeners. Temporary native and production servers used separate loopback ports. Rechecks included 1801 MiB before the first complete backend pass and 1548 MiB before the final one. Sequential execution, bounded heaps, one frontend build worker and offline Maven kept storage above the 5 GiB reserve. Audit clusters were stopped and retained.

The 29-file baseline gained the late publisher test and this audit record. Existing implementation files contain the other corrections. Exact repository-relative inventory follows.



```text
CHANGELOG.md
DEVELOPMENT_STATUS.md
architecture/database/draft.sql
backend/database/verify.sql
backend/src/main/java/com/mergebase/admin/api/OperatorController.java
backend/src/main/java/com/mergebase/admin/application/StaffAccess.java
backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java
backend/src/main/java/com/mergebase/audit/application/Dispatch.java
backend/src/main/java/com/mergebase/audit/infrastructure/PostgresDispatch.java
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/main/java/com/mergebase/notifications/api/NotificationsController.java
backend/src/main/java/com/mergebase/notifications/application/Notifications.java
backend/src/main/java/com/mergebase/notifications/infrastructure/NotificationSchedule.java
backend/src/main/java/com/mergebase/notifications/infrastructure/PostgresNotifications.java
backend/src/main/resources/db/migration/V0025__notifications.sql
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/java/com/mergebase/verification/OperatorIT.java
backend/src/test/resources/notification-activation.sql
backend/src/test/resources/notification-late.sql
backend/src/test/resources/notifications.sql
contracts/events.schema.json
docs/ARCHITECTURE_DECISIONS.md
docs/B15_FINAL_AUDIT.md
docs/B15_IMPLEMENTATION_REPORT.md
docs/B15_NOTIFICATION_ARCHITECTURE.md
docs/NOTIFICATION_ENGINE_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Z. Local disposition

The reviewed inventory is authorized for a single local commit above the approved checkpoint. Its hash and post-commit Git checks are reported separately to avoid a self-reference. No push, merge, branch switch or later milestone work.

## Post-audit CI correction

Both Backend verification / verify runs (push and pull_request) for 5293a20afe5e10264b68a1e87d610765b04de83e stopped at architecture/check-drafts.mjs line 26 on hosted Node 24.24.0. Compilation, packaging and PostgreSQL checks did not run. The original independent results above are local.

The strict assertion expected { p: 53, f: 81, u: 61, c: 79, n: 371 } and observed { p: 53, f: 81, u: 61, c: 80, n: 372 }. The only draft change since the parent was D18 notification_preference.inbox_revision. Adding that column alone to the parent draft in PGlite reproduced exactly NOT NULL and CHECK (inbox_revision >= 0). V0025 agrees with the draft.

Changed only architecture/check-drafts.mjs (fixed expected counts), .github/workflows/backend.yml (fresh migration expectation 24 to 25, retaining the zero-change rerun) and this record. No schema, dependency or runtime change.

Local Node 24.14.1 reproduced exit 1 before correction. The workflow commands passed after correction using Windows equivalents for executable shims and NODE_PATH.

```sh
npm install --prefix coverage/tools --no-save --ignore-scripts typescript@5.9.3 @redocly/cli@2.97.0 mermaid@13.0.0 @electric-sql/pglite@0.6.3
NODE_PATH="$PWD/coverage/tools/node_modules" node architecture/verify.mjs
node architecture/check-drafts.mjs coverage/tools
coverage/tools/node_modules/.bin/redocly lint --extends minimal contracts/openapi/mergebase.json backend/openapi/operations.json
```

All four exited 0. Verified 53 tables, 73 operations, 30 events, 32 policies, four partial unique indexes, 11 rejected writes, 24 diagrams and both API documents. The 866-test regression was not repeated for this assertion-only correction. Both hosted triggers still need fresh green runs through architecture, compilation, packaging and PostgreSQL 17 migration and runtime verification.
