# Hunter dashboard · F06

## Walkthrough

Start the web app using `.\scripts\web.ps1 dev`. Open [sign-in](http://127.0.0.1:3000/auth/sign-in), select Ada, complete setup with Hunter selected and active, then choose Open Hunter dashboard in the workspace. Ada has a fictional archive, Lin starts without history and a new Studio account has no participation grant or earnings. Availability and actions depend on existing local records.

For interactive examples in development, visit /bounties/funded-2, review participation, acknowledge the specification and confirm a simulated claim. Use /bounties/funded-5 to join the occupied queue. A fixture vacancy can offer the head a place. Withdraw an active claim first if the tier limit blocks acceptance. Return to the dashboard to inspect the updated records. No fixture controls are needed for the archive. Production hides development participation and rejects its mutations.

## Routes

The shared application shell, command palette, mobile sheet, breadcrumbs, account menu and theme controls wrap a guarded optional catch-all below /workspace/hunter. Settings preview and role switching remain in /workspace. The F05 sign-in return allowlist accepts canonical routes and constrained submission IDs.

| Suffix | Task |
| --- | --- |
| Root | Inspect current work, relevant deadlines, simulated earnings, recommendations, calendar and recent activity |
| /claims | Find live and released claims by repository, title or claim ID, sort by deadline or advertised reward and confirm withdrawal |
| /queues | Inspect FIFO position, offers, expiry, accepted or released places and leave or accept a valid offer |
| /contributions | Act on current participation, changes and outstanding settlement records |
| /submissions | Inspect submission threads |
| /submissions/new | Select an eligible claim and prepare a submission or revision |
| /submissions/[id] | Inspect the selected attempt and related thread |
| /history | Search and filter participation, review and settlement outcomes, inspect calendar and timeline |
| /earnings and /settlements | Explore completed payouts, repository breakdown and the all-time ledger |
| /saved | Search bookmarks, filter categories, remove entries or confirm clearing recently viewed opportunities |
| /reputation | Inspect unrated dimensions, locked achievement preview and technology evidence |

Unknown routes or IDs show an unavailable state in the application. They do not guarantee an HTTP 404. Access, loading and retry reuse F05 or App Router boundaries. The Hunter role is a preference. Workspace access needs the corresponding grant and completed session. The provider captures session freshness on entry and rechecks it for operations. F04 owns claims and queue actions. F03 owns bookmarks and browsing history. The only separate preference is mergebase.hunter.period.v1.<fixture>.

## Design and controls

The dashboard composes KPI links, an asymmetric chart and next-action area, discovery cards and evidence panels. Reusable components are in frontend/src/features/hunter. Numeric values and chart series use finite entrance transitions. The branch illustration, queue and review updates, calendar, tooltip and carousel use local CSS with reduced-motion overrides. No rotating recommendations or timer-driven polling. Shared dialogs manage cancellation and focus.

The carousel ranks currently open, confirmed funded listings without an existing active or queued membership. Each matched technology, difficulty or matched interest adds a reason. Equal scores preserve catalog order. The first six are previewed. Empty preference matches fall back to available work. These choices are provisional. The ranking cannot establish eligibility. Unfunded and practice records remain distinct in saved and recent lists.

## Review checklist

Run the development server and `.\scripts\web.ps1 test:hunter` in another terminal. Use RECORD=1 for optional Chrome screencast frames. Artifacts go to ignored frontend/coverage/f06-* paths. The suite prepares completed profiles using the actual identity provider in isolated browser storage. F05 separately exercises onboarding.

Manually check keyboard order, sheet and alert focus restoration, tooltip access, calendar arrows, touch scrolling, theme contrast, text zoom and reduced motion. Confirm a screen reader announces feedback and table headers. Automated Chrome and axe coverage cannot establish WCAG conformance. Physical devices, other engines, accessibility technology and production load testing require further review.

See [submission workflow](CONTRIBUTION_SUBMISSION_WORKFLOW.md) and [analytics](DASHBOARD_ANALYTICS_ARCHITECTURE.md).
## Final audit notes

The default revision keeps the current PR and creates another simulated commit only after confirmation. Review the attempt IDs, commit suffix and verification IDs in submission detail. The ledger explains that authorization and pending payout can refer to the same payment. See the [independent calculation](DASHBOARD_ANALYTICS_ARCHITECTURE.md) and [revision model](CONTRIBUTION_SUBMISSION_WORKFLOW.md).

The simulation shows the provisional inactivity warning threshold. No scheduled notifications or automatic outcomes run. The 72-hour review default does not determine review timeout consequences. Browser-local state is not a production security boundary. The guard for unavailable records renders in the client and cannot guarantee HTTP 404 status.

## F07 Funder dashboard

The Funder view reads sponsored contribution states from the same participation records. It cannot edit protected work or read private Hunter history. The shared payment predicates also apply to [Funder reports](FUNDING_ANALYTICS_ARCHITECTURE.md).

F07 verified an Ada-funded issue claimed by Lin, followed by a submission and same-PR revision. The Funder projection showed one participant and two attempts. Legacy F06 personal history remains unattributed pending F14 reconciliation.

## F10 developer identity

The existing reputation path now explains evidence, proposed weights and level requirements. Archive technologies remain contextual. Owner profile, passport, portfolio, privacy, achievements and skill routes are listed in [Developer profiles](DEVELOPER_PROFILE_ARCHITECTURE.md).

## F12 · Company and Talent

The [interest inbox](RECRUITMENT_INTEREST_WORKFLOW.md) at /workspace/hunter/interests uses the current Hunter identity and links to existing privacy controls.
