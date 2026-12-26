# B15 implementation report

This is the original implementation checkpoint. See the [independent audit](B15_FINAL_AUDIT.md) for subsequent corrections, tests and final inventory.

## A. Executive disposition

Local engineering work only. Independent audit, acceptance, commit and production release remain separate. See U and Z for the result.

## B. Recovery and starting qualification

On feature/b15-notifications-oversight, HEAD ce8f911c953a0096ae7446018cac181639e60bc7 and tree 603d03096775ba689e83447180cc32d40ba4c5fa matched. All 33 historical ancestors and backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d were present. No pending Git operation or staged changes. The only recovered changes were architecture/database/draft.sql, Dispatch.java, PostgresDispatch.java, contracts/events.schema.json and the untracked V0025. Reviewed the SQL directly, retained the scope discriminator, dispatch compatibility and inbox revision, then completed the migration, application, routes, verification harness and documentation. See Y for resolved paths.

## C. Architecture reconciliation

[B15 architecture](B15_NOTIFICATION_ARCHITECTURE.md) records D1 through D18 and the recipient matrix. SG01-04 cover the canonical routes, specification and provenance. SG05-09 cover independent processing and activation. SG10-13 cover disclosure, consent, validators and replay. SG14-19 cover preferences, lifecycle, authority and recursion. SG20-23 constrain staff access, financial effects and retention. SG24-25 govern limitations and handoff.

## D. Business scope

In-app notifications use participant identity. Staff inspection uses independent operator identity. Financial information remains simulated. No external send, money movement, moderation command or client cutover.

## E. Persistence

V0025 adds notification and notification_preference, completing 53 canonical tables across 25 migrations. Ownership references account. Source event, recipient and category form the deduplication key. Only authorized functions expose inbox data. No historical migration change.

## F. API

NotificationsController handles notices, mark, preferences, destination and spec. OperatorController handles inspect. These complete mapping of 73 operations. Mapping includes conditional and refused paths and says nothing about live provider readiness. Inventory is 95 OpenAPI schemas, 32 policies and 30 canonical event types. No additional policy or canonical event type.

## G. Independent consumer

NotificationSchedule opts in to a 60-second delay. PostgresNotifications.project scans up to 16 items per call with a rotating cursor. Each notice_project call commits effects and receipt together. Failed projections retry on subsequent sweeps. No durable retry schedule. Audit and notification events cannot trigger recursive fan-out.

## H. Activation

The V0025 exclusive outbox lock serializes the historical receipt insert with publishers. No time cutoff or historical reconstruction. The contention fixture uses a second PostgreSQL connection holding a publisher lock and waits for an actual ungranted migration lock.

## I. Eligibility

See notice_candidates and the D5-D6 matrix. Exact transition evidence determines the recipient. Unsupported or no longer provable transitions with no candidate are terminal exclusions. This can suppress a notice permanently. A database exception instead leaves the source pending.

## J. Disclosure

notice_visible filters by principal, role and current evidence before counts, paging or digest. Replay rechecks authorization. A read already in flight can complete across revocation. No guarantee of recall.

## K. Recruitment

recruitment_current binds notices to the original consent and eligible sender. The response does not expose private recruitment stages. Withdrawal and fresh consent cannot revive the old introduction.

## L. Preferences

Virtual defaults and independent optimistic writes preserve B02 settings. Muting affects optional categories only. Retained authorized rows may reappear on unmute. No external transport.

## M. D18 reconciliation and inbox lifecycle

notification_preference.inbox_revision starts at zero independently from preference version one. Reads create no row. A meaningful readAll upserts one recipient row and advances inbox_revision once. Recipient locks serialize creation, preferences and mutations. The statement compares the digest of all authorized unarchived IDs and revisions before updating unread rows. Pagination does not bound the change. Stale snapshots fail. Archive and read are independent. Public validators exclude internal revisions and hidden records.

notification.changed.v1 uses aggregateScope notification with the individual ID and version, or recipientInbox with the account ID and private revision. The SQL fixture projected 103 notices, archived one, rolled back an attempted bulk mutation, then changed 102 rows with exactly one synchronization event and one revision increment. An equivalent retry emitted zero additional events. No ID array. Work and lock time scale with inbox size. See D1801-D1830 for concurrency, restart and evidence limits.

## N. Content and navigation

Generic role-specific summaries and local workspace destinations use current authorization. Navigation grants no workflow permission.

## O. Staff inspection

OperatorIT.inspectionIsScopedAndNonMutating exercises the staff boundary. StaffAccess and Operators scope purpose-confirmed requests. Inspections create attribution without changing inspected resources.

## P. Reporting and finance

notice_report provides bounded inspection projections and aggregate processing backlog. Existing domain reports retain their own restrictions. Health provides a backlog snapshot. Delivery remains unguaranteed. Financial changes remain under B12.

## Q. Public specification

notice_spec requires a listed B09 funded opportunity and exact matching bounty, proposal and funding specification. No current access means no fallback draft.

## R. Transactions

B01 protects writes using scoped keys and semantic fingerprints. See IdentityIT for same-key replay and first-write contention. SQL rollback checks use a forced subtransaction failure. These are local representative interleavings.

## S. Historical preservation

scripts/verify-native.ps1 checks fresh install, no-op migration, incremental upgrade and 51 ordered historical digests, excluding only new consumer receipts. Empty historical tables also count as compared. This is a synthetic dataset, not a production restore.

## T. Integrated journeys

IdentityIT links learning completion, recruitment, governance, funded activation, queue offers, review, specifications and simulated settlement to inbox observations. OperatorIT covers staff isolation. F14 remains a frontend simulation.

## U. Verification accounting

| Suite | Unique passing cases |
| --- | ---: |
| Unit and component | 53 |
| Architecture | 13 |
| Native PostgreSQL | 195 |
| Backend | 261 |
| Frontend Node | 603 |
| Combined | 864 |

Baseline 254 backend and 603 frontend plus seven new backend cases. F14 A-J are ten scenario groups within the existing Node suite. Browser executions, SQL assertions, historical comparisons and requirements are separate from the 864.

The bounded production build passed TypeScript and generated 22 pages. ESLint passed with zero permitted warnings. Production Chrome 159.0.8154.113 ran frontend/tests/integration-browser.mjs and frontend/tests/notifications-browser.mjs separately against loopback, four scans each, no reported errors. Escape focus intermittency did not reproduce in this run. This does not establish cross-browser or accessibility qualification. No development browser sweep, real provider, external delivery, hosted CI or B16 client integration was exercised.

Historical mode ran six original B14 IdentityIT cases from an archive of the starting revision against V0024. concurrentPractice, consentBindingAndCurrentInbox, reputationPublication, exceptionalReleaseRetainsSeat, independentSettlementAndClosure and contradictoryMovementUnderQuarantine passed. All 51 ordered table comparisons matched after V0025, 41 with data and 10 empty. A publisher held RowExclusiveLock until PostgreSQL reported the pending AccessExclusiveLock. The fresh cluster also checked V0025 and a subsequent zero-migration run. Test clusters were stopped and retained.

Initial diagnostics included local Maven cache selection, compilation, a SQL assertion combining a write and read in one statement, one architecture registration failure, and five failures plus one error from six inbox fixtures that stopped after 320 backlog items. The fixture now scans through exhaustion and wraps without increasing production batch size. A historical comparison reported a mismatch before table labels were sorted. The deterministic reruns passed. The original cause of that mismatch was not independently isolated.

The full run with the new activation publisher initially found one B01 backlog assertion failure. The synthetic pre-upgrade event now goes through claim_event and finish_event before the lock test. The original dispatch assertion is unchanged. The populated historical rehearsal preceded this fixture-only acknowledgement change. The final standard run verifies the corrected fixture separately.

Backend suite executions recorded during resumption were 3 focused, 66 including the architecture failure, 13 architecture repeats, 260 including six inbox failures, 261 passing, 8 expanded focused, 6 original historical cases, 261 including the backlog failure and 261 final. This totals 1139 executions including 878 beyond unique backend coverage. With 603 Node executions the combined execution count is 1742. SQL script runs and browser suites are separate. Final failures, errors, skips and resource-blocked required suites are zero. The register identifies static and indirect coverage separately. No claim of 130 separate automated tests.

Test evidence uses backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java for notificationBulkReplayAndPrivacy, concurrentInboxAndPreferenceInitialization, noticeIntroductionConsentBinding, governanceNoticeDoesNotInitiateFunding, queueNotificationDoesNotAcceptOffer, publicSpecificationAndReviewNotice and independentSettlementAndClosure. The latter extends existing coverage. The seventh new test is inspectionIsScopedAndNonMutating in backend/src/test/java/com/mergebase/verification/OperatorIT.java. Native tests use scripts/verify-native.ps1 with default, -Focused and -Historical modes. Retained cluster IDs include 6ada6fbf-1601-42ee-a05c-fc165b8d1d88 for the populated comparison and f30f9ab5-9db2-4f61-bac2-83f97a2f892f for final regression.

## V. Verification register

100 original requirements and 30 D18 additions. Checked includes SQL fixture assertions and repository inspection. Static and indirect evidence do not represent independent executable tests. See section Y for exact source paths.

| ID | Requirement | Evidence | Status |
| --- | --- | --- | --- |
| R01 | Correct starting branch verified. | Git checkpoint | Checked |
| R02 | Exact starting HEAD verified. | Git checkpoint | Checked |
| R03 | Exact starting source tree verified. | Git checkpoint | Checked |
| R04 | All 33 milestone ancestors preserved. | Git checkpoint | Checked |
| R05 | F15 recovery checkpoint preserved. | Git checkpoint | Checked |
| R06 | Historical migrations unchanged. | Git checkpoint | Checked |
| R07 | Finalized frontend implementation unchanged. | Git checkpoint | Checked |
| R08 | Canonical event inventory preserved. | Static code review | Static |
| R09 | Canonical authorization policy inventory preserved. | Static code review | Static |
| R10 | No unauthorized dependency or scope expansion. | Git checkpoint | Checked |
| DB01 | Both remaining canonical tables implemented. | Migration harness | Checked |
| DB02 | Notification ownership constraints verified. | notifications.sql | Checked |
| DB03 | Semantic uniqueness verified. | notifications.sql | Checked |
| DB04 | Preference validation and ownership verified. | notifications.sql | Checked |
| DB05 | Fresh migration verified. | Migration harness | Checked |
| DB06 | Populated V0024 upgrade verified. | Migration harness | Checked |
| DB07 | All 51 historical business tables compared. | Migration harness | Checked |
| DB08 | Audit, outbox and consumer receipt preservation verified. | Migration harness | Checked |
| DB09 | Runtime database privileges verified. | Migration harness | Checked |
| DB10 | Controlled restart durability verified. | Restart comparison | Passed |
| EV01 | Independent notification consumer verified. | notifications.sql | Checked |
| EV02 | Existing audit consumer unaffected. | Backend regression | Passed |
| EV03 | Existing reputation consumer unaffected. | Backend regression | Passed |
| EV04 | Historical activation exclusions verified. | Migration harness | Checked |
| EV05 | Concurrent activation boundary verified. | notification-activation.sql | Passed |
| EV06 | Duplicate event processing produces no duplicate effect. | notifications.sql | Checked |
| EV07 | Projection and receipt commit atomically. | notifications.sql | Checked |
| EV08 | Transient failure does not create successful receipt. | notifications.sql | Checked |
| EV09 | Representative unrelated-event progress verified. | notifications.sql | Checked |
| EV10 | Recursive notification generation prevented. | Static code review | Static |
| NT01 | Stable notification identity verified. | notifications.sql | Checked |
| NT02 | Authoritative transition evidence verified. | notificationBulkReplayAndPrivacy | Passed |
| NT03 | Authoritative recipient attribution verified. | noticeIntroductionConsentBinding | Passed |
| NT04 | Bounded legitimate fan-out verified. | independentSettlementAndClosure | Passed |
| NT05 | Unsupported transition exclusion verified. | Static code review | Static |
| NT06 | Current inbox retrieval verified. | notificationBulkReplayAndPrivacy | Passed |
| NT07 | Stable bounded pagination verified. | notifications.sql | Checked |
| NT08 | Authorized unread count verified. | notifications.sql | Checked |
| NT09 | Retrieval causes no implicit read mutation. | notifications.sql | Checked |
| NT10 | Meaningful notification change-event behavior verified. | notifications.sql | Checked |
| PR01 | Cross-account notification isolation verified. | notificationBulkReplayAndPrivacy | Passed |
| PR02 | Hidden notification counts excluded. | notifications.sql | Checked |
| PR03 | Hidden notification validators excluded. | notifications.sql | Checked |
| PR04 | Repository restriction suppresses dependent disclosure. | publicSpecificationAndReviewNotice | Passed |
| PR05 | Organization restriction suppresses dependent disclosure. | noticeIntroductionConsentBinding | Passed |
| PR06 | Membership revocation suppresses dependent disclosure. | noticeIntroductionConsentBinding | Passed |
| PR07 | Profile unpublication suppresses dependent disclosure. | noticeIntroductionConsentBinding | Passed |
| PR08 | Recruitment withdrawal suppresses dependent disclosure. | noticeIntroductionConsentBinding | Passed |
| PR09 | Re-consent does not restore obsolete notifications. | noticeIntroductionConsentBinding | Passed |
| PR10 | Protected replay reauthorizes current disclosure. | notificationBulkReplayAndPrivacy | Passed |
| PF01 | Deterministic default preferences verified. | notifications.sql | Checked |
| PF02 | Default retrieval does not create records. | notifications.sql | Checked |
| PF03 | Independent preference ownership verified. | notifications.sql | Checked |
| PF04 | Conditional preference revision verified. | notificationBulkReplayAndPrivacy | Passed |
| PF05 | Invalid category rejection verified. | notificationBulkReplayAndPrivacy | Passed |
| PF06 | Duplicate category rejection verified. | notificationBulkReplayAndPrivacy | Passed |
| PF07 | Time and timezone validation verified. | notificationBulkReplayAndPrivacy | Passed |
| PF08 | Muted creation exclusion verified. | notifications.sql | Checked |
| PF09 | Authorized retained notification restoration after unmuting verified. | notifications.sql | Checked |
| PF10 | External delivery remains inactive. | Static code review | Static |
| LC01 | Read action verified. | notifications.sql | Checked |
| LC02 | Unread action verified. | notifications.sql | Checked |
| LC03 | Archive preserves read state. | notifications.sql | Checked |
| LC04 | Restore preserves read state. | notifications.sql | Checked |
| LC05 | Equivalent mutation is a semantic no-op. | notifications.sql | Checked |
| LC06 | Unauthorized mutation refused. | notificationBulkReplayAndPrivacy | Passed |
| LC07 | Bulk confirmation required. | notificationBulkReplayAndPrivacy | Passed |
| LC08 | Stale snapshot rejected. | notifications.sql | Checked |
| LC09 | New notification outside accepted snapshot remains unaffected. | notificationBulkReplayAndPrivacy | Passed |
| LC10 | Representative concurrent mutation behavior verified. | notificationBulkReplayAndPrivacy | Passed |
| AD01 | Destination requires current recipient authorization. | notificationBulkReplayAndPrivacy | Passed |
| AD02 | Destination requires current target authorization. | notificationBulkReplayAndPrivacy | Passed |
| AD03 | Arbitrary external destination excluded. | Static code review | Static |
| AD04 | Independent operator authentication verified. | inspectionIsScopedAndNonMutating | Passed |
| AD05 | Inspection permission enforced. | inspectionIsScopedAndNonMutating | Passed |
| AD06 | Inspection purpose and confirmation enforced. | inspectionIsScopedAndNonMutating | Passed |
| AD07 | Inspection does not modify inspected resource. | inspectionIsScopedAndNonMutating | Passed |
| AD08 | Inspection audit attribution verified. | inspectionIsScopedAndNonMutating | Passed |
| AD09 | General report permission cannot bypass domain restrictions. | inspectionIsScopedAndNonMutating | Passed |
| AD10 | Notification health excludes private participant inbox content. | inspectionIsScopedAndNonMutating | Passed |
| BF01 | Exact immutable bounty specification returned. | publicSpecificationAndReviewNotice | Passed |
| BF02 | Restricted specification disclosure refused. | publicSpecificationAndReviewNotice | Passed |
| BF03 | Repository transfer restrictions preserved. | Historical suite / static review | Indirect |
| BF04 | Marketplace visibility restrictions preserved. | Static code review | Static |
| BF05 | Financial quarantine restrictions preserved. | Static code review | Static |
| BF06 | Notification mutations have no financial effect. | independentSettlementAndClosure | Passed |
| BF07 | Simulated financial outcomes correctly identified. | independentSettlementAndClosure | Passed |
| BF08 | Independent financial authorization preserved. | Backend regression | Passed |
| BF09 | Historical journal integrity preserved. | Backend regression | Passed |
| BF10 | No real payment, refund or quarantine-release capability introduced. | Static code review | Static |
| RG01 | Historical backend regression preserved. | Backend regression | Passed |
| RG02 | Historical frontend regression preserved. | Frontend regression | Passed |
| RG03 | All ten original F14 scenarios preserved. | Frontend regression | Passed |
| RG04 | B03 administrative isolation regression preserved. | Backend regression | Passed |
| RG05 | B05 synchronization regression preserved. | Backend regression | Passed |
| RG06 | B12 financial integrity regression preserved. | Backend regression | Passed |
| RG07 | B13 evidence and publication regression preserved. | Backend regression | Passed |
| RG08 | B14 recruitment consent binding regression preserved. | Backend regression | Passed |
| RG09 | Historical notification focus-restoration observation reported. | notifications-browser.mjs | Passed |
| RG10 | B16 and B17 limitations accurately documented. | Handoff review | Checked |
| D1801 | Individual notification aggregate identity remains stable. | notifications.sql | Checked |
| D1802 | Recipient inbox aggregate identity is stable and explicitly distinguished. | notifications.sql | Checked |
| D1803 | Canonical notification.changed.v1 event identity remains unchanged. | Static code review | Static |
| D1804 | Durable inbox synchronization revision is implemented. | notifications.sql | Checked |
| D1805 | Inbox synchronization revision is independent from preference revision. | notifications.sql | Checked |
| D1806 | Revision initialization preserves canonical defaults. | notifications.sql | Checked |
| D1807 | Default preference retrieval creates no persistence. | notifications.sql | Checked |
| D1808 | Concurrent recipient-state initialization converges safely. | concurrentInboxAndPreferenceInitialization | Passed |
| D1809 | Meaningful bulk mutation advances the recipient revision exactly once. | notifications.sql | Checked |
| D1810 | Individual changed notification revisions advance correctly. | notifications.sql | Checked |
| D1811 | Already-read notifications remain unchanged. | notifications.sql | Checked |
| D1812 | Archive state remains unchanged during readAll. | notifications.sql | Checked |
| D1813 | Meaningful bulk mutation emits exactly one notification synchronization event. | notifications.sql | Checked |
| D1814 | Bulk event contains no unbounded notification identifier list. | notifications.sql | Checked |
| D1815 | Ordinary individual mutations preserve individual notification events. | notifications.sql | Checked |
| D1816 | Semantic no-op emits no notification synchronization event. | notifications.sql | Checked |
| D1817 | Failed bulk mutation advances no revisions. | notifications.sql | Checked |
| D1818 | Rolled-back bulk mutation leaves no successful event or audit effect. | notifications.sql | Checked |
| D1819 | Protected idempotent replay produces no duplicate mutation or event. | notificationBulkReplayAndPrivacy | Passed |
| D1820 | Internal inbox revision is excluded from publicly observable validators. | Static code review | Static |
| D1821 | Hidden records remain excluded from observable inbox metadata. | notifications.sql | Checked |
| D1822 | Stale authorized snapshot is rejected. | notifications.sql | Checked |
| D1823 | Newly arriving notifications outside the accepted snapshot remain unaffected. | notificationBulkReplayAndPrivacy | Passed |
| D1824 | Bulk operation is not restricted to the current pagination page. | notifications.sql | Checked |
| D1825 | Representative multi-page bulk mutation completes atomically. | notifications.sql | Checked |
| D1826 | Concurrent meaningful bulk commands cannot lose revision increments. | notificationBulkReplayAndPrivacy | Passed |
| D1827 | Concurrent preference mutation preserves independent preference state. | concurrentInboxAndPreferenceInitialization | Passed |
| D1828 | Controlled restart preserves recipient synchronization revision. | Restart comparison | Passed |
| D1829 | Notification synchronization cannot create recursive notification fan-out. | Static code review | Static |
| D1830 | Canonical table, API, event and policy inventories remain within approved boundaries. | Static code review | Static |

## W. Resource qualification

At 10:36:22, 10:36:37 and 10:36:52 IST on 2026-12-26, available RAM was 881.57, 856.20 and 911.00 MiB of 7914.57 MiB. Utilization was 88.86, 89.18 and 88.49 percent. CPU was 3.05, 15.76 and 3.10 percent. Free disk was 17.7325, 17.7315 and 17.7304 GiB. One Java process, no other Node worker, seven PostgreSQL processes on the installed service and WSLService were observed. No running Docker VM was required.

Used sequential capped Maven and Node workloads and one Next build worker. While native tests were in flight memory dipped to 101 MiB. Additional launches waited for recovery. Available RAM recovered to 2209 MiB before final assertions. Disk remained above the 5 GiB reserve. No cleanup or replacement of historical clusters, caches or services.

## X. Handoff

See [architecture and handoff](B15_NOTIFICATION_ARCHITECTURE.md). B16 needs typed adapters for every operation and explicit invalidation of session, role, tenant, consent, pagination, unread, archive, mute and validator state. Refetch before confirmed bulk retries. Preserve simulated labels and staff isolation. B17 must qualify real infrastructure, throughput, retention and distributed controls. Neither milestone has started here.

## Y. Inventory and open limitations

Projection can defer inaccessible recipients and issue repeated generic warnings. No guarantee of exact delivery latency, failover fairness, exhaustive fault coverage or preservation of notices after superseding revisions. Notification health is aggregate only. Tests use synthetic data and controlled providers. Directly verified cases are examples, not exhaustive permutations. Static rows below have no separate runtime pass claim. No new dependency, client source, V0001-V0024 or financial provider change.


```text
Modified CHANGELOG.md
Modified DEVELOPMENT_STATUS.md
Modified architecture/database/draft.sql
Modified backend/database/verify.sql
Modified backend/src/main/java/com/mergebase/admin/api/OperatorController.java
Modified backend/src/main/java/com/mergebase/admin/application/StaffAccess.java
Modified backend/src/main/java/com/mergebase/admin/infrastructure/Operators.java
Modified backend/src/main/java/com/mergebase/audit/application/Dispatch.java
Modified backend/src/main/java/com/mergebase/audit/infrastructure/PostgresDispatch.java
Modified backend/src/main/java/com/mergebase/foundation/Database.java
Modified backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
Modified backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
Modified backend/src/main/java/com/mergebase/foundation/Problems.java
Modified backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
Modified backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
Modified backend/src/test/java/com/mergebase/verification/OperatorIT.java
Modified contracts/events.schema.json
Modified docs/ARCHITECTURE_DECISIONS.md
Modified docs/NOTIFICATION_ENGINE_ARCHITECTURE.md
Modified scripts/verify-native.ps1
New backend/src/main/java/com/mergebase/notifications/api/NotificationsController.java
New backend/src/main/java/com/mergebase/notifications/application/Notifications.java
New backend/src/main/java/com/mergebase/notifications/infrastructure/NotificationSchedule.java
New backend/src/main/java/com/mergebase/notifications/infrastructure/PostgresNotifications.java
New backend/src/main/resources/db/migration/V0025__notifications.sql
New backend/src/test/resources/notification-activation.sql
New backend/src/test/resources/notifications.sql
New docs/B15_NOTIFICATION_ARCHITECTURE.md
New docs/B15_IMPLEMENTATION_REPORT.md
```

## Z. Repository status

29 intended files, all unstaged. No changes to branches or history. Upstream tracking comparison 0 ahead and 0 behind locally. No push, merge or acceptance. Implementation ready for independent local engineering audit.
