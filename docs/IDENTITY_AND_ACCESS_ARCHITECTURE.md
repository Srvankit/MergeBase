# Identity and access architecture · F05

## Boundaries

The identity contract extends the typed User ID and GitHubAccount models. IdentityService supplies snapshots, subscriptions, registration, fixture start, profile and progress persistence, completion, active role changes, GitHub preview, expiration, restore and sign-out. IdentityError distinguishes input, access, conflict and storage failures. The React binding uses useSyncExternalStore with a loading server snapshot. No global state library was added.

The provider reconstructs immutable user IDs, account status, available roles, grants and verification from fixtures. Editable fields use an allowlisted schema. Ordinary interests are Hunter, Funder, Maintainer, Learner and Company. The active role must belong to the selection. No privileged role, payment authority, reputation score or repository control is derived from profile data.

The access function distinguishes public, session, completed and capability-dependent content. The workspace requires completion and the workspace capability. Incomplete and restricted sessions receive guidance. The public landing page, marketplace and detail routes remain accessible. F04 retains its signed-out sandbox. Signed-in creation requires a completed demo with the proposal capability.

Ada and Lin carry fixture participation capability. Studio is unverified. A restricted fixture and arbitrary F04 participant selection are development-only. The latter is available only when signed out. The provider checks the current identity against the requested actor on each mutation. Production rejects participation and hides scenario controls. Simulated GitHub connection and role switching have no effect on claim eligibility.

## Local isolation and compatibility

| Key | Contents |
| --- | --- |
| mergebase.session.v1 | Fixture key or expiration marker. Absent on sign-out. |
| mergebase.identity.v1.<fixture> | Validated progress, self-reported profile, preferences, workspace role and connection preview |
| mergebase.marketplace.v1 | Existing guest saved IDs, recent IDs and display mode |
| mergebase.marketplace.v1.<fixture> | Independent account collections and mode |
| mergebase.workflows.v1 | Existing event log and drafts with optional owner tags |
| mergebase-theme | Existing device-wide appearance |

An untagged F04 record remains guest-owned. No automatic guest import takes place. Drafts, receipts and claim history filter by immutable fixture scope. The guest participant named Ada differs from the signed-in Ada scope. Identity changes cannot replace someone else's draft or receipt. Queue entries from other scopes use generic labels. Published specifications omit private draft IDs. Public opportunities, capacity, one-active-bounty checks and pending or unknown funding safeguards remain shared in the same local catalog. The 20-draft cap is per browser store. Production writes retain existing development seat events without applying them. A snapshot comparison rejects stale workflow writes but cannot guarantee isolation across simultaneous transactions.

The identity service advances an in-memory generation on start, restore, sign-out and expiration. Deferred onboarding and draft saves check this generation and the stored account key before writing. An account switch and return in the same page invalidates earlier callbacks. Expired or invalid sessions cannot inherit guest drafts or receipts. Session changes in other tabs trigger reload. Storage checks catch a changed account before reload but cannot make a read and write atomic or detect every intermediate change in another tab.

## Future integration and limitations

Anyone with browser access can choose demo profiles or inspect and change local data. Storage checks support the walkthrough only. Invalid or outdated state can require restarting setup. No encryption, account synchronization, device revocation, server authority or trusted clock exists.

Spring Boot must independently establish identity, issue and revoke secure sessions, validate OAuth outcomes, bind immutable GitHub identifiers, verify organization and repository authority, enforce object ownership, check role grants, authorize every mutation and serialize capacity and funding operations. Replace synchronous mocks with asynchronous transport and validated responses. No real endpoints, OAuth permissions or recovery policies have been approved here.

Open product decisions include production session lifetime, recovery policy, account linking, guest-data migration, username uniqueness, data retention, profile visibility, server-side permissions and verification policies. Financial and competition decisions remain in [business rules](BUSINESS_RULES.md#unresolved-decisions).

## F06 Hunter scope

Hunter routes require a completed active Hunter session with workspace access. Participation requires the independent fixture capability and development gate. A captured session guards every Hunter operation. The selected period is stored per fixture. Session or role changes cannot give access to another profile’s submissions or financial history. Browser data remains untrusted.

The F06 audit exercises delayed revision confirmation during account changes and expiry. The captured session, current Hunter context, independent participant grant, seat ownership and latest revision are rechecked. The client cannot supply another owner as authority. Local checks remain simulation aids, not production security boundaries.

## F07 Funder dashboard

The Funder workspace requires an active Funder profile with workspace and proposal grants. Check the captured session again at the service boundary. Preferences use mergebase.funder.v1.{fixture}. Only Ada has example sponsorships. Other accounts see their own activity.

Switching to Hunter cannot authorize claims, queue entry or submissions against that identity's own confirmed F04 receipt. Authority follows the account across roles. Browser-local identity and storage checks only simulate access controls.

## F08 Maintainer dashboard

The Maintainer scope requires a completed, active workspace session with Maintainer selected. The provider separately checks explicit repository assignments and actor conflicts. Studio has none. Sign-in, connection state and role selection cannot grant repository authority.

F08 invalidates captured work on a completed profile's active role transition. Before consuming an open confirmation, recheck the persisted active role, session and workflow snapshot. A return to the previous role requires a new confirmation.

## F09 administration

Participant roles remain unchanged. A separate expiring challenge and fixed grants govern /admin in development. [Operator permissions](ADMINISTRATIVE_ACCESS_ARCHITECTURE.md) cannot be assigned through onboarding.

## F10 developer identity

A legacy visibility flag alone publishes nothing. The optional publication object and recruiter preference are validated separately. Public names and headlines are shared only after opt-in. [Profile visibility](PROFILE_PRIVACY_AND_VISIBILITY.md) describes field gates and invalid storage handling.

## F11 learning and practice

An onboarded Learner with an active workspace grant can manage learning. Switching to Hunter preserves the immutable owner and enables profile settings. F11 does not grant a paid capability through a learning preference or achievement. See [workspace](LEARNER_WORKSPACE.md).

A permitted learning URL alone grants no access. The sign-in and onboarding handoff recheck role, workspace grant and account prefix for learner results. Direct navigation still checks the current account-owned log.

## F12 · Company and Talent

Company role preference is independent of membership and user-entered organization text. See [provider-controlled demo seats](ORGANIZATION_IDENTITY_AND_ACCESS.md).

## F13 · Notifications and settings

Settings reuse the captured F05 session. The account editor accepts existing roles only. Publication requires active Hunter access via F10. Account switching invalidates prior service handles. See [preference ownership](ACCOUNT_PREFERENCES_AND_SYNCHRONIZATION.md).
