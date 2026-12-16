# Simulated submission and revision · F06

A Hunter selects an owned active claim, reads the v1 criteria, supplies an illustrative HTTPS GitHub pull reference and three notes, acknowledges the specification, previews checks and explicitly confirms. The demo limits each required note to 600 characters. Use fictional information only. There are no credentials, external lookups, Git operations or actual review decisions.

## Provider behavior

HunterService checks the captured session, active workspace and participation capability. WorkflowService repeats ownership, participant binding, active status, consent, confirmed funding, specification, deadline and inactivity checks before appending. Changing identity, stale storage, a released place, a superseded revision reference or invalid data blocks the action. A submission keeps its own review record after withdrawal. A review does not retroactively disqualify a timely submission.

A participation ID uses the position of its original claim or join in the append-only local event log. Offer acceptance preserves it. A new claim after release gets another ID. Attempts use that ID with an incrementing revision suffix. Each revision names the latest attempt. Updating the existing PR is the default. An eligible replacement PR on the same repository remains supported. The previous review must request changes. No operation allows acceptance, settlement authorization or winner selection. A failed check or pending check is recorded without granting review approval.

## Fictional reference scenarios

The input must match the claimed repository and the exact HTTPS github.com owner/repository/pull/positive-integer format. No query, fragments, credentials or extra segments. A match proves syntax only. For cN, fixture numbers are 1000 × N plus the scenario below. Unrecognized numbers stay pending. The example uses 701 for the initial attempt. Its next simulated commit on the same PR passes technical checks and awaits review. An optional different reference with suffix 702 also reaches review.

| Suffix | Simulated outcome |
| --- | --- |
| 701 | Additional review and deterministic changes requested |
| 702 | Technical checks passed, review pending |
| 703 | CI failed |
| 704 | Verification pending |
| 705 | Merged without acceptance or payout |
| 706–708 | Author, issue or version mismatch respectively |

These mappings and synchronous timestamps are demonstration choices. Verification and review are distinct from the submission, bounty, funding and settlement states. Historical accepted or rejected decisions exist only in read-only fixtures.

## Revision identities

- pullId is the canonical lowercase fixture PR URL, independent of display casing. Production must use a provider-issued immutable ID.
- id identifies the attempt within its claim, such as c1-r1 or c1-r2. The previous field links to the immediately preceding attempt.
- revisionId identifies the simulated commit within the PR. For a same-PR revision the editor binds updatedFrom to the last commit and confirmation creates the next deterministic commit. A replacement PR begins with its own first commit.
- verificationId identifies one result per attempt. The service reconstructs checks. The Hunter cannot supply verification, review, merge, winner, payout or authorization fields.

A repeat without the expected predecessor and commit is rejected. Replaying an already confirmed command fails even if its notes change. The specification remains v1 throughout. All attempts and prior results remain available after reload. No production commit, author or merge evidence is inferred from URL syntax.

## Compatibility and production

The existing mergebase.workflows.v1 log gains a submit event. Inputs are validated again during replay and projections reconstructed. Invalid events are ignored. Production retains development seat and submission events without activating them. Existing untagged events remain guest-owned. Browser data can be inspected, edited or lost. Snapshot checks are best effort and cannot serialize simultaneous tabs. Do not treat local indexes as production IDs or use older writers on new logs.

The backend must supply immutable participant, repository, pull request and revision IDs, authenticated ownership checks, trusted clocks, atomic capacity, idempotent commands, verified provider evidence and append-only audit history. Consequences of the provisional 72-hour review window, revision after deadline, consent changes, evidence sufficiency, conflicts, ties, disputes and final eligibility require policy decisions. No automatic inactivity job or financial transition was introduced.

## F08 Maintainer dashboard

A development Hunter can select the existing merged 705 scenario. The shared attempt can receive independent feedback, a same-PR revision and a new decision. Reviewer attribution and findings follow the attempt. See [review policy](CONTRIBUTION_REVIEW_WORKFLOW.md).

For F08, each eligible 705 revision has its own simulated verification and merge evidence. Older submissions without provider times stay undated even if a merge flag exists. Earlier review feedback remains associated with its own attempt.

## F09 administration

Operations counts claims with at least one attempt and shows each revision separately. Administrators cannot author merge evidence, accept work or select a winner. See [administration](ADMINISTRATION_DASHBOARD.md).
