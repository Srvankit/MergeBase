# Marketplace discovery architecture

B10 supersedes the B09 funded Unknown placeholder. [Competition](COMPETITION_CONCURRENCY_ARCHITECTURE.md) computes public effective participant counts and availability from PostgreSQL. Reserved seats and waiting priority affect availability. Neither queue identities nor individual eligibility are public. Existing visibility restrictions, historical detail rules and closed issue suppression still apply. See the [D8 audit](B10_FINAL_AUDIT.md#u--marketplace-and-confidentiality) for availability precedence and confidentiality checks.

B09 implements the [F17 marketplace port](DOMAIN_OWNERSHIP_MATRIX.md) under /api/v1. See [contracts](../contracts/openapi/mergebase.json), [policies](../contracts/policies.json), [events](../contracts/events.schema.json) and [implementation evidence](B09_IMPLEMENTATION_REPORT.md). No background index, external search, GitHub call, financial mutation or implicit recent-history write occurs on browse.

## D1 · Classification and keys

| Kind | Key suffix following kind and hyphen | Eligibility |
| --- | --- | --- |
| funded | bounty UUID | Active, unexpired, confirmed and activated under the frozen grant, open public issue, no financial restriction |
| requested | issue UUID | Eligible open issue with current aggregate interest and no paid or unresolved record |
| discover | issue UUID | Same eligibility with zero current requests |
| practice | content edition UUID | Published B06 practice satisfying education_visible and current linked repository visibility |

Use lowercase canonical UUIDs. Funded takes precedence over Requested, then Discover. Practice is independent even when its source issue has paid history. Repository labels and issue numbers never form keys. A superseded unpaid key has no current detail and returns 404. Library keys never follow category transitions. A repository restriction removes its projections before computing totals, facets or details.

## D2 · Requests and conversion

POST /issues/{id}/requests requires an active onboarded member, current session role, origin, CSRF and UUID Idempotency-Key. The closed Request shape requires nonblank why and impact up to 2,000 characters each and suggestedMinor between 2,500 and 500,000 cents. Each issue_request stores id (command reference), created_at, version 1, issue_id, requester_id, private rationale, impact and suggested_minor. No runtime table access. A unique issue and requester pair prevents repeat interest even under different command keys. Original receipts remain replayable by their authorized owner without reopening the issue.

Lock the source issue before checking eligibility. Reject all bounty history, disputed receipts, nonfailed funding and conflict holds. Keep failed attempts without a hold eligible if all other gates pass. Aggregate one record per currently active requester with a live role. Hide ineligible participants without deleting evidence. Show Open request and the count only. No participant names, rationale, amounts, voting, expiry, cancellation, editing, endorsement or implied consent.

Conversion uses the B07 sponsor's independent submission for the same issue UUID. There is no conversion write or authority delegated from a requester. Submitted or approved proposals do not establish payment. Pending, Unknown and confirmed but unallocated funding suppress lower listings. Activation preserves the original requests.

## D3 · Provenance and compatibility

B05 github_public checks the current installation, owner, account, Company role, organization, verified mirror, opt-out flag and unrevoked fresh personal grant. Suppress uncertain grants. Mirror authorization permits display only. No independent repository trust attestation exists. Consequently Repo.verification is unknown for visible marketplace rows. Reserve verified for positive independent trust evidence and unverified for explicit negative evidence. Neither is inferred from installation, sponsorship, popularity or eligibility. Access loss suppresses the record. Equivalent restoration rechecks visibility without upgrading trust. Maintainer reliability remains Unrated. No private identity or score.

| Opportunity field | Before → B09 | Evidence and unknown semantics | B16 adapter |
| --- | --- | --- | --- |
| language | required → optional | Only B07 declaration on paid rows | Omit absent language chips |
| difficulty | required → optional | B07 declaration or B06 authored level | Keep unknown distinct from Beginner |
| maintainer | required on issue kinds → optional | No public identity authorization | Hide attribution |
| requirements | required on Discover → optional | B05 supplies no requirements | Hide missing section |
| track | required on Practice → optional | No authoritative track on standalone editions | Omit track |
| hours | required on Practice → optional | No published duration | Never default to zero |
| participants | required on Funded → optional | No B10 count | Never display zero as observed |
| availability | five original values → also Restricted and Unknown | Historical or blocked vs missing live capacity | Disable unsupported actions and preserve lifecycle |

Both shared and variant schemas reflect these changes. Existing frontend fixture types are unchanged and need adaptation before cutover. Synchronized issue title and remote_updated provide issue text and activity. No body was mirrored, so the title doubles as the short summary. Paid rows use immutable title, problem, declared technology tags, language and difficulty. Practice uses published title and body for summary and objective. Empty labels or skills convey no supplied tags. Never serialize the content body object, answer keys, individual attempts or assessment progress.

## D4 · Financial availability

Only a bounty linked to confirmed funding and the granted consent behind activation qualifies. Consent verified records activation evidence only. A live action still requires current independent authority. Expose the immutable USD reward in minor units and contractual capacity (null for open race). Hide fee, gross, accounting, dispute source and provider evidence. No participant count or inferred slot availability. Active details use Unknown until B10 or Expired after deadline. Paused, closed, issue-closed, held or financially quarantined details use Restricted while preserving bountyState and subject to repository visibility. These details are excluded from active searches. A disputed issue never falls back to unpaid discovery. Closing or refreshing does not release quarantine.

## D5 · Query contract

GET /opportunities accepts one of each parameter, at most 4,096 encoded query characters. GET /opportunities/{key} accepts no query. Public projections use no-store. Saved and recent require the owner's session. An anonymous caller has no personal results.

- category defaults to funded. Other values are requested, discover, practice, saved and recent. Collections span eligible current kinds.
- q permits 120 Unicode code points. Split at Unicode whitespace, lowercase and deduplicate terms in PostgreSQL. Every term must occur literally in the title, repository name or one technology tag. An empty query matches all. No SQL patterns or commercial ranking.
- filter is a single URL-encoded value of at most 512 decoded characters. Separate field=value pairs with semicolons. Repeat a field for OR and combine fields with AND. Example `difficulty=Beginner;difficulty=Expert;trust=unknown`. Dynamic tech, language, repo and labels match exact nonblank metadata up to 200 characters. Unknown dynamic values return no matches. No escape for semicolons. Use exact schema enum values for difficulty, availability, mode and reliability. Trust accepts verified, unverified or unknown. Currency accepts USD. Freshness (fresh) and deadline use rolling day windows 1, 7 or 30. Missing fields never match.
- min and max are inclusive nonnegative safe integers in cents. Reject reversed ranges. Only Funded and mixed collections accept amounts, mode, currency, availability, deadline or high, low and ending sort. Practice excludes trust, fresh, repo and reliability. Unknown fields, malformed values and incompatible combinations return 400.
- sort defaults to relevance (distinct title terms descending). newest and updated use descending creation and update instants. high and low compare reward cents. ending puts earlier deadlines first. difficulty orders Beginner through Expert. recent orders owner history newest first within recent only. Missing values sort last. Each ordering ends with ascending key under C collation.
- page is 1–500 and limit is 1–100, default 20. Beyond available rows return empty items. Category counts apply search and all filters across visible kinds. Facets use the selected category with their own dimension removed and retain at most 100 values per field by frequency then label. Totals are computed before the ordered limit and offset. All totals and items share the query snapshot. asOf is the observation timestamp. Refresh from page one after changes. Separate reads may shift records as authorization or source evidence changes. No cross-request snapshot guarantee.

## D6 · Owner library

GET /me/library returns saved keys, ordered recent keys, view and an owner-bound ETag. POST replaces the full collection using If-Match, CSRF and an idempotency key. Account.library_version starts at 1 and library_view at grid, including an empty library. The account row serializes updates. A stale revision returns 412. Sort saved keys for semantic hashing. Preserve input order for recent. Reject duplicates and lists over 240 saved or ten recent. No automatic eviction.

library_item stores id, creation timestamp, row version, user_id, opportunity_key, saved flag and last_seen. One row may serve both collections. Microsecond spacing records the submitted recent order, without claiming measured browsing times. Remove only by owner replacement. Validate new references against visible details. An owner can retain or remove an existing opaque key after access loss. The private library returns those original keys without metadata. Browsing rechecks every item and suppresses unavailable records. A preference-only change leaves item versions and last_seen intact. The B16 adapter must apply changes to the full private GET /me/library snapshot, including opaque inaccessible keys. Sending a filtered browse page as a replacement would explicitly remove omitted keys. Retain the ETag and re-read on conflict. Guest storage stays local. B16 must explicitly reconcile preferences and key mappings without implicit migration.

## D7 · Evidence

B01 records the actor, scoped command receipt, fingerprint, trace and audit atomically. marketplace.request.created.v1 references the request UUID and version. marketplace.library.changed.v1 references the account and aggregate revision. Standard envelopes only. A successful no-op can have a command receipt and audit but no state change or marketplace event. Replay has no duplicate effects. A failed outbox insert rolls back the transaction. Library activity is internal, with no public feed, external publication or notification authority.

## D8 · Closure and subsequent activation

Any historical bounty prevents a new marketplace request and unpaid fallback even after issue reopening, rename, equivalent refresh, restored authority or settlement. No redundant closure flag. Preserve original request rows, funded keys, governance, contributions and journals. Existing B07 and B08 contracts remain independent. If those domains legitimately activate a later bounty, evaluate its own UUID and current evidence. Never redirect the old key. B09 creates no new funding path.

B10–B12 reviews must address current issue and repository eligibility, closure reasons, prior contributions, outstanding obligations, disputes, financial quarantine, independent consent, sponsor authority, historical interest, new bounty identity and audit evidence before any reopening policy. Implementation requires separate authorization. B10 must verify participant eligibility, active paid status, current finance, capacity, per-participant limits and FIFO order independently under locks. Existing commitments survive restrictions. B11 preserves submissions and review boundaries. B12 requires independent reconciliation and resolution authority. B13 owns reputation, B14 recruitment consent, B15 recipient checks, B16 adapter compatibility and B17 security, restore and production-scale qualification.
