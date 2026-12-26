# B15 notifications and oversight

## Contract and source of authority

D1 assigns notices, mark, preferences, destination, inspect and spec to B15. The notification controller and PostgresNotifications serve participant requests under /api/v1. ParticipantFilter enforces the B02 browser session and CSRF. OperatorController uses the separate staff chain. The source for data access is V0025__notifications.sql under backend/src/main/resources/db/migration. The F13 browser implementation remains simulated.

D2 uses immutable recipient, outbox UUID and category for semantic uniqueness. The target is the emitting aggregate UUID. Only owner functions insert these references. Runtime roles have no direct table access. Rendering rejoins both identifiers and requires the exact source revision. This conservative rule can suppress earlier notices after an aggregate advances.

## Processing and activation

D3 and D4 use notifications.projector.v1 independently of audit dispatch and reputation.projector.v1. During the Flyway transaction an exclusive outbox lock waits for conflicting writers. Under PostgreSQL READ COMMITTED the subsequent receipt insert sees committed publications, even if their transactions began before the migration. Writers that acquire their insert lock after release publish eligible events. Migration rollback removes the new receipts and schema changes together. No timestamp cutoff, upstream acknowledgement change or automatic backfill occurs.

Enable mergebase.notifications.scheduled only for a configured worker. Every 60 seconds a sweep seeks past the last candidate by creation time and UUID, at most 16 jobs per invocation. The scan wraps on exhaustion. Completion uses independent receipts, including when upstream delivery already succeeded. Row contention defers work. Database exceptions abort that event's effects and leave the source pending. The cursor advances past a failed candidate. A supported exact revision without a currently provable candidate returns unresolved and remains pending without a receipt. Superseded revisions and unsupported transitions are terminal exclusions. Some inaccessible sources may remain pending indefinitely. Health counts and debug diagnostics distinguish a backlog from successful processing. Warnings omit content and identifiers. A restart loses the scan position and resumes from durable receipts. There is no durable per-consumer retry budget, quarantine or automatic repair. Inspect persistent backlog and diagnose before reprocessing. Audit and notification events are excluded from the poll query.

## D5 and D6 event and recipient matrix

Each row requires an active participant, the attributed role, an exact source revision and applicable current resource access. Titles are selected by notice_candidates. Only a generic workspace summary or explicitly simulated financial summary is returned. The destination resolves to the role workspace after a fresh authorized lookup.

| Source event (v1) | Evidence and recipient | Category |
| --- | --- | --- |
| learning.progress | Published complete, matched or passed progress owned by learner | Learning, Practice or Achievements |
| membership.changed | Active non-owner seat in unrestricted organization | Organization |
| organization.changed | Attributed system change and original active owner | Organization |
| proposal.changed | Approved, denied or blocked proposal with current repository disclosure | Governance for sponsor |
| maintainer_consent.changed | Consent bound to the sponsor's specification | Governance for sponsor |
| funding.changed | Non-pending simulated status with verified sponsor relationship | Funding |
| bounty.changed | Competition-ready activation associated with sponsor | Marketplace |
| queue_entry.changed | Offered and still live or expired with prior offer | Claims for Hunter |
| claim.changed | Expired claim with eligible resource | Claims for Hunter |
| attempt.created | Unreviewed attempt, independent consent reviewer with current repository authority | Reviews for Maintainer |
| technical_review.changed | Immutable decision through attempt, submission and claim on a public repository without issue quarantine | Reviews for Hunter |
| winner_decision.changed | Decision linked to claim and bounty | Reviews for Hunter and Funder |
| settlement.changed | Simulated settlement linked to winner | Funding for Hunter and Funder |
| payout.changed | Simulated beneficiary outcome | Funding for Hunter |
| evidence.changed | Valid professional evidence with visible repository | Achievements for Hunter |
| interest.changed | Version one sent or version two accepted or declined | Recruitment for bound Hunter or original Company sender |

No independent recipient is inferred for an unassigned proposal, a duplicate submission signal, synchronous self-confirmation or internal pipeline movement. No security delivery, journal, refund, audit, library, synchronization, consent or profile fan-out. Missing exact transition evidence prevents a notice. An excluded event cannot be backfilled by unmuting.

## Disclosure and preferences

D7 and D8 require current session role, own records and live domain predicates before filtering, counting, paging, mutation, protected replay or destination resolution. Recruitment rejoins recruitment_current with the original consent version. Re-consent cannot revive obsolete interests. Previously sent information cannot be recalled. A statement already in flight may complete across a revocation. Use no-store and clear protected client caches on authority changes.

D9 and D10 preserve B02 settings. Default retrieval writes nothing. Channels defaults are empty muted categories, email, push, quiet and reduce false, digest Off, 22:00 to 07:00 UTC. Only Learning, Practice, Achievements and Organization can be muted. Muting suppresses eligible creation at processing time and current visibility. Existing records may reappear after fresh authorization. External preferences are inactive. Quiet hours confer no authority.

## D11 to D13 and D18

B16 should obtain the bulk If-Match value from the inbox ETag, an individual value with filter=id=<UUID>, and the independent preference value with filter=preferences. The opaque values are scoped by session and purpose. Use limit 1 to 100, default 20, newest or oldest sorting and the returned cursor. Archive and read state are independent. A confirmed readAll covers all currently authorized unarchived items across pages and filters. A stale snapshot returns 412. Refresh before retrying with a new command. Equivalent transitions preserve revisions.

Writers use a transaction-scoped recipient advisory lock. Projection processes recipients in UUID order. The lock serializes inbox writes but grants no resource access. The set update recomputes a digest over visible unarchived IDs and revisions in the mutation statement. Newer publications after serialization remain unread. PostgreSQL can spill materialized data. The update cost scales with inbox size. Errors including bigint overflow abort the transaction.

notification.changed.v1 uses aggregateScope notification with the notice ID and individual version, or recipientInbox with the account ID and private inbox_revision. The discriminator is forbidden for historical event types. Bulk updates advance each changed record once and emit exactly one recipient signal, independent of record count. No-ops emit none. A missing preference row starts with canonical defaults and preference version one. Bulk increments only inbox_revision. The internal sequence never appears in participant validators, counts, cursors or receipts. B16 must refresh authoritative state on synchronization, never blindly mutate cached rows.

## D14 to D17 and handoff

A moderator may inspect users, repositories and bounties. Verification administrators may inspect repositories and verification targets. Obtain the targeted report ETag before confirming the purpose-bound inspection. B01 receipts and operator attribution cover replay. No inspected state changes. Health summaries omit inbox content. Financial and dispute reporting remains subject to B12 restrictions. The report handler refuses unsupported role and area combinations with 403. Restricted Superadmin cannot use a general read capability to inspect targets or retrieve financial, verification or dispute records. No new financial authority, correction, payment, refund or quarantine release exists.

The public specification query requires the exact listed funded marketplace key and the bounty-bound specification matching proposal and funding. An inaccessible or absent edition returns 404. No fallback draft is exposed.

B16 owns typed adapters, explicit refresh or bounded authenticated polling, role cache invalidation, inactive delivery labels, independent destination authorization and staff session separation. B17 owns production privacy and retention, legal deletion, distributed authorization and revocation, browser and accessibility qualification, abuse controls, identity assurance, provider reconciliation, corrective accounting, quarantine release, formal appeals, evidence correction, monitoring, durable retry policy, delivery governance, scale, restore and hosted CI. Application checks cannot constrain a fully privileged infrastructure administrator.
