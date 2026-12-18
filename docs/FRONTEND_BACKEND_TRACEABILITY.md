# F17 adapter migration matrix

BP01, BP15 and BP39. The [source index](F17_SOURCE_INDEX.md) captures all current service signatures and source paths, including route groups, loading and error files, models, mock providers and presentation helpers. Join the operation IDs to the [endpoint catalog](API_ENDPOINT_CATALOG.md) and the canonical operation extensions x-service-methods, x-policy and x-transaction. The existing [route inventory](CUMULATIVE_MILESTONE_VERIFICATION.md) and [persistence inventory](LOCAL_PERSISTENCE_COMPATIBILITY.md) remain authoritative for the demo. These keys are browser-local. Never copy historical sample data or treat any of them as credential stores.

## Per-operation adapter rules

The following defaults apply to every mapped method. Read the body and path fields from the corresponding OpenAPI operation. Translate route keys through server-provided key-to-ID links, preserve immutable keys in URLs, forward the captured version only as a precondition, strip actor, outcome, scenario and derived fields. Map UUIDs to branded IDs, ISO dates to domain timestamps and integer amounts to Money. Validate responses at runtime before mapping. Unknown statuses disable actions. A synchronous read becomes an async query with loading, error, empty and ready states. A void local mutation becomes an awaited command, invalidation and authorized reread. Never fabricate missing fields for a dashboard. The split operations below form a join plan, not a mandate to invoke every command.

Use [problem/status rules](API_ARCHITECTURE.md) for every remote row. Session, publication, tenant, finance, account and notification responses use private no-store. In-memory query keys include subject, active role, tenant, scope revision and normalized parameters. Abort and purge on change. Only public non-personalized catalog content can use conditional caching by edition or ETag. Refresh before every action. Retry reads only on transient transport errors with a bounded delay. A POST repeats only under identical command key and body when safe, never automatically retry auth or financial uncertainty. All local rows remain local, with no HTTP retry, cache sharing or server authority.

|Service and present behavior|Transformation, response assembly and gap|
|---|---|
|PreviewService, build label|Keep preview text and feature disclosures local. Motion, themes, navigation, chart geometry, filters, PDF printing, dialogs and design gallery remain client responsibilities.|
|IdentityService, demo selector and onboarding|Replace demo persona with authorize and callback. Register becomes verified first login followed by onboarding. Map incomplete and restricted states from server, remove scenario controls. Complete and role switch refetch grants. Never trust a client complete flag or account key.|
|SettingsService, account form and simulated connection|Split identity edits, publication, recruiter choice and channel changes. Link via fresh OAuth proof or unlink under reauthentication. Read back each mutation. Keep export and deletion previews explicitly disabled until approved.|
|MarketplaceService, local catalog and URL|Convert major-unit filters to minor, size to limit, query options to filter grammar. Compute pages from total. Resolve opportunity kind before detail. Guest saved/recent keys stay local. Never mix requested amounts with funded reward.|
|LibraryService, device collections|For members PUT-like replacement is POST saveLibrary using prior ETag. Normalize saved keys and cap recent at ten. Keep guest layout device-only. No silent import.|
|WorkflowService, ordered local event log|Map decimal reward string by exact cent parser, map mode to zero open, one exclusive or 2–5 limited slots. Save incomplete fields separately. Bind acceptedVersion to edition. Replace local consent, receipt and lifecycle with scoped projections. Join opportunity, eligibility, work and latest revision for detail. Queue offer and expiry are server jobs.|
|HunterService, participation dashboard|Join work, attempts, history and library. Generate recommendations from authorized catalog and current preferences. Preview validates syntax only. Map reference and previous to canonical PR and revision IDs. For manage resolve claim to bounty then send action. Remove and clearRecent operate on latest library version.|
|FunderService, portfolio and previews|Join own projects, drafts, proposals, requests from browse and transaction history. No organization inference. Keep request previews nonbinding, compute chart period locally. Preserve missing historical links.|
|MaintainerService, repository inbox|Resolve selected repository in governance, target proposal to decideConsent or attempt to review. Translate change request, rejection and acceptance enums. Never forward local authority. Reload after a stale revision.|
|AdminService, independent simulated operator|Replace result flags with isolated identity proof. Area to report with targetId, stamp to ETag. Route confirmations by capability to inspect, acknowledge or reserve. Derive charts from allowed rows. No ordinary user cookie fallback.|
|ProfileService, owner projection and Passport|Owner edits split preferences from discoverability. Save revocations before less restrictive changes and require a separate affirmative grant after publication. Redacted public DTOs omit disabled dimensions. Snapshot calls passport for public reads, owner preview derives from owner data.|
|LearningService, edition event replay|Join catalogue, progress, library and browse. Route challenge saves to saveLibrary, other begin/enroll/complete/save/start/quiz to learn, grade/draft to assess, submit to practice. Group by parent IDs and pin edition. Grade and eligibility are read-only.|
|CompanyService, simulated tenant and recruitment|Select only from seats. Owner profile maps to editCompany. Save, compare and collection actions map to shortlist, interest send to send, lifecycle to advance. Accepted/declined are recipient-only respond operations. Recheck candidate projection after each action.|
|NotificationService, in-app event projection|Map flags to mark, preferences to preferences. Read all binds current inbox watermark. Re-fetch unread count. Resolve destination on click, never store privileged URLs.|

Before cutover supplement typed DTOs with parity fixtures for full detail analytics, notification copy, assessment drafts, repository projections, public history and organization collections. Final provider response fields, admin step-up format and historic alias migration remain gates. A mapped responsibility does not imply a drop-in wire replacement.

## Migration

### Audit of local exceptions

All 18 current members remain available in mock mode. “Local” identifies a UI responsibility preserved at cutover. “Retire” identifies a demo mechanism excluded from the real adapter. “Split” preserves the client part while transferring authority. Enforce every listed backend responsibility even if the browser skips the helper.

|Member|Responsibility and classification rationale|Migration owner and authority|
|---|---|---|
|Identity.capture|Split. Capture UI context to discard stale responses.|B02 session validation at command time, B16 abort stale requests.|
|Identity.subscribe|Split. Notify local listeners of account changes.|B02 revoke server sessions. B16 re-fetch session after cross-tab changes.|
|Identity.hasRegistration|Retire. Device account probe discloses presence.|B02 authenticated session and onboarding replace enumeration.|
|Identity.expire|Retire. Simulated expiry control.|B02 authoritative clock, expiry and 401.|
|Identity.restore|Retire. Restore local demo session.|B02 fresh OAuth and session retrieval. Never trust stored grants.|
|Identity.scenario|Retire. Select demo participant.|B02 authenticated principal and granted role switch. B16 remove production switches.|
|Admin.operators|Retire. Lists demo identities.|B03 staff gateway, challenge and permission lookup replace chooser.|
|Marketplace.categories|Local. Stable display keys.|B09 browse validates category and private collection access.|
|Marketplace.options|Split. Local filter labels and choices.|B09 supply authorized facets, enforce field allowlist and query bounds.|
|Preview.getMilestone|Local. Static sample branding only.|B16 keep build metadata separate from authoritative health.|
|Funder.preview|Retire. Nonbinding local refund or dispute rehearsal.|B12 requires separately authorized commands before any binding request. Never translate preview into a payment.|
|Funder.period|Local. Select chart interval.|B16 local preference only. B12 scope portfolio and history before aggregation.|
|Hunter.period|Local. Select chart interval.|B16 local preference only. B10 and B12 authorize work and history.|
|Hunter.preview|Split. Display input and PR hints.|B11 submit independently verifies ownership, head and checks.|
|Maintainer.preference|Local. Remember current filter, no grant.|B05 list authorized repositories. B16 discard invalid selection.|
|Maintainer.select|Split. Change view only.|B05 and B11 revalidate repository permission on reads and review.|
|Workflow.validate|Split. Inline creation errors.|B07 and B08 repeat spec, reward, version, consent and funding guards.|
|Workflow.needsRecovery|Split. Detect damaged device history and inhibit writes.|B01 receipts and transaction recovery. B16 isolate damaged local data. No import as trusted history.|

Use a validated server deployment profile and explicit adapter registry. Default deterministic mock only in local/test. Production startup must reject mock mode, missing API origin, fixture identities and privileged switches. Type generation belongs in a separate transport package, diff against pinned OpenAPI and keep domain types independent. Migrate read slices before writes per [graph](../architecture/diagrams/20-migration.mmd). Compare only synthetic fixtures. Migrate writes under one owner per aggregate. Never shadow-submit. Roll back UI to read-only on real-data failure. Development fallback requires explicit restart in a separate origin with clean storage. No automatic conversion of browser records. Corrupt legacy state stays isolated and exportable only under existing recovery controls.
