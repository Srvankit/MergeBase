# Contract status

F17 proposes [OpenAPI 3.1](../contracts/openapi/mergebase.json) for the future HTTP boundary. The [method index](F17_SOURCE_INDEX.md) and [mapping rules](FRONTEND_BACKEND_TRACEABILITY.md) distinguish it from the implemented local interfaces below.

## F03 marketplace read contract

MarketplaceService in frontend/src/services/contracts/marketplace.ts exposes category and filter metadata, browse(query, library) and summary(id). Results include discriminated items, the effective page and size, total pages, matching total, category counts, facet counts and an asOf UTC timestamp. Unknown IDs return undefined. The catalog has no mutation endpoint. Local membership is supplied to the mock read for saved and recent views.

Use [the marketplace contract notes](MARKETPLACE_FRONTEND.md) for filtering semantics. A future provider must validate DTOs, preserve stable ordering across pages and keep private collections scoped to the authorized account. Local library IDs cannot establish access rights. No HTTP routes have been finalized.

The homepage contract is PreviewService.getMilestone(), an asynchronous read returning immutable code and title strings. The fixture describes the development milestone. The F01 SampleProvider.read contract adds local showcase fixtures. Neither read contacts an external service.

Future REST base path is /api/v1. Validate external responses at the adapter boundary before constructing domain types. Preserve immutable GitHub IDs as strings, serialize timestamps in UTC with a trailing Z, and require safe integer minor units plus an explicit ISO 4217 currency code. Reject invalid or out-of-range amounts. Never infer settlement state from a merged pull request.

The states in types/domain.ts are independent draft vocabularies. Transition tables, endpoint paths, authorization scopes, pagination, error shapes, currency support, idempotency key scope and event ordering remain open. Agree these with backend owners before integration and capture them in OpenAPI.

## F04 simulated commands

WorkflowService in services/contracts/workflows.ts exposes catalog, sources, specification, lifecycle, eligibility, queue, participation, draft validation and storage, funding, receipt lookup and request creation. The local provider returns synchronous snapshots or throws WorkflowError with a machine-readable code. MarketplaceService retains its asynchronous shape. No REST endpoint exists.

A future adapter needs asynchronous command results, authenticated user and repository IDs, version and idempotency checks, server-side eligibility, offer ordering, transaction isolation and reconciliation. The client must never authorize real activation or settlement. See [creation](BOUNTY_CREATION_WORKFLOW.md) and [participation](MOCK_PARTICIPATION_WORKFLOWS.md).

Workflow policy v2 validates title length and current maintainer consent again before confirmation. A new attempt cannot reuse a receipt ID with changed terms. Pending and unknown receipts remain unresolved until external reconciliation is designed. The optional simulatedAt timestamp carries the per-bounty demonstration clock into marketplace deadlines. The Expired availability value closes new participation. Neither field confers authorization. See [business rules](BUSINESS_RULES.md#unresolved-decisions).

## F05 identity contract

IdentityService provides demo snapshots, subscription, fixture selection, registration, expiration, sign-out, allowed profile updates, setup completion, workspace switching, connection preview and workflow scope. The capture() method returns a local freshness check for deferred work. It conveys no authority. Queue responses exclude storage owner tags. IdentityError reports input, access, conflict or storage failures. Recovery is presentation only. An eventual server adapter must handle recovery initiation and validation independently, avoid account disclosure and never return credentials to this preview. No HTTP or OAuth contract is established. See [identity and access](IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F06 Hunter projections

HunterService.read returns work, catalog, library, recommendation reasons, activity, display period and simulation clock. preview validates input without mutation. submit returns the attempt identifier. manage performs a checked claim or queue command. remove, clearRecent and period update account preferences. WorkflowService.memberships returns scoped copies. WorkflowService.submit binds an attempt to an owned seat and repeats validation. Scope.hunter indicates current role context only. No API accepts a user ID as authority. Failures use WorkflowError. See [submission rules](CONTRIBUTION_SUBMISSION_WORKFLOW.md).

### F06 revision commands

A same-PR update includes previous (attempt ID) and updatedFrom (prior simulated commit ID). A replacement PR uses previous alone. The provider derives pullId, revisionId, attempt id and verificationId during validated event replay. No caller-supplied account or privileged result is accepted. See [revision identities](CONTRIBUTION_SUBMISSION_WORKFLOW.md#revision-identities).

## F07 Funder dashboard

WorkflowService.portfolio() returns owned receipts and sponsored listings with pseudonymous contribution history. FunderService.read() joins these with requests, drafts, preferences and examples into a Snapshot. Project references optional Payment and ReturnRecord data. Entry is a derived transaction. period(), remove() and preview() revalidate identity and storage before mutation. No payout, refund or winner command is exposed.

### F07 adapter boundary

FunderService is the UI port. Portfolio and Snapshot compose existing records. Project is an account-specific view over a source, specification and optional funded opportunity. Entry is a display row, including derived fee rows. ReturnRecord projects a refund reference, amount, status and event time. None is a second writable repository, issue, bounty, claim, submission, funding transaction, settlement or refund.

A REST adapter should resolve ownership server-side, return authorized DTOs keyed by immutable resource and event IDs, normalize UTC event times and integer money, and map them into these views. Keep private evidence out of participant results. The server must validate permissions and concurrency for every write. Preview markers confer no payment authority.

## F08 Maintainer dashboard

MaintainerService.read returns authorized repository views and recorded decisions. select and preference manage the analytics filter. decide takes the target, repository, version, decision type, summary, findings and confirmations. The provider derives identity and time. WorkflowService adds governance, propose, proposals and decide to its shared mock transaction log. Attempt supports optional decision attribution and provider job results. See [REST boundaries](REPOSITORY_GOVERNANCE_ARCHITECTURE.md).

F08 finalization adds optional ProviderEvidence on checks, required job names on applicable fixtures and a claim reference on contribution decisions. Evidence links the provider verification and merge times to the contributor, repository, listing, issue, claim, attempt, version and PR revision. Review commands cannot write these fields. Missing legacy evidence remains unknown.

## F09 administration

AdminService separates begin, challenge, session and exit from read and confirm. A detail read binds its stamp to one resource and a local snapshot. A command supplies a reason and confirmation. The provider derives the actor and action. REST adapters need authoritative session, scope, revision and idempotency checks. See [audit](ADMINISTRATIVE_AUDIT_ARCHITECTURE.md).

A confirmation requires the exact detail read and current session binding. Challenge replacement, expiry, stale workflow state, invalid audit history or failed persistence require a fresh read or session. See [the administrative adapter](ADMINISTRATIVE_ACCESS_ARCHITECTURE.md).

## F10 developer identity

ProfileService exposes lookup, owner, save and snapshot. Lookup returns null for absent and hidden identities. Only owner reads return preferences. Snapshots require current passport visibility. The internal workflow inspection callback includes the immutable subject for owned seats. Public callers never receive raw workflow or identity objects. See [visibility](PROFILE_PRIVACY_AND_VISIBILITY.md).

## F11 learning and practice

LearningService.read returns the current account's reconstructed learning state, shared practice saves, contribution observations and suggested opportunities. apply accepts a discriminated learning action and edition, checks the captured session and stored revision, then returns a refreshed view. LearningError signals invalid operations. ProfileService.lookup accepts a passport projection flag. Summary, milestones and passport learning disclosure use separate settings.

Learning commands carry edition and resource or attempt references. Attempts and submissions keep their edition explicitly. The session supplies the owner. Replayed scores use only validated responses. A changed session or conflicting local write fails before returning a successful projection.

## F12 · Company and Talent

CompanyService.read and apply return an authorized Workspace. select changes organization and invalidates the previous service. published returns only opted-in organization fields. inbox and respond are recipient-scoped. See [privacy boundaries](CANDIDATE_DISCOVERY_AND_PRIVACY.md). No network API was added.

## F13 · Notifications and settings

Notice extends the existing Notification entity. NotificationService provides a scoped snapshot, read and archive commands, preferences and fresh target resolution. SettingsService limits account edits, simulated connections and inline preview. The workflow inspector now includes validated seat transitions for recipient resolution. See [sources](NOTIFICATION_EVENT_AND_RECIPIENT_MODEL.md).

## F14 · Shared references and oversight

Existing contracts remain compatible. WorkflowService rejects damaged-history writes with a storage error. AdminService.read exposes the USD and archive-usd reconciliation rows only within authorized development routes. Counts are numeric, currency fields are formatted from integer minor units. No external endpoint was added. See [reference scope](ENTITY_IDENTITY_AND_REFERENCE_MODEL.md).

WorkflowService.needsRecovery() exposes the read-only condition without sharing raw records. In this condition workflow writes fail with the existing storage error. Funder report requestedOnly and approved are disjoint. The existing requested subtotal still combines both for pending-refund views.
