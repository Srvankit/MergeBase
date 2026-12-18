# Frontend ownership

## F16 · Response policy · Product-owner accepted and finalized locally within the frontend simulation scope

The Next configuration applies document and asset headers across paths. The production smoke test verifies home and marketplace responses. The [browser boundary](FRONTEND_SECURITY_BOUNDARIES.md) and [server requirements](BACKEND_SECURITY_REQUIREMENTS.md) distinguish response policy from domain authorization. Provider ownership and persistence formats remain unchanged.

## F15 · Presentation boundaries

Network renders static SVG. Checkpoints owns only the selected sample index. Shell receives a typed public section and marketplace selection follows the existing URL query. EmptyTrace is independent of data. Hunter and Funder share plot geometry and keyboard inspection. Profile and company views consume current authorized projections. No changes to service contracts, identity, ownership, canonical references, storage schemas or recovery rules.

See [motion](MOTION_DESIGN_ARCHITECTURE.md), [visualization](DATA_VISUALIZATION_GUIDELINES.md) and [animation performance](ANIMATION_PERFORMANCE_GUIDELINES.md).

## Marketplace

The public /marketplace page shares Shell and loads the marketplace client behind a skeleton. See [Marketplace frontend](MARKETPLACE_FRONTEND.md) for the URL schema and component map. The browser URL is the committed query. A useSyncExternalStore subscription reads location.search on history writes and popstate. Only the typed search draft and unsubmitted reward bounds are transient. The controller discards obsolete service responses. The library adapter persists only IDs and the view preference.

The public Discover and Bounties links select marketplace categories. Landing page CTAs open the catalog. Quick preview retains the original in-page demo. Other navigation targets return to landing sections. Design system routes remain internal.

The root layout sets metadata and theme support. The homepage owns the public Shell with its optional auth slot. Application accepts caller-selected navigation, account actions, commands and notifications. Role configuration is presentation only. Enforce authorization independently in future services.

Development routes call notFound outside development. The preview feature supplies typed sample reads and isolated interactive examples. Keep feature fixtures out of shared components. UI primitives use native controls and Radix through local shadcn-style wrappers. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the component map and testing expectations.

App Router owns pages and metadata. Prefer server rendering. Add small client islands for interactions. Use @/ for src imports. The layout shell owns shared framing. Reserve components/ui for shadcn primitives and components/shared for reusable compositions. Keep business decisions in features.

The static homepage composes features/landing. Its data module reads the typed sample provider alongside the existing preview milestone service. The fixtures live in mocks/preview.ts. Public navigation and footer links live in config/public.ts. Keep future API adapters behind service contracts.

Landing content and workflow steps live in content.ts. Server components in art, heading and story render the illustrations, headings and narratives. The interactive module owns local filter, competition and lesson state. The motion boundary passes server-rendered children through to the page. Its dynamic import defers layout features until a preview approaches the viewport. No live requests, accounts, claims or money operations are involved.

The home route supplies title, description and Open Graph text without assuming a deployment origin. Both design-system pages inherit noindex and nofollow and keep the production 404 guard. Recheck the public anchors and production restrictions when adding routes.

Use types/domain.ts for draft read models, config for branding and environment, styles/globals.css for tokens and lib for small cross-feature utilities. Reserve hooks for shared client behaviour, constants for stable shared values and public for static assets. Keep numerical policy in versioned configuration. Add loading, empty, error and success handling when a provider introduces those outcomes.

PREVIEW_LABEL is optional public display copy read on the server during static generation. Never use it for secrets. Rebuild after changing it. Keep private credentials out of client imports and NEXT_PUBLIC variables.

## F04 workflows

The (workflows) route group reuses the public Shell and scopes shared CSS to the workflow composition. Client screens in features/workflows hydrate device-local data after mount. Editor and studio own transient fields. The service owns validated changes and marketplace projections. See [opportunity details](BOUNTY_DETAIL_FRONTEND.md), [creation](BOUNTY_CREATION_WORKFLOW.md) and [participation](MOCK_PARTICIPATION_WORKFLOWS.md).

The workflow provider replays local commands under current policy, validates drafts, drops duplicate draft IDs and ignores invalid commands. Reload is best-effort. No browser data can authenticate an actor. Cross-tab writes can overwrite one another. Missing local IDs render an in-page state without an HTTP 404 response. Production latency and field performance remain unverified.

## F05 identity

The (identity) route group owns eight routes, metadata, retry and scoped styles. The public Shell and Application share AccountMenu. SessionSync handles session changes and page restoration and unregisters both listeners on unmount. Deferred writes check session freshness independently of navigation and React cleanup. The client adapter subscribes to a single typed provider and renders a loading snapshot on the server. See [authentication routes](AUTHENTICATION_FRONTEND.md), [adaptive setup](ONBOARDING_WORKFLOW.md) and [access boundaries](IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F06 Hunter workspace

One App Router catch-all renders the existing Application shell with grouped navigation, contextual actions and an active route. HunterService supplies a scoped snapshot. The dashboard refreshes it after local commands. Chart inspection, calendar selection and list filters remain local component state. The shared identity subscription, session capture and F04 event log retain ownership of session and workflow state. See [Hunter architecture](HUNTER_DASHBOARD.md).

## F07 Funder dashboard

The [Funder workspace](FUNDER_DASHBOARD.md) uses one optional catch-all below /workspace/funder. The board resolves allowed suffixes and account-local details, composes Application and passes a typed snapshot to project, ledger and analytics views. Pure financial projections live in features/funder/finance.ts.

## F08 Maintainer dashboard

The [Maintainer dashboard](MAINTAINER_DASHBOARD.md) uses the Application shell and a scoped optional catch-all. Directory, inspection and analytics consume one repository projection. The governance adapter references the shared F04 event stream, F05 identity, F06 attempts and F07 participant projections.

## F09 administration

The /admin catch-all reuses Application and the existing theme, command, chart and dialog primitives. AdminService produces capability-scoped rows from a replay snapshot, with local filtering and ten records per page. See [routes](ADMINISTRATION_DASHBOARD.md).

The administration overview distinguishes current claims from historical financial records. Reconciliation displays missing historical decision references separately from aggregate arithmetic. The production entry gate is independent of participant login.

## F10 developer identity

ProfileService composes current identity and validated workflow replay. The public Shell receives scoped cards and neutral navigation. Hunter pages use the existing Application shell. [Profile architecture](DEVELOPER_PROFILE_ARCHITECTURE.md) describes routing, animation and accessibility.

## F11 learning and practice

The learning feature composes the existing Shell and Application around public content and a role-protected workspace. Typed actions and local event replay keep the learning state independent of contribution workflows. See [learning architecture](LEARNING_CENTRE_ARCHITECTURE.md).

The dashboard uses shared pure functions for the UTC calendar window and submitted-attempt statistics. Public content remains separate from the browser-local private view. Authentication redirects revalidate the active Learner before resuming an account result.

## F12 · Company and Talent

The [Company workspace](COMPANY_WORKSPACE_ARCHITECTURE.md) composes existing shells and F05 sessions with a mock company provider. Public pages never receive recruiter inventory. Protected views reproject from F10 and F11.

## F13 · Notifications and settings

Account workspaces share the [notification provider](NOTIFICATION_ENGINE_ARCHITECTURE.md) and [settings routes](SETTINGS_CENTRE_ARCHITECTURE.md). Public, design preview and administrative surfaces retain their existing boundaries.

## F14 · Integration

Pure helpers in frontend/src/features/integration/references.ts resolve account IDs, participant tokens, sponsorship and repository aliases. Fixture integrity scans run outside render paths. Existing providers retain their own write boundaries. The [domain matrix](DOMAIN_SOURCE_OF_TRUTH_MATRIX.md) lists consumers and [persistence](LOCAL_PERSISTENCE_COMPATIBILITY.md) documents recovery.

The workflow studio and participation detail consume the provider recovery flag. Invalid history retains its original bytes. The fresh browser test starts with only identities and drives lifecycle commands through existing controls. See [demonstration boundaries](PLATFORM_DEMONSTRATION_GUIDE.md).

## F15 final audit

The F15 audit changed presentation and browser tests only. A component-local ref holds the pending preview observer until intersection or unmount. The ten-stage sample has no provider, write command or storage dependency. Cross-tab session changes remove the Funder chart in the new regression.
