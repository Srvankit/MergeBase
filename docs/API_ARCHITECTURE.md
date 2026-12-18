# HTTP contract, errors and compatibility

BP11–15. [OpenAPI 3.1](../contracts/openapi/mergebase.json) owns shapes and paths. [Catalog](API_ENDPOINT_CATALOG.md) expands policy names. [Source index](F17_SOURCE_INDEX.md) maps TypeScript members. JSON, UTF-8, HTTPS and /api/v1. Use operationId for adapters. Explicit DTO allowlists, trimmed text, HTTPS reference parsing, enum and length checks, reject duplicate or unknown fields. Missing optional fields mean unavailable or redacted. Never derive authority from IDs in a request. Dynamic report fields use per-area allowlists. Never serialize raw provider payloads or database rows.

## Shared semantics inherited by each operation

- GET serves a bounded authorized snapshot. OAuth callback alone consumes one flow and exchanges a code. POST commits one command using [the transaction protocol](DATABASE_ARCHITECTURE.md). Return 200 with current projection, or 202 for durable webhooks and funding submission. Retrieve receipt for final state. Unconfirmed does not activate.
- Require the documented UUID Idempotency-Key and CSRF header on browser commands. Allocate once per intended action. Scope to authenticated subject or guest pre-session plus operation and resource, bind canonical payload hash. Retain finance keys through reconciliation and enforce permanent economic uniqueness. Signed hooks use delivery key and independent upstream object identity. Same command returns same outcome after authorization. Different body under a reused key is a conflict.
- Supply an opaque strong ETag on reads and successful writes. If-Match identifies the source snapshot for conditional actions, including collection versions for creation. Source mapping uses proposals for funding, governance for consent and reviews, eligibility for participation, work for submissions, report for operator decisions, owner or settings for privacy, corresponding collection for other writes. Empty collections still return a token. For creation without a source GET use current session version. Invalidated snapshots require reload. Treat an expired credential separately from stale entity state.
- Limit cursor pages to 100, default 20. Bind signed opaque cursor to actor, scope, filters, ordering, snapshot and expiry. Sort by created time plus UUID in same direction. Reject drift or invalid cursors. Search normalized case-folded text, parameterized literal terms, all words required. Filter grammar field=value with comma-separated alternatives, ampersand-separated URL-encoded pairs inside filter. AND across fields, OR within one. Reject unknown filters. Repo uses verification, attempt uses verification and claim, finance uses state and date range, notifications category and archive, reports area and status, talent skills and availability where published, education kind and edition. Cap expansions, return IDs and fetch detail instead of truncating authoritative records.
- Marketplace retains numbered navigation, page 1–500 and category counts, all existing sort keys and filters from marketplace.ts. Search title, repo and skills. Amount bounds inclusive in cents. Stable key last, missing rewards and deadlines last. Facets computed from authorized results excluding their own filter. Recent ordering uses owner history. Use asOf to identify refresh drift. Cursor-only feeds have no total requirement.
- Add optional fields compatibly. Clients tolerate unknown response properties and render unknown states read-only. Breaking shape, authority or enum changes require v2, reviewed diff, adapter parity, published retirement schedule, telemetry and overlapping support before removal.

## Problem mapping

Use application/problem+json with stable type URI, title, HTTP status, machine code and server correlation UUID echoed in X-Correlation-ID. Field errors contain safe messages only. Return the same generic absence for concealed objects. No stack traces, tokens, financial payloads or unfiltered upstream messages.

|Status and code|Adapter action|
|---|---|
|400 INVALID, 413 TOO_LARGE, 422 POLICY|Keep form, map fields, announce correction|
|401 SESSION|Purge scoped cache, authenticate again with safe return|
|403 DENIED, 404 ABSENT|Restricted or unavailable state, no privileged fallback|
|409 STALE, DUPLICATE, TRANSITION|Reload state, preserve edits separately, require new intent|
|410 OFFER_EXPIRED|Remove accept action, refresh queue|
|429 LIMIT|Honor Retry-After, throttle input|
|502 UPSTREAM, 503 UNAVAILABLE|Bounded jittered GET retry, explicit unavailable state|
|503 UNKNOWN_PAYMENT|Keep reference and block payment retry, reconcile status|

HTTP precondition failure uses 412 STALE for If-Match. Reload the source snapshot. Business revision conflicts remain 409.
