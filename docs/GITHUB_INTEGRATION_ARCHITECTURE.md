# GitHub App, issue synchronization and webhook processing

## B07 decisions 7 and 7.1

See [authority continuity](BOUNTY_GOVERNANCE_ARCHITECTURE.md). V0016 tracks confirmed loss independently from the synchronization counter. A transient failure holds protected governance access until authoritative refresh. The 15-minute freshness limit still applies. A rename, evidence expiry or failed read alone does not revoke a grant. Reacquisition following suspension cannot revive past consent. Equivalent refresh cannot prove what happened between observations.

BP21–24. OAuth authenticates a person. A distinct installation authorizes repository access. A grant joins a verified account subject to a repository and a current provider permission. Neither OAuth alone nor a typed repository name can grant consent or review. See [installation](../architecture/diagrams/07-install.mmd) and [sync](../architecture/diagrams/08-sync.mmd).

## B05 approved implementation decisions

The [final audit](B05_FINAL_AUDIT.md) records current enforcement. AES-GCM context includes the event name. Accepted receipt replay requires current authority. A changed repository set cannot recover a previously broader approval. The current adapter uses bounded full snapshots. Per-page recovery and incremental optimizations below remain future design.

Product-owner approval, 2026-12-20. The canonical F17 documents remain the design baseline. These decisions narrow B05 to a controlled, read-only mirror.

1. **Tenant binding.** Install has no tenant parameter or setup issuer. Use owner-only internal challenge issuance for a known installation and expected GitHub owner. Require the current Company owner, same participant and session, and a separate repository administration check against the B02 GitHub subject. Store hashed single-use state, expiry and tenant references on installation. Reject reassignment. Quarantine transfers and require fresh review. A future authenticated setup API would need its own contract, abuse controls and review.
2. **Public scope.** Implement repositories, installation and githubEvent. Governance depends on B07–B11 records. Leave it unmapped instead of returning synthetic decisions. Restrict the selected installation to metadata and issues read. Private and archived data remain outside public and active use. Private support would require separate storage, authorization, disclosure and retention policy. The four approved tables suffice.
3. **Webhook custody.** Extend B01 webhook_receipt with event, key version, conflict marker and fenced lease identity. Verify exact bytes, discard the body, retain a digest and encrypt only routing identifiers with an external versioned AES-GCM key. Clear ciphertext at terminal disposition. Retain delivery identity and digest for replay checks. Managed key service integration was the alternative. Separate production approval must cover key distribution, rotation, restore procedures and retention. No additional public API or table.

See the [runbook](../backend/README.md#b05-repository-mirror) for operational requirements.

## Installation and issue mirror

Request selected repositories only. Start with metadata, issues and PR read access. Require read access to checks, commit statuses and only the additional metadata needed for merge and membership evidence. No write permissions proposed. Confirm the exact permission-to-endpoint map against [GitHub App permissions](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps) before enabling. Store the private key outside the application database. Mint installation tokens server-side scoped to installation, repository and operation, cache in process only until before provider expiry. Purge on suspension, removal, transfer or failed verification. Stop synchronization and block new decisions until revalidated. Restore only after fresh owner and seat checks.

Initial import walks authorized repositories and paginated issues with checkpoint per repository. Exclude PR rows, private or opted-out repositories from public results. Upsert by immutable GitHub ID with unique repository and issue number. Never infer funding. Commit a page and cursor atomically. Incremental scans overlap last successful timestamp and deduplicate. Use per-resource ETags, conditional requests, bounded page size, provider reset and Retry-After hints, exponential backoff and jitter. Resume after the last durable page. Schedule full reconciliation after gaps or inaccessible pages. Reject older upstream versions, re-fetch ambiguous equal timestamps. Hide closed or stale issues from actionable discovery. Preserve their history and existing obligations. Renames update labels, transfers quarantine grants and require fresh consent. Do not erase a funded record because its repository disappears.

## Inbound delivery protocol

Apply [signature verification](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) to capped exact raw bytes before JSON transformation. Compare HMAC-SHA256 digests in constant time with rotation overlap. Require delivery ID, recognized event type, installation and resource binding. Use independent payment verifier and namespace. Confirm concrete provider headers and signed timestamp rules before enabling that adapter. Never assume all providers sign timestamps.

1. Reject invalid signatures, over-limit bodies and unknown schemas before dispatch. Store encrypted minimum payload, digest, provider and delivery ID with receipt status under a unique key. Acknowledge 202 only after commit. Repeated matching delivery is acknowledged without effects. Same key with changed digest triggers quarantine.
2. Lease unprocessed receipts in short transactions using SKIP LOCKED, durable retry schedule and lease timeout. Do not hold locks while fetching external truth. Map installation and installation_repositories changes to access reconciliation, repository and issues changes to sync, pull_request, check_suite, check_run and status changes to revision verification.
3. Treat events as hints. Re-read canonical resource, validate ownership, installation status and current revision. Duplicate semantic events with different delivery IDs are suppressed by source identity, revision and economic keys. Mark success with local writes and outbox. Delayed events cannot regress newer state.
4. Retry bounded transient reads only. Quarantine malformed, conflicting or exhausted events. Expose oldest age, rejected signatures, lag and failure counts. Operator repair fetches current state, preserves original delivery and records a reason. Periodic reconciliation covers missed webhooks. B05 implements the draft attempts, next_run and lease_until fields on webhook_receipt.

## Contributions

Claim owner acknowledges exact edition, supplies HTTPS GitHub PR link, explanation, tests and docs. Canonicalize exact host and repository path, reject credentials, foreign schemes, unexpected redirects and mismatched references. Use configured API origin and parsed IDs only. Verify repository and author numeric subjects, base issue relationship, revision SHA, submitted time, required checks, merge commit and merge time independently. Record provenance and immutable snapshots. Request changes on current attempt only. A revision appends a numbered attempt under the same claim and edition. Recheck provider evidence on changed head. Ignore stale checks and require independent repository reviewer with no ownership conflict. Acceptance needs verified passing checks and timely submission and merge before deadline. Later review may preserve timely work. Multiple eligible acceptances do not select a winner. Exceptional author association, revert and late revision cases require explicit resolution. Keep affected eligibility held.

## B11 pre-implementation permission record · D2 and D3

This is the approved read boundary. Live configuration and provider qualification remain outstanding. B05 GitHubApp validates exactly metadata and issues read access. Keep its tokens narrow. B11 needs a separately enabled verifier with the following installation permissions on the selected base repository. No organization grant, write operation, contributor code execution or new webhook subscription is authorized.

| GitHub App repository permission | Access | Purpose and data |
|---|---|---|
| metadata | Existing read | Repository ID, installation scope and canonical repository metadata |
| issues | Existing read | Match the known issue ID and base repository to provider evidence |
| pull_requests | Additional read | GET /repos/{owner}/{repo}/pulls/{pull_number} for stable PR and author IDs, base, lifecycle, head, merge SHA and time. Query PullRequest.closingIssuesReferences for the provider relationship |
| checks | Additional read | GET /repos/{owner}/{repo}/commits/{ref}/check-runs for exact head, trusted App identity, configured job, completion and conclusion |
| statuses | Additional read | GET /repos/{owner}/{repo}/commits/{ref}/statuses for required legacy contexts, producer identity and state at the exact SHA |

Consult the [GitHub App permission matrix](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps) and [pull request schema](https://docs.github.com/en/graphql/reference/pulls). Match provider IDs in a consistent namespace. Link text alone is insufficient. Require complete, unambiguous evidence. Use configured API origins and identifiers derived from authorized records. Never fetch a supplied URL directly. Preserve trusted producer bindings per repository outside participant control. Reject missing or ambiguous required results for acceptance. Recheck mutable evidence within 60 seconds at the locked decision after external reads outside the transaction.

For D11, read the latest ClosedEvent closer through the authorized issue query. Hold progression on missing, unrelated or unmerged closers even if the mirror still reports open. The database also checks the cutoff.

Keep app signing material and installation credentials server-side, outside responses, logs, audit and persisted evidence. Use controlled synthetic fixtures locally. Before enabling a live verifier, obtain operational approval for permission changes, validate installation authorization and selected repository scope, qualify GraphQL field visibility and pagination, configure trusted required producers, and verify provider rate, outage and credential rotation handling. Do not broaden B05 token scope or assume that an installation establishes personal review authority.
