# Evidence, learning, delivery and integrated scenarios

BP31–35. Learning and practice can inform discovery without conferring paid eligibility. Claim ownership and independent technical verification precede a separately resolved winner and authorized settlement. Reputation projects only eligible facts. Recruitment always requires affirmative disclosure.

## Evidence and learning

Reputation aggregates immutable source references by user, dimension and version. Re-read effective verification and exclude invalidated or unattributable records. Append an invalidation and recompute on reversal, mistaken attribution or changed evidence. Rebuild into a shadow policy version and compare before a reviewed swap. Preview dimensions remain contribution, reliability, quality, experience, financial credibility and community. Use distinct eligible claims, independently verified acceptance, distinct repository IDs and attributed completed settlements where supported. Reliability and community stay unrated without evidence. Missing scores and aggregate remain null. Never redistribute missing weights. Self-reported skills and paid authorization are not verified earnings. Only the projector writes evidence. Passport maps currently allowed fields on each request and carries version and generation time. Recheck on every regeneration. See [F10 policy](REPUTATION_ENGINE_ARCHITECTURE.md).

Learning owns path, module, lesson, assessment and challenge hierarchy, immutable published editions and per-owner enrollment. Publish through reviewed content changes, keep old attempts bound to original edition. Server stores answer keys separately from public DTOs. An assessment draft is ungraded. Grade exact selections against the bound edition under the provisional five-question 80% threshold, append attempts and derive completion and badges idempotently. Lessons are self-reported. A private practice diagnostic records a choice, never executes supplied code or confers professional evidence. Preserve distinct challenge IDs for the three-practice preview. Any future execution requires a separately approved isolated ephemeral runner, resource limits, no secrets or network and abuse review.

## Event and notification delivery

[Envelope](../contracts/events.schema.json) is reference-only. Domain owns monotonically versioned facts. Each transaction appends one outbox entry per aggregate revision and event type. Workers lease due rows, set next_run to lease expiry, read the canonical record, lock consumer receipt and commit local effects and receipt together. Only mark delivered after required consumers have acknowledged. Detect version gaps, reload authority, discard stale projections, back off with jitter and park repeated failures with redacted metadata. Replay under the original event ID. No broker required initially.

|Sources|Consumers and current visibility|
|---|---|
|Account, session, membership, installation, repository and issue|Invalidate sessions, governance and marketplace visibility. Recheck before rendering.|
|Proposal, consent, bounty, funding|Sponsor and assigned maintainer projections, funding confirmation drives locked activation separately.|
|Claim, queue, submission, attempt and review|Claim owner and assigned reviewer inboxes. Technical review drives eligible reputation.|
|Winner, settlement, payout, refund and journal|Finance audit and authorized participant summaries, completed attribution alone feeds financial credibility.|
|Learning progress, evidence and profile|Owner achievements and permitted public summaries only.|
|Recruitment consent, interest|Recheck both recipient and sender organization. Hide stale contacts and notifications immediately.|
|Notification, audit|Refresh owner unread count and restricted monitoring only, never recursively notify.|

Use recipient plus event ID and category as stable uniqueness, retaining one opaque notice ID through archive and restoration. A read-all watermark cannot mark later events. Count only visible unread unarchived notices. Enforce category rules in [existing model](NOTIFICATION_EVENT_AND_RECIPIENT_MODEL.md). Store purpose and reference, resolve safe internal route on demand and repeat destination authorization. A stale link becomes unavailable without leaking the target. In-app only until external delivery approved. Optional email or push needs a distinct channel receipt, consent, suppression and bounce handling. Time zones and quiet hours do not suppress mandatory safety records.

## Integration acceptance matrix

Names match operationId, with internal jobs labeled separately. Each POST inherits the subject-scoped key, version check and atomic audit/outbox protocol. Each delivery inherits the unique consumer receipt. Frontend harness tests/integration.mjs anchors every row. The additional suites below cover UI or role-specific negative cases.

|Case and actors|Operations, owner and durable changes|Response and eventual events|Failure, recovery and future test|Additional regression|
|---|---|---|---|---|
|A Studio → Ada → Studio → Lin → Ada|propose, decideConsent, fund, participate, submit, review twice across revisions. Bounties binds edition, finance confirms, competition inserts claim and contributions appends two attempts|Funding 202 then confirmed, one accepted review and evidence projection, zero winner or payment|Reject self-review and old head, race duplicate submit and assert one revision per number|journey, workflows, hunter, maintainer|
|B finance operator after independent resolution|report then reserve against SET-901 fixture. Finance locks winner and writes one settlement, reservation journal and audit|200 authorized, notification once, no payout|Two concurrent keys cannot reserve twice. Same key cannot double post. Assert separate execution absent|admin, integration|
|C scoped participants and finance operator|history, portfolio and report read consistent snapshots of attributed journals. No writes|200 distinct supported and unsupported totals, no events|Read twice without effects. Reconcile all 16 historical examples with no inferred organization|funder, admin|
|D sponsor and provider|fund then paymentEvent and receipt. Commit intent before confirmation, reconcile independently|202 then pending, unknown, failed or confirmed. Only matched receipt activates|Drop response, redeliver callback and query. No blind retry. Only definitive failure permits new key|workflows, funder|
|E competing hunters and allocator|eligibility, participate, queue. Lock account and bounty, insert FIFO tickets, expire by worker|200 claim or waiting, one offer notice per ticket|Race final slot, withdrawal and expiry. 410 for late acceptance. No capacity consumed by waiting|workflows, hunter|
|F learner switches to Hunter|learn, assess, practice, selectRole, work. Learning writes private versioned progress|200 progress and optional achievement, paid capacity unchanged|Repeat grade key once, reject foreign progress and verify no ledger or review changes|learning, profile|
|G developer → recruiter → developer|publication, discoverability, talent, shortlist, send, respond. Recruitment binds consent and tenant|200 eligible candidate, one interest and recipient response event|Duplicate send and cross-tenant response denied, refresh both views after commit|company, profile|
|H developer revokes while recruiter reads|discoverability or publication revokes in transaction, talent, outreach and destination recheck|200 updated choice, immediate absence, purge asynchronous indexes|Race old cursor and stale link, revoke membership and session separately, deny before projection catches up|company, notifications|
|I participant and operator|challenge, verify, report, inspect or acknowledge. Admin writes operator session and attributed audit only|200 scoped report or review receipt. No financial effects|Replay consumed challenge, stale permission or ordinary cookie returns denial, no duplicate audit success|admin, identity|
|J owner, guest and another tab|drafts, saveDraft, receipt and notices. Compare current version, never import unowned history|200 durable reload or 412 stale. Failed command emits no success|Corrupt legacy input remains isolated. Restore snapshot and replay unique receipts, verify newest edit preserved|integration, journey|

[Recruitment and privacy](DATA_GOVERNANCE.md) · [sequence diagrams](../architecture/diagrams) · [financial reconciliation](FINANCIAL_DOMAIN_ARCHITECTURE.md)
