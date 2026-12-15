# Mock participation · F04

Development only. No login or authorization credentials. Use /bounties/funded-1 for open race, funded-2 for an available exclusive assignment, funded-3 for limited competition and funded-5 for an occupied assignment. Ada and Lin illustrate tier limits of one and two. At limit, Unverified and Restricted demonstrate blocked actions. Production hides these controls and rejects seat mutations.

The typed eligibility result supplies a code, explanation and optional action. The provider checks the active opportunity, simulated confirmation and consent, deadline, participant, existing membership and active limit before admitting a claim. A claim or offer acceptance must reference v1. Withdraw releases capacity. A queue entry does not occupy a claim. Repeated mutations re-evaluate current state. Simulate one service interruption to exercise retry without a write.

For a queue, join as Ada and optionally switch to Lin to join second. Leave removes the entry. Simulate vacancy & offer releases a fixture slot when needed and offers it to the first waiting person. A local active holder must withdraw first. Acceptance is explicit and repeats checks. Advance to offer expiry moves the per-bounty demo clock to the deadline of that offer. There is no polling or auto-assignment.

Waiting lists use FIFO ordering and 24-hour offers capped by bounty expiry. An expired offer cannot be accepted. Reaching the bounty deadline closes the outstanding queue and marks the listing expired. The local simulator replays events against current policy. Its per-bounty clock advances only through explicit demonstration actions. Claim limits are provisionally 1/2/3/5/8, inactivity seven days and review 72 hours. The simulator does not run an inactivity scheduler, calculate reputation, decide ties, review submissions or perform settlement. A future backend must enforce capacity atomically, maintain trusted time, preserve eligible pre-deadline work and resolve disputes and consent withdrawal independently.

A merged contribution can become a candidate only under the applicable acceptance rules. Submission order cannot authorize a reward. All state is illustrative and device-local.

## F05 participant binding

The guest development selector is backed by the central identity provider. Signed-in identities cannot select another participant. The service checks the current actor and fixed demo capability before mutation. Membership and tier limits use owner and actor together. Other queue entries use anonymous labels. Public counts still span owners. Production rejects participation commands and preserves legacy development seats on unrelated writes. Neither GitHub preview nor role switching changes eligibility.

## F06 participation projections

The provider reconstructs queue and claim timestamps from the existing deterministic clock and returns account-filtered membership copies. Acceptance preserves the queue entry identity. Release does not erase prior submission attempts. Existing FIFO, capacity, v1 acknowledgement, funding and consent guards apply. The development-only vacancy simulation remains on the bounty detail. See [submission and revision](CONTRIBUTION_SUBMISSION_WORKFLOW.md).

The seven-day provisional inactivity period includes a warning threshold 24 hours before expiry. This is separate from FIFO offer expiry. The provisional 72-hour review window does not expire a timely submission. Revision checks retain specification v1 and bind the next attempt to its predecessor. See [business policy](BUSINESS_RULES.md#f06-contribution-safeguards).

## F07 Funder dashboard

Sponsored listings expose participant labels, timestamps, specification versions, attempts and queue counts through portfolio(). Private account identifiers and submission bodies stay outside the projection. Existing queue ordering, competition and review controls remain with their original workflows.
