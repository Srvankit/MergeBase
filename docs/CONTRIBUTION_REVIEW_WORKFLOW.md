# Contribution review · F08

The review queue groups attempts by claim. It exposes the latest attempt and retains earlier notes, review feedback, verification results and revision IDs. Select an entry to inspect its fictional PR reference, claim, issue, deadline, evidence and accepted specification. No remote content or submitted code is loaded. Branch details and code diffs remain unavailable.

## Decisions

An active authorized independent Maintainer must inspect the current attempt, supply a summary and findings and explicitly confirm. The provider validates the current repository, author and sponsor conflicts, claim state, specification version, confirmation and decision type. An older attempt, prior decision or unrelated repository cannot be substituted. A committed decision stores its ID, actor, repository, issue, listing, target, revision, v1, time and feedback. Earlier F06 automated feedback stays in the attempt history rather than being attributed to a new reviewer.

- Request changes leaves the claim in place. Hunter sees the feedback. Funder sees the permitted status. Same-PR revisions require the previous revision ID and a fresh verification result.
- Acceptance requires the latest pending under-review attempt, an active matching v1 claim, explicit compliance, successful repository, author, issue, specification and aggregate CI evidence, plus explicit provider verification and merge times for the current revision. Each configured required CI job must pass. No reviewer control can supply or waive provider evidence.
- Rejection closes the current pending attempt in this simulation. No accepted decision is reversible through this interface. No seat, payment or refund changes. Appeals, later resubmission and final production consequences remain open.

Provider-controlled sample job results illustrate passed, pending, skipped and failed jobs. Live local submissions expose only aggregate CI. Unavailable checks receive no passing label. Checkboxes reflect human observations only.

## Time and competition

Review targets use the latest attempt time plus the existing provisional 72 hours in UTC. The F04 simulation clock drives elapsed time. Overdue work stays undecided. Preserve eligible pre-deadline work, the seven-day inactivity policy and 24-hour warning. No reminder or expiry scheduler was added.

Open Race remains uncapped. Limited and Exclusive retain capacity, FIFO queues and 24-hour offers bounded by expiry. Queue membership consumes no active slot. Reviews, winners, settlement, payout and refund remain separate. No new tie, timeout or post-deadline revision rule is implied. Provisional dispute defaults remain 24-hour acknowledgement, 72-hour evidence, seven business days for resolution and seven days for appeal.

## Provider event timeline

Each attempt has a submission time. A revision is a new attempt with its own timestamp, PR revision ID and verification ID. The demonstration provider emits verification and merge timestamps separately for eligible merged examples. Fixed fixtures m4-r1 and m12-r2 have explicit fictional schedules. For new 705 submissions the scenario advances the listing clock to verification one minute after submission and merge a minute later. This models a provider response for the walkthrough only. The intervals establish no production timing policy.

The provider stores the evidence with new local submit events. Replay checks the original attempt, author, claim, PR, revision, verification ID, specification, listing, repository, issue and expected timeline. Earlier events without that evidence cannot acquire it on replay. The merge flag alone never authorizes a new acceptance. Invalid time, a future merge or merge at or beyond the deadline blocks acceptance. A later human decision can still accept eligible timely work after the deadline. Review time uses the listing clock and may coincide with the last simulated event. No settlement time exists unless a separate financial record supplies one.

The sample pipeline explicitly requires the listed jobs. Failed, pending, skipped, unavailable or absent required jobs block acceptance. The new shared-work scenario has an aggregate result only. Unavailable job details remain visible as unavailable and the provider aggregate must pass. Production must fetch and validate applicable checks, repository IDs, PR commits, timestamps and protected-branch policy independently.

The decision log retains reviewer key, repository and issue, listing, claim, attempt, revision, version, time and findings. Reviewers cannot pass arbitrary actor or check fields. Accepted work cannot be rejected through this flow. In the Open Race check two distinct claims on funded-4 were accepted independently. Neither resolved the winner or changed occupancy, bounty state or settlement.
