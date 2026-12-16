# Marketplace frontend · F03

## Scope and policy

The public /marketplace route browses a fictional catalog without authentication. Only Funded examples show confirmed simulated funding and verified maintainer consent. A public issue is not a paid claim. Community requests express interest only. Practice exercises have no reward or paid history. See BUSINESS_RULES.md for the mandatory backend invariants.

F03 allows summary previews and local collections only. Details belong to F04 and practice workflows to F11. Open Race accepts parallel work. Exclusive Assignment has one place. Limited Competition illustrates three places from the versioned sample policy. A queue is informational. Submission order cannot authorize a payout. Eligibility, merge, acceptance and settlement review remain distinct.

## Routes and query conventions

These are frontend implementation choices. The canonical URL uses category=funded, discover, requested, practice, saved or recent. The first four are listing kinds. Saved and recent are local projections. Missing or invalid categories fall back to funded.

- q is trimmed, control characters and whitespace normalized, and limited to 100 characters. Search waits 300ms after typing. Enter submits immediately. Escape and the clear button reset search.
- Repeat tech, language, difficulty, labels, repo, trust, reliability, availability, mode, currency, fresh and deadline for multi-select filters. Values are allowlisted against provider options. Use exact labels and URL encoding.
- min and max are USD major-unit decimal strings converted to integer cents without floating point multiplication. The UI reports reversed bounds. Direct URLs normalize them into ascending order. USD is the only fixture currency. Do not compare mixed currencies without a separate policy.
- sort accepts relevance, newest, updated and difficulty. Funded also accepts high, low and ending. Recent defaults to recent.
- page starts at one. size accepts 6, 12 and 24. Out-of-range pages clamp to the last available page. Material changes reset paging. view accepts grid or list and overrides the device preference when present.
- Unknown and incompatible keys are dropped, multi-select values deduplicated and scalar parameters use the first occurrence. History writes and popstate notify URL subscribers. Corrections replace the current entry. Never put private data into search or shareable URLs.

One shared search is `/marketplace?category=funded&tech=TypeScript&tech=Go&min=250&sort=high&page=2`.

## Data and service boundary

services/contracts/marketplace.ts defines the discriminated read model, MarketplaceService and LibraryService. The feature selects the provider in service.ts. The mock provider builds a search index from mocks/marketplace.ts once per module load. Ten fictional project contexts supply 40 funded bounties, 40 issues, 20 requests and 20 challenges. IDs are stable across renders. The UTC snapshot is fixed at 14 December 2026 at noon. No per-card clock runs.

Search requires all case-insensitive words as substrings across an entry's title, description and searchable metadata. Relevance counts title term matches. Stable ID ordering breaks ties. Facets use OR within a field and AND across fields. Option counts ignore that field's own selection. Category counts retain compatible criteria. A selected field for the current category may produce zero matches. Unavailable fields disappear on navigation.

The sample uses a 48-hour ending-soon window and nested 7 and 30 day deadline windows. Discovery freshness is measured from issue updates independently of bounty expiry. Repository trust is verified, unknown or unverified. Trust describes sample repository identity, separate from consent. Unrated maintainers lack history. No trust scores are calculated.

The provider supplies categories, options, filtered counts, pages and individual summaries. A page already contains enough data for the preview, so opening it requires no second request. A future REST adapter should validate responses, map IDs and precise money values, handle request cancellation, and source policy and timestamps from the server. All authority for funding, identity, consent and competition must remain server-side.

## Components and persistence

The route renders the shared public Shell. The marketplace feature separates the URL controller, filters, result card, presentation utilities and loading state. The responsive sidebar and Radix sheet share controls. Cards expose separate preview and bookmark buttons. Use the heading to open a summary. The local collections contain IDs only. Opening a preview updates recent history, deferred to close in the recent view to avoid reordering the open trigger. Background impressions never count.

The local adapter validates JSON under mergebase.marketplace.v1. It stores saved IDs, ten deduplicated recent IDs and the preferred view. Storage failures keep in-memory state for the session. Clearing browser storage removes these settings. No account sync, analytics or cross-tab synchronization exists. A future user-scoped adapter must handle privacy, consent and conflicts.

## Identity and account migration

Fixture IDs combine the opportunity kind with a one-based catalog number assigned before filtering or sorting. Funded IDs equal the bounty IDs. Resolve a summary by ID even when the listing is no longer on the current page. Keep the fixture project order and group sizes fixed to preserve existing mappings. A future provider should use immutable server IDs and never assign identity from result position.

The v1 parser accepts fixture IDs only and caps saved entries at 120. Reuse the collection model behind an account adapter with a versioned migration. Obtain consent before importing device history, validate IDs against authorized records, deduplicate saved entries and preserve recent order. Discard unmapped fixtures. Remote reads and writes will need asynchronous error handling and conflict resolution. The recommendations carousel is deferred to F06.

## Verification and limitations

With the dev server running use `.\scripts\web.ps1 test:market` from the root. Development-only `?demo=loading` and `?demo=error` allow deterministic recovery checks. Production ignores those flags. Captures stay under frontend/coverage. Use the existing build, Node and browser regression commands before review.

Check keyboard focus and return from dialogs, live result announcements, labels, both themes, mobile controls and reduced motion. CSS handles short entrances and selection feedback. Motion interpolates card positions on layout changes. No recurring animation runs on each listing. Results render only the requested page. Local timings and browser scans cannot establish real API latency, full WCAG compliance or physical-device behaviour.

Headless Chrome ran with GPU acceleration disabled. Safari, Firefox, assistive technology, hardware animation smoothness and field Core Web Vitals remain unverified. Repeat performance measurements with production catalog sizes and actual network requests.

## F04 integration

The F03 scope above is historical. Each card and preview now links to [details](BOUNTY_DETAIL_FRONTEND.md). Detail visits also record recent IDs. The v1 saved cap is now 240 to accommodate the original catalog plus simulated additions. Local IDs use the same kind-number grammar with a separate range above 1000. Requests and activated bounties are indexed by the shared provider. Existing search order may place them beyond page one. Search by title or proposal text. The local event log survives a page reload. Concurrent tabs are not synchronized.

## F05 identity integration

Public discovery, detail links, query canonicalization and explicit view overrides remain intact. Guest data keeps its original key. Each fixture has a separate saved, recent and display-mode record. Sign-out never imports or deletes collections. Workspace suggestions select a supported technology and, for Hunters, preferred difficulty. See [local isolation](IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F06 discovery integration

The deferred carousel now appears in the Hunter overview. Ranking uses the current funded catalog, preferences and participation. Recommendations explain their basis and link to existing details. Saved and recently viewed lists read and mutate the same scoped library. No guest migration occurs. See [Hunter dashboard](HUNTER_DASHBOARD.md).

## F11 learning and practice

The Arena uses all twenty existing practice IDs and the F04 detail links. The F03 library remains authoritative for practice bookmarks. Contextual recommendations link back to canonical detail routes and never trigger participation. See [practice](PRACTICE_ARENA_WORKFLOW.md).

The final audit matched every practice ID against the original inventory. Recommendations select technology overlap from shared discovery records and active, confirmed, available funded examples. They do not establish membership or entitlement. Detail and workflow checks still decide claim actions.
