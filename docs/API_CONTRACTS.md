# Contract status

## F03 marketplace read contract

MarketplaceService in frontend/src/services/contracts/marketplace.ts exposes category and filter metadata, browse(query, library) and summary(id). Results include discriminated items, the effective page and size, total pages, matching total, category counts, facet counts and an asOf UTC timestamp. Unknown IDs return undefined. The catalog has no mutation endpoint. Local membership is supplied to the mock read for saved and recent views.

Use [the marketplace contract notes](MARKETPLACE_FRONTEND.md) for filtering semantics. A future provider must validate DTOs, preserve stable ordering across pages and keep private collections scoped to the authorized account. Local library IDs cannot establish access rights. No HTTP routes have been finalized.

The homepage contract is PreviewService.getMilestone(), an asynchronous read returning immutable code and title strings. The fixture describes the development milestone. The F01 SampleProvider.read contract adds local showcase fixtures. Neither read contacts an external service.

Future REST base path is /api/v1. Validate external responses at the adapter boundary before constructing domain types. Preserve immutable GitHub IDs as strings, serialize timestamps in UTC with a trailing Z, and require safe integer minor units plus an explicit ISO 4217 currency code. Reject invalid or out-of-range amounts. Never infer settlement state from a merged pull request.

The states in types/domain.ts are independent draft vocabularies. Transition tables, endpoint paths, authorization scopes, pagination, error shapes, currency support, idempotency key scope and event ordering remain open. Agree these with backend owners before integration and capture them in OpenAPI.
