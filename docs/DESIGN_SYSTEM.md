# MergeBase interface guide · F03

## F15 · Shared foundations

Use [the revised palette and typography](PREMIUM_VISUAL_DESIGN_SYSTEM.md) alongside [responsive behaviour](RESPONSIVE_EXPERIENCE_ARCHITECTURE.md). Shared controls provide press feedback, form focus, table hover and a finite loading treatment. Keep domain styles scoped. Continue using Geist Variable and JetBrains Mono Variable.

## Marketplace components

OpportunityCard uses category-specific metadata, shared money, deadline and tag primitives, a separate bookmark control and a title-triggered summary. The shared Dialog accepts an optional onOpenChange callback. Filters reuse native checkboxes and disclosure controls in a desktop sidebar and mobile sheet. Use the marketplace styles for these compositions. Keep layout interpolation tied to view changes, with stable record keys and reduced motion. See [marketplace frontend](MARKETPLACE_FRONTEND.md).

## Approved direction after F01

Future public pages may use cinematic, animation-rich storytelling and interactive demonstrations. Keep the story readable with motion disabled and keep primary actions accessible throughout. Scope advanced effects to the marketing experience so their runtime cost stays out of shared application controls.

Product interfaces should prioritize usability, performance and accessibility. Use refined micro-interactions to communicate focus, progress and changes of state. Preserve keyboard control and avoid delaying input or shifting content. See [Design guidelines](DESIGN_GUIDELINES.md) for the approved references.

## Start with a user task

Choose Public Shell for open content or Application for a workspace. Keep a single clear page heading. Put important actions beside it and align dense information in rows. Reserve emerald for actions, focus and selected items. Pair every state with text. Keep verification, practice, reputation and funding distinct. No status label grants eligibility.

The provisional Logo draws three paths meeting at one stem. The geometry lives in config/brand.ts and feeds the SVG icon route and the currentColor wordmark. Use compact for navigation, icon when the surrounding context provides identity, and mono for single-ink surfaces. Leave clear space around the mark and retain its aspect ratio.

## Tokens and appearance

Edit src/styles/globals.css for tokens and controls.css for shared interaction styles. Use Tailwind semantic utilities or the corresponding custom properties. Map background to the canvas, surface to panels, elevated to overlays and secondary actions, and muted to inset areas. Use border for decoration and input for control boundaries. Use primary-foreground on primary, danger-foreground on danger, and the status colours for text on neutral surfaces. Ring, hover, active, selection, overlay and disabled have separate roles.

Dark is the first visit default. Themes uses next-themes to set data-theme on html before hydration. The mergebase-theme local storage entry holds dark, light or system. System follows media query changes. Only the root attribute mismatch is suppressed. The picker reserves its dimensions and reads the selected state after hydration. Do not branch server markup on browser preferences. Storage restrictions can prevent persistence.

Contrast adjustments from the provisional palette include dark secondary #aaaab4, muted #9999a4, input #74747e and border #2b2b30. Dark success, warning, error and information use #4ade80, #fbbf24, #ff8585 and #75afff. Light muted is #60606a, input #85858f and border #dedee4. Light statuses use #126732, #92400e, #b91c1c and #1d4ed8. Destructive fills use #b91c1c with white text. Recheck contrast on new backgrounds.

## Hierarchy and layout

Use display sparingly, page-title for h1, section-title for h2 and card-title for h3. Use body-text for prose, secondary for supporting information, small and label for controls, caption for hints, meta and code for technical text. Amount and table numerals are tabular.

F02 replaces the provisional system fonts with Geist and JetBrains Mono. The root layout registers the Latin variable WOFF2 files with next/font/local. The CSS variables --geist and --jetbrains feed --font-sans and --font-mono. Both font packages carry the SIL Open Font License 1.1. The sans face preloads. The mono face loads on demand. Additional scripts may use system fallbacks.

## Public motion

Use features/landing/landing.css for public timing and layouts. The hero entrance takes 680ms with 110ms stagger increments. Connection signals and node pulses finish after a short sequence. The closing illustration, section entrances, connector lines and career chart use CSS view timelines where supported. Desktop parallax is limited to the illustration. Static content remains readable without these effects. Reduced motion turns off CSS animation and Motion respects the user preference.

Use Motion, Slide and Indicator from the landing feature for interactive panel transitions and selection movement. Keep public animations out of shared form controls. Navigation and the FAQ use native anchors and details. Public navigation points to explanatory sections. Only the local F05 demonstration is available.

Use 4px increments. Row wraps related controls, stack spaces vertical groups, tiles creates adaptive columns and wrap caps content at 1200px. Panel padding is 20px and control radius 8px. Follow Tailwind defaults at sm 640, md 768, lg 1024 and xl 1280. The workspace rail changes from a drawer to 248px or 64px at md. Public destinations expand at lg. Headers use 64px or 72px minimum height. Keep tables in their focusable scroll region. Allow labels and toolbars to wrap. Reserve elevation for overlays. Sticky, modal and floating layers use 10, 40 and 50.

## Component map

- ui/core provides Button with size, variant, loading and disabled props, IconButton with required label, ButtonGroup, LinkAction, Card, Badge, Avatar and AvatarGroup, Separator, Skeleton, Progress, Breadcrumb, ScrollArea, Table, Pagination, Alert, Feedback and LoadingIndicator. Use an anchor for navigation. Supply a retry handler only for recoverable errors.
- ui/forms provides Field, Label, Input, Textarea, Select, Checkbox, RadioGroup, Switch, SearchInput and PasswordInput. Spread Field's render argument on the real input so label, hint and validation stay connected. Keep validation policy in the feature.
- ui/interactive provides Dialog including sheet mode, AlertDialog, Dropdown, Popover, Tooltip, Tabs, Accordion, CommandPalette and Toast. Supply one focusable trigger and a concise title. Commands filter by text and use Tab and Enter. Keep destructive confirmation explicit. Never put essential instructions only in a tooltip.
- shared/domain provides BountyCard, reward and currency, funding, mode, difficulty, claim and deadline labels, tags, repository identity, trust, metadata, activity and issue reference, developer identity, level, verified contribution, achievement, transaction status, sandbox and payment presentation. Supply actual state from services. A missing reputation level renders Unrated. formatMoney uses integer decomposition and en-US formatting with currency-specific precision. Deadlines show UTC.
- shared/dashboard provides PageHeader, SectionHeader, MetricCard, FilterToolbar, SearchFilters and DataTable. Supply stable row keys, named columns and a caption. Expose empty, loading, denied, success and retry states where meaningful.

## Verification and limits

Use /design-system and /design-system/application in development. Samples are fictional. Test keyboard traversal, Escape and restored focus, narrow layouts, both themes, legible amounts, wrapping and error announcements. Motion uses 120ms feedback, 180ms overlays and 240ms layout transitions. Reduced motion disables animations and transitions. Use the shared easing and avoid new animation dependencies.

See README for test commands and DEVELOPMENT_STATUS.md for coverage. Chrome and axe cover a subset of accessibility. Repeat with screen readers, other engines, zoom and physical touch devices before release. The brand awaits approval and the examples have no persistence beyond theme preference. Add new primitives and their state examples together, keeping product data outside the library.

## F04 workflow components

Use the shared Shell, Badge, Button, Dialog and AlertDialog with Specification, Repo, Diagram, Participation, Editor and Price. The technical branch diagram supplements text counts. Keep currency and reward static while the breakdown changes. Step progress exposes numeric semantics. Field errors reference inputs and the error summary restores focus. Respect reduced motion for every transition.

## F05 identity components

Use Frame and Hero for local demo entry. Circuit and RoleArt are decorative SVGs backed by descriptive text. Profile and Preview separate self-reported details from verification. AccountMenu reuses Avatar, shared initials and the accessible Dropdown in both shells. Roles and skills use pressed buttons. Preferences reuses ThemePicker and the marketplace adapter. Use descriptive stage headings, labelled progress, inline field errors and reduced-motion fallbacks.

## Hunter components

Application navigation supports optional section labels and active links. The Hunter feature composes Head, Empty, Records, Actions, Results, Chart, Calendar, Timeline, Reputation and Recommendations. Scoped surfaces use existing tokens and typography. The earnings chart includes an accessible slider and payout table. Technology bars expose counts. Calendar buttons provide UTC dates and a textual breakdown.

## F07 Funder dashboard

Funder reuses the Application sidebar, account menu, shared chart, metric bars and workspace typography. Pair the allocation arc with visible reward and fee figures. Keep simulated status visible on receipts and printed reports in both themes.

## F08 Maintainer dashboard

Maintainer uses Application, workspace panes, compact status tags, F06 bars, review tickets and a decorative branch diagram. Keep text labels for pending, failed, skipped and unavailable evidence. Use native controls, inline confirmation and stacking at narrow widths.

## F09 administration

The operations shell uses Geist for labels, mono references, semantic surface tokens, responsive record grids and labelled count bars. Motion is finite and honors reduced motion. The access illustration is decorative. See [administration](ADMINISTRATION_DASHBOARD.md).

## F10 developer identity

The profile surface reuses theme tokens, Geist, JetBrains Mono and application primitives. A six-position orbital illustration accompanies focusable dimension buttons. Activity cells include accessible UTC date and count names. The passport print layout removes navigation and ornamental SVG.

## F11 learning and practice

The learning feature uses existing surface, text, border, primary, Geist and mono tokens. Native disclosures, labelled progress elements and a seven-column UTC activity grid complement the decorative SVG. The practice label remains explicitly unpaid. See [learning architecture](LEARNING_CENTRE_ARCHITECTURE.md).

## F12 · Company and Talent

The Company surfaces use Geist, mono provenance labels, the semantic emerald palette, responsive container grids, native meters with explicit values and a focusable comparison region. Shared application navigation and account controls remain canonical.

## F13 · Notifications and settings

Notification rows pair provenance and relative time with explicit read labels. A numeric bell badge shares its value with the accessible name. Active and archived states have textual actions. Settings cards use responsive container queries and the existing theme tokens.

## F15 final audit

The shared mb-rise definition now owns the vertical entrance across route chunks. Keep its text at normal opacity. Use --slow and --ease for the single EmptyTrace entrance. Critical screen state remains independent of completion events.
