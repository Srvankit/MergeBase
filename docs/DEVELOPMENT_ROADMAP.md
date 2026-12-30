# Delivery plan

## Current checkpoint

[Frontend](F17_BACKEND_PREPARATION_REPORT.md) 18/18 complete. [Backend](BACKEND_DEVELOPMENT_ROADMAP.md) 17/17 prior milestones complete. All 36 milestones are implemented. [PR #49](https://github.com/Srvankit/MergeBase/pull/49) integrated the accepted B17 candidate into develop. The feature, pull request and develop checks passed. See the [hosted evidence](B17_VERIFICATION.md#hosted-integration-evidence) and [current branch comparison](https://github.com/Srvankit/MergeBase/compare/main...develop). At the develop checkpoint, main integration was pending. Engineering, deployment and public-launch qualification remain withheld. Financial processing is simulation-only. See [CP10 acceptance](B17_PRODUCT_OWNER_ACCEPTANCE.md). Only count 36 integrated milestones after both required merges and history verification. Earlier plans below are historical.

## F15 review and proposed F16 audit order

F15 evidence is in the [transformation report](F15_VISUAL_TRANSFORMATION_REPORT.md). The following inventory records the earlier plan.

1. P0 · Trace service contracts and canonical records across each authorization boundary. Recheck repository grants, administrative sessions, owner and organization isolation, privacy revocation, exports and notification projections.
2. P0 · Reconcile every financial state and scope. Review stale writes, duplicate effects, damaged persistence and backend requirements for server authorization, idempotency, transactions and recovery.
3. P1 · Review dependency security, ignored installation hooks, lockfile reproducibility, bundled runtime portability, production restrictions and build output.
4. P1 · Test assistive technology, zoom, high contrast, Firefox, Safari and real touch devices. Profile CPU, memory, offscreen animation and layout on production-like hardware.
5. P2 · Review component boundaries and overlapping feature styles. Check browser timing reliability, fixture isolation, handoff to server adapters and repeatable visual evidence generation.

## FRONTEND DEVELOPMENT ROADMAP

Approved sequence. F05 engineering is finalized locally. F06 engineering is finalized locally. F07 engineering is finalized locally. F08 engineering is finalized locally. F09 engineering is finalized locally. F10 engineering is finalized locally. F11 engineering is finalized locally. F12 requires separate authorization.

F00 — Project initialization and engineering standards.

F01 — Premium design system and application layout.

F02 — Landing page and public website.

F03 — Bounty marketplace.

F04 — Bounty details and creation workflows.

F05 — Authentication and onboarding interfaces.

F06 — Hunter dashboard. Includes the opportunity recommendations carousel deferred from F03.

F07 — Funder dashboard.

F08 — Maintainer dashboard.

F09 — Administration dashboard.

F10 — Developer profiles and reputation.

F11 — Learning centre and practice arena.

F12 — Company and talent marketplace.

F13 — Notifications and settings.

F14 — Complete mock workflow integration.

F15 — UI refinement and responsiveness.

F16 — Frontend testing and audit.

F17 — Backend integration preparation.

Backend implementation will follow as a separate milestone series.

## F12 · Company and Talent

Company and Talent engineering is finalized locally. Notifications, historical sponsorship reconciliation and production enforcement remain future work.

## F13 · Notifications and settings

Notifications and settings engineering is finalized locally. F14 engineering is finalized locally. The F15 backlog remains a proposal.

### F14 readiness inventory

- Reconcile historical personal sponsors, organization funding owners and contribution authors with immutable shared account, organization and repository references. Audit inconsistent fixtures and legacy persistence before migrating identifiers.
- Reconcile historical financial records against authoritative payout and refund histories when available. Preserve the distinction between authorization and execution. Winner selection, dispute outcomes and refund policy still require approval.
- Inventory notification source gaps, align independent lifecycle clocks and reconcile evidence behind reputation. Define idempotency, revocation and compatibility for older records before cross-module synchronization. See the [F14 dispositions](UNIFIED_MOCK_DATA_ARCHITECTURE.md).

## F15 visual review inventory

These are proposed priorities for later approval. F14 keeps the current visual system.

1. Prioritize the small-screen journey. Public navigation, marketplace filters, bounty specifications and workspace sidebars use different navigation patterns. Review back links, mobile drawer reach, persistent actions and long metadata wrapping. Keep status text visible alongside color.
2. Improve hierarchy and spacing in Hunter, Funder, Maintainer and administration. The recurring strip of metrics, dark cards and dense administrative tables can obscure the next action. Align amounts, date labels, comparison headings and empty-state guidance. Preserve distinct financial scopes.
3. Bring authentication and onboarding step spacing, form labels and focus cues into alignment with the notification filters, settings panels and confirmation dialogs. Review small monospace metadata and secondary text readability in both themes.
4. Differentiate Learning Centre, Learner and Practice Arena layouts. Their repeated grid motif and card structure could better communicate the transition from instruction to hands-on evidence. Review progress and empty histories.
5. Review reputation and Passport evidence density, print rhythm and unrated states. Business, Company and Talent reuse similar hero artwork and dashboard cards. Prioritize clearer candidate consent, evidence context and organization transitions.
6. Explore an original landing-page sequence following one issue through review and learning. Coordinate public motion, dashboard entrances and reduced-motion alternatives without adding motion to critical decisions.

### Prioritized F15 review backlog

These design observations are proposals for review. P0 addresses task completion and accessibility, P1 improves comprehension and P2 covers optional storytelling. Each row pairs current concerns with a candidate change. Validate keyboard access, reduced motion, contrast, text zoom and 320 px layouts before acceptance.

| Priority and area | Typography and space | Hierarchy and repeated layout | Motion and accessibility | Mobile refinement |
| --- | --- | --- | --- | --- |
| P0 · Mobile navigation | Compact labels and crowded rows | Repeated drawer links bury the active route | Coordinate transitions and restore focus on close | Group by task and keep the active location visible |
| P0 · Shared design system | Small metadata and uneven card padding | Repeated badges compete with headings | Standardize focus rings, motion tokens and reduced-motion fallback | Set touch spacing and text wrapping for all controls |
| P0 · Bounty details | Dense specification text and long sections | Reward and claim eligibility compete across panels | Announce disabled reasons without relying on animation | Keep claim prerequisites adjacent to the action |
| P0 · Administration | Small numeric labels and tight evidence rows | Similar tables obscure exceptions | Announce status changes and preserve focus in confirmations | Stack labelled financial amounts with aligned digits |
| P0 · Funder | Mixed amount scales and crowded chart keys | Gross, fees and payout cards look interchangeable | Pair interactive allocation graphics with accessible totals | Keep scope labels next to each amount |
| P0 · Maintainer | Dense revision notes and compact controls | Similar panels hide the current revision | Focus new review state and avoid animated diff shifts | Put revision comparison before the decision |
| P0 · Settings | Small helper text and uneven form gaps | Equal-weight cards obscure sensitive changes | Keep dialog focus and limit motion during confirmation | Group related switches with visible save feedback |
| P1 · Public navigation | Compact links and uneven action spacing | Repeated account actions dilute route context | Unify menu entrance and keyboard dismissal | Prioritize discovery and sign-in in narrow headers |
| P1 · Marketplace | Small filter counts and packed metadata | Repeated cards hide opportunity type | Announce filter changes and avoid animated list jumps | Expose active filters above results |
| P1 · Authentication | Tight helper text beside actor choices | Similar action rows obscure simulation scope | Keep errors in reading order during transitions | Separate demo choice from primary account actions |
| P1 · Onboarding | Long option labels with inconsistent gaps | Repeated grids bury progress | Move focus to the next heading and reduce slide motion | Keep current step and back action visible |
| P1 · Hunter | Small secondary labels and compact statistics | Similar panels compete with the next task | Pair carousel motion with named keyboard controls | Lead with active work and deadlines |
| P1 · Reputation | Dense dimension labels and uneven chart margins | Repeated metrics obscure missing evidence | Add accessible alternatives to an interactive evidence chart | Put the unrated explanation before the graphic |
| P1 · Contribution Passport | Tight metadata and print breaks | Repeated evidence rows need stronger chronology | Offer static SVG evidence markers with text equivalents | Keep export scope and visibility readable at small widths |
| P1 · Company | Small counts and sparse zero-state panels | Repeated metrics hide seat restrictions | Announce organization changes without moving focus unexpectedly | Surface current tenant above every restricted action |
| P1 · Talent | Long skill tags and dense comparison rows | Similar cards blur evidence and self-report | Respect reduced motion when updating candidate lists | Make comparisons linear and consent status explicit |
| P1 · Notifications | Tight timestamps and list gaps | Repeated summaries obscure urgent actions | Keep badge changes accessible without repeated animation | Collapse filters with visible active counts |
| P2 · Landing | Long vertical rhythm and variable headline scale | Repeated sections could follow one contribution | Original SVG issue-to-review sequence with a static alternative | Shorten the sequence and avoid scroll capture |
| P2 · Learning Centre | Similar headings and compact module lists | Repeated hero grid competes with progress | Explore an accessible interactive path map with a list fallback | Lead with the next incomplete lesson |
| P2 · Practice Arena | Dense task instructions and editor spacing | Repeated learning cards obscure unpaid scope | Use restrained feedback and announce assessment status | Keep instructions visible beside the response on narrow screens |

## F15 final audit

F16 planning only. Confirmed F15 defects involving duplicate animation names, observer lifecycle and zero-axis labels were corrected. P0 risks to verify include input validation, unsafe rendering, stale authorization, audit attribution and error handling during recovery. P1 unverified areas include production configuration, dependency advisories, bundle optimization and browser compatibility. The priority order above remains in force. No F16 execution is authorized.
