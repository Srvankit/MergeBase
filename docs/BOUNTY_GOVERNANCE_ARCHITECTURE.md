# Bounty proposal governance · B07

## Approved decisions · 22 December 2026

1. **Individual sponsorship.** B02 authenticates the owner. An active account must be using its granted Funder role. A Company seat, repository control, staff session or learning badge cannot confer sponsorship. Organization ownership, delegated sponsorship and organization financial authorization require separate approval and contracts.
2. **Independent technical authority.** Require the current Maintainer role and a different participant from the sponsor. B05 must have verified this participant's personal admin permission for the specific repository. The installation alone is insufficient. Only the currently supported installer with that evidence can review. No delegation or administrative override. A proposal can remain submitted without an eligible reviewer.
3. **Immutable submission.** Draft editing and discard are owner actions. Submitting a complete payload creates a separate frozen edition. Submit neither accepts a saved draft ID nor consumes a draft. B08 owns any funding-time consumption. Submitted editing, revision requests, resubmission in place, cancellation, withdrawal by a sponsor and reopening need future contracts.
4. **Competition between sponsors.** Independent drafts coexist. A partial unique index covers submitted and approved rows for one issue and sponsor. Denial or blocking allows a new proposal with a new specification and independent consent. There is no issue reservation. B08 must serialize financial activation and enforce one active or paused paid bounty per issue.
5. **Discovery boundary.** Only an eligible open Discover issue from B05 can be proposed. B06 owns Practice, B08 owns Funded, B09 owns Requested conversion and B11 owns the complete repository inbox. Sponsors declare language and technology. B05 supplies no verified stack inventory.
6. **Review before consent.** Decision alone lacked reviewable terms. The owner approved option 2 for the consent GET only. ConsentReview preserves the top-level Decision fields and composes the existing ProposalView as submission. It adds repositoryId, currency, feeMinor, totalMinor and currentGrant. The response header carries ETag. The POST and all other Decision consumers retain their closed schemas. Strict GET clients must select the new response type. No extra operation or table.

## B07 authority continuity · Decisions 7 and 7.1

V0016 separates the stable grant ID, synchronization version, evidence time and authority period. V0015 compared the decision version to a counter incremented on every refresh. A routine refresh, rename or equivalent metadata change now keeps the period. Version still fences review tags and remains historical evidence. Existing grants start tracking at upgrade. Earlier consent keeps its original evidence and a null period, which cannot qualify. New decisions capture the locked grant period. No period is exposed in ConsentReview.

Personal admin proof must be younger than 15 minutes. Expiry and inconclusive reads deny reliance without changing periods. A failed provider read for an active installation marks its grants uncertain under the installation version fence. Successful independent refresh clears that hold. B05 rejection, transfer, suspension, opt-out, removal or lost admin authority interrupts the grant. Restoration starts a different period. Even after fresh verification the original approval cannot qualify again. An inaccessible resource returns a protected denial, never a positive eligibility signal.

An unchanged period means no observed material interruption. It cannot prove uninterrupted GitHub permissions across gaps. Production needs reliable webhooks, reconciliation and evidence monitoring. B08 must recheck the sponsor, immutable terms, current repository and issue, independent reviewer, live personal authority, period and latest consent in the funding and activation transaction. Historical approval alone authorizes no payment.

Approved still occupies the sponsor and issue slot. The original reviewer with current authority can revoke explicitly. Blocked allows a new submission with fresh independent review. Permanent loss of that reviewer may strand the slot. No cancellation, automatic transition or in-place reapproval is available.

## Authority and version checks

GET /api/v1/proposals/{id}/consent accepts the owning active Funder or a current independent Maintainer. The projection omits sponsor identity, installation and grant identifiers, provider data and private findings. The nested proposal holds the issue UUID, immutable specification, edition, terms and mode. Pending has no reviewer record, so the decision ID uses the proposal UUID until the first decision. Subsequent decision IDs identify individual evidence rows. Version follows the governance aggregate.

Use the Maintainer's own GET ETag for POST to the same path. The signed tag binds the response including proposal and specification IDs and edition, acting user and grant identity and version. The service rechecks current authority before receipt replay, at mutation and on projection. A stale tag or wrong edition gives 412. Retrieval cannot establish comprehension. A reviewer needs a known proposal ID until B11 supplies authorized inbox discovery.

B05 determines current availability. The command locks the proposal, issue, repository, installation, organization, seat, owner, role and grant within the transaction. A stale, opted-out, restricted, closed or quarantined source denies protected operations. No new status is inferred from loss of authority. Historical decisions survive. currentGrant requires an approved proposal, the exact specification, a live Funder, a different eligible Maintainer, matching grant, installation and period, and all current source checks.

## State and evidence

| Initiating event | Proposal | Consent |
| --- | --- | --- |
| Funder submits full terms | Draft → submitted | Required → pending |
| Independent grant | Submitted → approved | Pending → granted |
| Independent denial | Submitted → denied | Pending → denied |
| Original reviewer revokes | Approved → blocked | Granted → revoked |

Draft and required are logical precursors. Submission inserts the proposal and edition 1 together. Pending derives from absence of a decision. Each decision is append-only with reviewer, exact specification, timestamp, summary, findings and B05 grant evidence. The submitted terms stay on the frozen proposal and are joined to its only specification. Funder edits to a saved draft cannot alter review data. No countdown starts.

The B01 receipt is scoped by actor, operation, target and key. Canonical input plus the signed precondition determines its digest. Matching retries return a newly authorized current projection. Commands append USER audit and audit.recorded.v1. Proposal transitions emit proposal.changed.v1. Recorded decisions emit maintainer_consent.changed.v1. Each envelope references the aggregate UUID and version, correlation and timestamp. Resolve details from protected records. No specification, provider secret or financial instruction belongs in an event.

## Version 1 terms and future handoff

The approved reward is 2,500–500,000 USD cents. Integer division of (reward + 5) by 10 gives the additional half-up fee. Total equals reward plus fee. Terms include 3–90 days and one exclusive slot, two to five limited slots or zero open-race slots. B08 must revalidate the current sponsor, immutable proposal and specification, issue and repository, grant and decision, policy and quoted cents, duration and capacity. It must guard revocation against unresolved obligations and apply confirmed funding, separate financial authorization and atomic issue exclusivity before any activation.

Before B16 reconcile the local wizard and service types with B05 issue UUID selection, declared stack metadata, individual ownership, personal reviewer evidence, competing proposals, immutable submissions, review and ETag handling, retained drafts, B08 consumption and B11 inbox paging. The frontend remains simulated.
