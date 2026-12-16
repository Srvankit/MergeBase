# Maintainer dashboard · F08

Run `.\scripts\web.ps1 dev` from the repository root. Choose Ada at [sign-in](http://127.0.0.1:3000/auth/sign-in), complete setup with Maintainer enabled, select that role in /workspace and open the [dashboard](http://127.0.0.1:3000/workspace/maintainer). A local Studio registration illustrates the empty account. A previously onboarded profile can change enabled roles through workspace settings.

## Routes

The optional catch-all validates the following suffixes below /workspace/maintainer. Detail IDs are resolved exclusively inside the current permission projection. Unknown paths and foreign records have unavailable states. Sign-in, incomplete setup, expired sessions and role changes use F05.

| Suffix | Purpose |
| --- | --- |
| root | Greeting, repository totals, review deadlines, checks, inbox and decisions |
| repositories, repositories/{repo-id} | Search managed repositories and inspect permissions, inventory and activity |
| trust | Existing trust labels and future requirements |
| issues, issues/{listing-id} | Public issue details in an authorized repository and related workflows |
| consent, consent/{proposal-id} | Inspect submitted terms, confirm approval or denial, review withdrawal |
| bounties, bounties/{listing-id} | Funding state, deadlines, capacity, queue and traceable work |
| contributors | Scoped participation and links to evidence |
| reviews, reviews/{latest-attempt-id} | Filter the queue, inspect verification, compare revisions and record findings |
| pull-requests | PR-oriented entry to the same evidence |
| history, history/{decision-id} | Decision log and links to current context |
| analytics | Repository selector and distributions |
| reliability | Unrated preview with no score |
| integrations | Simulated connection, permission and GitHub App configuration preview |

## Counting and visual design

On a fresh Ada simulation there are six assigned repositories, two outstanding submitted proposals, 24 active confirmed unexpired catalog bounties and seven traceable contributions across eight submission attempts. These counts were checked from the assignment directory, catalog, proposal fixtures and participant histories independently of the dashboard. Six latest attempts await review, including missing or failed evidence. One awaits revision. No acceptance is assumed. Counts change with local events.

The repository total counts permission rows. Each submission series counts once per claim. Attempts count all retained revisions. Pending deadlines count only current Pending attempts with active claims, granted consent and no reviewer conflict. They include technical failures that still need human attention. Accepted and changes requested use the latest state. Verification shares use latest attempts over all claims with submissions in scope. The decision log counts explicit decisions, including repeated reviews of distinct attempts. Base catalog occupancy can exceed the contributors with supplied evidence. Public issue rows can have multiple marketplace listings. No ownership, growth or reliability metric is inferred from volume.

Application provides the shell, command palette, roles, navigation, theme and mobile drawer. F06 panes, bar charts and UTC formatting are reused. The SVG branch diagram is decorative. The KPI entrance, status changes, pipeline steps, feedback and activity use finite transitions. Text results accompany color and bars. Reduced motion, responsive stacking and keyboard-accessible native controls are supported.

## Verification and limits

Run `.\scripts\web.ps1 test:maintainer` in a second terminal with Chrome installed and development running on port 3000. RECORD=1 enables CDP frame capture. Local evidence is under frontend/coverage/f08-review.html. Automated axe scans and width checks sample states. Manual assistive technology, motion comfort, physical devices, other engines and production-scale latency remain unverified. The local data volume is small and list filtering is synchronous.

See [governance](REPOSITORY_GOVERNANCE_ARCHITECTURE.md), [review policy](CONTRIBUTION_REVIEW_WORKFLOW.md) and [cross-role walkthrough](CROSS_ROLE_WORKFLOW_INTEGRATION.md).

## F10 developer identity

The existing reliability route presents proposed dimension weights, the five-interaction proposal and repository governance context. Decision counts never imply a score. No trust promotion or endorsement command exists.
