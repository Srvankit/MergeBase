# Contribution verification and technical review

B11 uses four existing v1 operations and the contribution portion of the [F17 database draft](../architecture/database/draft.sql). The [permission record](GITHUB_INTEGRATION_ARCHITECTURE.md#b11-pre-implementation-permission-record--d2-and-d3) covers live prerequisites. See the [implementation register](B11_IMPLEMENTATION_REPORT.md).

## D1–D3 · Evidence

An active Hunter submits against an owned paid claim. A queue entry, administrator identity, typed issue number or display name cannot substitute. There is one immutable submission identity per claim and one globally unique provider PR and base repository/number pair. Verify the linked GitHub User subject, public head and base, stable repository and issue IDs, explicit provider closing relationship, exact head and base evidence. Public forks are eligible. Bot authors, co-author-only attribution, drafts and closed unmerged work fail. A changed head requires a new authorized attempt. Do not replace a PR or silently retarget its base branch.

Fetch outside database transactions. Treat incomplete or ambiguous transport evidence as unavailable for the affected decision. A timeout is retryable. A definitive mismatch cannot establish a submission. Check observations against database time after locking, strictly younger than 60 seconds. A revision observation must also be at least as recent as the latest attempt and its technical review. Only exact head and configured source, producer and context matches may satisfy the required checks. Duplicate, absent or unsuccessful evidence prevents acceptance. Human findings remain mandatory.

## D4–D6 · Lifecycle

The first verified submission and its attempt commit with Active → Submitted before the original deadline. Provider outage can prevent last-minute submission. A future durable intent and grace window require separate approval. Ordinary expiry only affects active unsubmitted claims. One active or submitted claim or valid offer globally. Submitted claims retain capped seats and block promotion elsewhere, including after rejection or acceptance. Open Race has no reserved seats. Waiting remains independent. No automatic release, inactivity timer or adjudication.

A changes decision permits one new numbered attempt with the same PR, a distinct verified head and exact previous attempt and SHA. Earlier attempts and reviews remain immutable. Submitted → changes → submitted is the sole revision loop. Accepted and rejected are terminal. A changed or reverted provider record cannot rewrite a decision.

## D7–D9 · Review, quarantine and projections

Read the current claim attempts to obtain the conditional tag. A reviewer needs a selected Maintainer role, current independent B05 admin grant within 15 minutes and active repository authority. Exclude contributor and sponsor by ID. Consent alone grants nothing. Require explicit confirmation and one numbered observation per immutable acceptance criterion in order. Review the complete pinned specification including deliverables, testing, documentation, scope and quality. Acceptance needs compliance, passing trusted evidence and timely verified merge. One technical decision per attempt. No technical outcome selects a winner, releases capacity or creates financial or public professional evidence.

Financial-only quarantine permits verified initial submissions and authorized revisions on existing commitments. All new technical decisions stop. Issue locks serialize these writes with B08. A later hold preserves committed decisions. Repository loss blocks restricted reads and writes while retaining evidence. No new endpoints. The governance response combines authorized proposals, consent decisions and latest review work. B16 must follow the claim link, refresh conditional tags and render dated evidence separately from financial eligibility.

## D10 and D11 · Explicit follow-up approvals

At or after cutoff a new changes request is forbidden. Pending timely work remains eligible for justified acceptance or explicit rejection under normal safeguards. Earlier changes requests become non-actionable history. No extension or automatic decision follows. Delayed review can leave a contributor unable to revise and indefinitely committed pending separate resolution.

Closure observed by the provider requires merge proof even before local synchronization. A closed issue permits writes on existing eligible claims only when the exact timely merged PR is the provider-confirmed closer. A reference alone cannot waive closure. Preserve earlier history on uncertainty. This exception never permits a new paid claim.

## B12 winner resolution and financial integrity

Technical acceptance remains historical evidence. Selection requires a separate current eligibility check. See [approved decisions and boundaries](WINNER_RESOLUTION_ARCHITECTURE.md).
