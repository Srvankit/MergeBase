# B16 independent engineering audit · CP9

## Hosted CI follow-up after 8393599

The reported push and pull_request runs both passed the backend verify job. Both frontend jobs failed in `pnpm test` with 602/603 passing and zero skipped. The production homepage smoke test started `next start` before the workflow had run `pnpm run build`. Type generation alone supplies no production build. The HTTP 200 assertion at smoke.mjs line 41 received no response.

> Error: Could not find a production build in the '.next' directory. Try building your app with 'next build' before starting the production server.

Moved the single production build immediately after strict type checking and before historical tests. The focused suite and production graph scan follow in that order. All test assertions and the backend job are unchanged.

An isolated Windows export of the committed frontend and contract started without `.next`. Node 24.14.1 and pnpm 11.25.0 installed frozen dependencies with scripts disabled using the local package store. Formatting, lint, type checking and 22/22 static pages passed. Historical tests passed 603/603 including production HTTP 200 for the homepage and marketplace, security headers, branding and milestone content. Focused tests passed 31/31. The build ID stayed unchanged through both suites. The graph check found zero reachable historical business fixtures and scanned 38 static and 263 server scripts. These reruns are part of the accepted 899 tests. Corrected hosted push and pull_request qualification remains pending.

The product owner accepted CP1–CP9 with the ten limitations in X–Y. Git status and the 96-file inventory below describe the audit checkpoint. Local finalization adds four tracking paths to that inventory (`README.md`, `CHANGELOG.md`, `DEVELOPMENT_STATUS.md` and `docs/DEVELOPMENT_ROADMAP.md`) for 100 files in total. Hosted CI and Git integration remain pending. B17 has not started.

## A–D. Scope and baseline

Local qualification of CP1–CP8 on feature/b16-frontend-api-cutover at 9f69f8e3d7c3f1dc3cb33e73edc3f47c19afa889. See Z for the decision. Compared the master criteria with the transport, composition roots, adapters, test assertions, generated runtime and preserved captures. Ran serialized fresh checks with controlled providers. Reviewed the original 94 paths against the implementation report, including untracked content. See the classified inventory below. CP9 adds the workflow path and this report. Cookie source and regression are edits within the original inventory. Earlier partial matrices and counts describe prior checkpoints.

## E. Finding register

No confirmed P0 (critical), P1 (material) or P3 (minor) defect. Two mandatory P2 findings corrected.

- CP9-01 · P2 · TR06 · closed. Each response cookie must have one unambiguous realm policy. In b16-boundary.mjs the conflict case appended SameSite=None to a valid Lax cookie. The upstream 412 was forwarded instead of a 502 because token presence ignored duplicates, allowing browser-specific policy selection. No observed production session compromise. boundary.mjs now rejects duplicate normalized attribute names and Domain while checking required flags per cookie. Red run 1/2, corrected 2/2, repeated in the 31 focused tests. Separate session and flow cookies and trusted Chrome origins still work.
- CP9-02 · P2 · RG02/05–08 · closed locally. Inspecting the baseline workflow showed backend and architecture jobs could pass with an unbuildable frontend. Added a separate read-only frontend job in backend.yml covering frozen install with scripts disabled, formatting, ESLint, type checking, historical and focused tests, build and graph. Parsed both jobs with js-yaml and ran local equivalents. Hosted execution remains unverified.
- CP9-03 · operational observation · see U. No demonstrated reproducible application fault. The separate initial HTTPS bind failure (port 3000 occupied by Next dev) preceded browser interaction. The listener exited before an authorized stop took effect. Retry passed without changing trust, ports or assertions.

## F–H. Transport and authority

The fixed loopback HTTPS entry points localhost:3000 and 127.0.0.1:3443 separate participant and staff cookies. Checked the 73 operation map (61 participant, eight staff, two refused and two provider), method and path matching, fixed upstream, origin/site checks, CSRF, conditional and idempotency headers, bounded body and timeout, no-store, status forwarding and controlled callback redirect. Chrome exercised trusted HTTPS without a certificate bypass. Session bootstrap, onboarding, granted roles, rotation, expiry and logout are distinct from operator challenge and MFA. Staff setup uses controlled test infrastructure. Production still needs a trusted issuer.

AD06 depends on independent financial authorization. The browser cannot supply the trusted decision header. Without a gateway the boundary denies the action. Reviewed staff.tsx, operator.ts, boundary.mjs, controlledAction and ResolutionProbe for purpose, session, actor, exact target, validator, command content and key binding. Controlled gateway issuance stays outside browser code. Independent dispute and finance paths check replay, reservation and payable state. Technical approval alone never authorizes settlement. Tests exercise a local issuer, not production enrollment or real transfers.

## I–N. Integrated behavior

- MK09 and GV05. Repository suspension removes saved and recent disclosure. Stable issue/practice keys, separate guest library, filters, sorting and cursors preserve server categories. Conditional draft editing cannot change an immutable edition. Independent denial, stale revocation and effective revocation have separate outcomes.
- GV09. Contradictory confirmation restricts participation and removes funded visibility. The detail decoder preserves restriction and refuses unknown states. A missing activation cannot establish its cause. Server capacity, live expiry and independent review remain authoritative even across competing claims.
- LP10. Private progress follows edition and identity across cursors. Practice grants no professional credit. Corrected evidence disappears from public history and unrated dimensions remain explicit.
- RC04/05. Tenant selection scopes collection validators and disclosure. Comparison capacity follows authorized membership. Re-consent cannot revive an obsolete introduction or notice.
- AD03/07. Role reports use their own targets and validators. Risk remains unsupported. Preference conflicts preserve unrelated settings, denial invalidates protected state. Bulk read requires a current snapshot and confirmation. Foreground polling does not authorize a destination.
- Subject, realm, organization and generation changes fence pending results. Cross-tab invalidation carries no protected projection. Rediscovery on return repairs remote loss. Unknown command outcomes preserve uncertainty without automatic repeats. Explicit identical retry reuses the key. See J14–15 for the distinction between controlled late completion and restart evidence.

## O–Q. Production and presentation

The application import walk and generated scan found zero reachable historical business fixtures. Approved marketing samples remain isolated. Checked direct and transitive dependencies and independently scanned 38 static and 263 server scripts for legacy storage, mock controls and controlled gateway/helper markers. No hits. This cannot exclude arbitrary encoded content. The actual unavailable path stayed unavailable in four engines.

Reviewed the 81 preserved captures by inventory (ten routes at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 plus light settings). Sampled mobile Hunter, Marketplace, Company, Inbox, Passport and light settings visually. Branding, compact navigation, Geist/JetBrains Mono styling, token hierarchy, cards and spacing remain recognizable. Earlier light captures predate the selected-icon fix. Current theme checks cover computed colors, keyboard activation and reduced motion. Reviewed async status, error, restricted, pending, empty and uncertain states through code and browser assertions. Escape restores inbox focus. Loading precedes a real 502 on Chrome and Edge without false empty results. No claim of pixel parity, exhaustive contrast or assistive technology certification.

UX10. finance.tsx builds a local series from confirmed simulated transactions on the current page, labels USD cents, guards unsafe totals and exposes an alternative table. Chart keyboard and page scope matter independently of overflow. Desk projections, current-role reports, unknown fields and unrated dimensions cannot be read as platform-wide totals. No fabricated business series identified.

## R. Independent RG04 matrix

Each row combines observed production Chrome actions in b16-spring.mjs with the indicated API, isolated database or focused evidence. BrowserQualification is one harness. Native contention and deterministic late completion supplement browser use. Controlled providers and issuer bootstrap are test prerequisites.

| ID | Original obligation | Application interaction | API, database, concurrency or focused check | Evidence boundary | Result |
|---|---|---|---|---|---|
| J01 | Identity, onboarding, rotation, logout | Guest to callback, onboarding, role switch, refresh and sign-out | Session readback and rotated access, expiry test in b16-state | Controlled OAuth | Passed |
| J02 | Discovery, filters, stable identity, library separation | Filter and page results, save, reopen, switch account and suspend repo | Library and recent rereads drop restricted items, opaque cursor checks | No production provider | Passed |
| J03 | Immutable edition and independent consent | Edit draft, submit, separate denial, grant and revocation | Stale write 412 leaves grant intact, denied funding, immutableReview | Controlled maintainers | Passed |
| J04 | Pending, unknown, failed, confirmed and held funding | Observe intent and activation, reload restricted detail after contradiction | 409, funded list exclusion and restricted availability decoder, reconciliation IT | Simulation, no inferred hold reason | Passed |
| J05 | FIFO, capacity, reservation and expiry | Claim, join, leave, accept, check busy Open Race and expired offer | Eligibility reread plus competitionLastSlot and competitionCrossBounty contention | Native races complement UI | Passed |
| J06 | PR identity, revisions and independent review | Request changes, revise, accept and reject overdue work | 410 cutoff, retained attempt and seat, contributionAuthorityAndRollback and contributionFinancialHold | Controlled PR | Passed |
| J07 | Adjudication and separate financial authority | Controlled dispute, independent decision and settlement reservation | Gateway-bound decision, duplicate refusal and SQL payable check | Local issuer only | Passed |
| J08 | Edition-bound progress and grading | Enrol, finish lesson, assess, reload and open practice | Grade readback plus private cursor, edition mismatch and loop tests | Education only | Passed |
| J09 | Publication, current evidence and withdrawal | Publish work, invalidate, inspect card and Passport, print and withdraw | Test database correction, unrated reread and withdrawn access | Controlled correction | Passed |
| J10 | Authorized discovery, collections and introduction | Change seats, save, rename, remove, archive, compare and introduce | Fifth comparison 409, hidden entry displaced, authorized four reread, recipient acceptance | Controlled tenants | Passed |
| J11 | Permanent supersession | Withdraw and renew consent, revisit introduction and inbox | Old interest and notice absent, duplicate refused by durable uniqueness | Separate temporary hiding | Passed |
| J12 | Counts, lifecycle, destination, preferences and bulk | Read, archive, restore, navigate, change preferences and confirm bulk | Stale snapshot 412 then fresh zero unread, bounded polling test | Foreground polling | Passed |
| J13 | Independent MFA, inspection and restricted reports | Staff challenge, controlled MFA, inspect role reports and logout | Participant session survives, unsupported risk has no inspection, report-specific validator test | Bootstrap via controlled harness | Passed |
| J14 | Invalidate and reject stale work | Remove seat remotely, return to tab, observe lost actions, change roles | Visibility rediscovery, delayed completion rejected in b16-state, expiry cancels work | Delayed response isolated, no instant remote signal | Passed |
| J15 | Durability across restart | Interrupt successful preference reply, observe uncertainty, restart Spring, rediscover and check library | One intercepted success and persisted value, independent PostgreSQL snapshots | Controlled restart only | Passed |

## S. Requirement reconciliation

120 distinct requirements passed. Rechecked the 107 prior passes and the 13 closure items against the evidence above. Implementation paths are relative to frontend unless qualified.

| ID | Acceptance | Implementation | Evidence | CP9 finding | Final |
|---|---|---|---|---|---|
| TR01 | Fixed upstream configuration. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Loopback only | Passed |
| TR02 | Approved operation inventory. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | 73 mapped | Passed |
| TR03 | Participant and staff boundary separation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Host and realm checks | Passed |
| TR04 | Provider-only operation exclusion. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Provider routes excluded | Passed |
| TR05 | Authoritative status preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Upstream statuses retained | Passed |
| TR06 | Cookie attribute preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | CP9-01 corrected | Passed |
| TR07 | Multiple cookie preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Distinct cookies preserved | Passed |
| TR08 | Conditional and idempotency header preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Conditional headers survive | Passed |
| TR09 | Bounded request handling. | server/boundary.mjs and operations.json | Boundary rejects a 262145-byte request and enforces deadline | Timeout and body limit | Passed |
| TR10 | Protected no-store behavior. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | No cacheable protected reply | Passed |
| AU01 | Guest bootstrap. | participant, entry, setup and operator | BrowserQualification production UI | J01 guest CSRF | Passed |
| AU02 | OAuth initiation. | participant, entry, setup and operator | BrowserQualification production UI | Controlled initiation | Passed |
| AU03 | Approved callback navigation. | participant, entry, setup and operator | BrowserQualification production UI | Fixed callback | Passed |
| AU04 | Authoritative onboarding. | participant, entry, setup and operator | BrowserQualification production UI | Onboarding reread | Passed |
| AU05 | Current granted role selection. | participant, entry, setup and operator | BrowserQualification production UI | Role grant enforced | Passed |
| AU06 | Session rotation. | participant, entry, setup and operator | BrowserQualification production UI | Session rediscovered | Passed |
| AU07 | Session expiry. | participant, entry, setup and operator | b16-state expiry cancels outstanding work and clears subject | Expiry cancels work | Passed |
| AU08 | Logout and revocation. | participant, entry, setup and operator | BrowserQualification participant logout | Logout clears authority | Passed |
| AU09 | Independent operator session. | participant, entry, setup and operator | BrowserQualification independent operator | J13 separate session | Passed |
| AU10 | Production authentication fixture exclusion. | participant, entry, setup and operator | b16-graph production scan | Graph clean | Passed |
| ST01 | Participant cache scope. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Subject scoped | Passed |
| ST02 | Operator cache scope. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Realm scoped | Passed |
| ST03 | Account switching. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Account switch clears | Passed |
| ST04 | Organization switching. | scope, session-store and Live | Chrome seat selection and switch, membershipContinuityAndRevocation | Seat switch fences | Passed |
| ST05 | Role invalidation. | scope, session-store and Live | Role switches and delayed completion tests in b16-state | Role change retires work | Passed |
| ST06 | Session-generation invalidation. | scope, session-store and Live | Role switches and delayed completion tests in b16-state | Rotation clears generation | Passed |
| ST07 | Authorization-generation fencing. | scope, session-store and Live | State generation change | Authority epoch checked | Passed |
| ST08 | Obsolete response rejection. | scope, session-store and Live | State late completion | Delayed completion refused | Passed |
| ST09 | Non-sensitive cross-tab coordination. | scope, session-store and Live | b16-state actual BroadcastChannels carry only invalidation in the matching realm | Invalidation signals only | Passed |
| ST10 | Protected persistence exclusion. | scope, session-store and Live | Storage key check during funding, service inspection and b16-graph historical marker scan | Guest library exception only | Passed |
| MK01 | Canonical opportunity identity. | market, discovery and detail | State and practice detail | Canonical IDs retained | Passed |
| MK02 | Category exclusivity. | market, discovery and detail | Cross-category rejection plus marketplaceBrowse | No category substitution | Passed |
| MK03 | Authoritative search. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Server query | Passed |
| MK04 | Authoritative filters. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Server filters | Passed |
| MK05 | Authoritative sorting. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Server sort | Passed |
| MK06 | Pagination honesty. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Opaque page cursors | Passed |
| MK07 | Guest library isolation. | market, discovery and detail | Guest saved key absent on account login | J02 guest separation | Passed |
| MK08 | Authenticated library updates. | market, discovery and detail | Account save and recent write plus adapter conflict | J02 account reread | Passed |
| MK09 | Current repository disclosure. | market, discovery and detail | Chrome saved Discover detail before test repository suspension, then 404, no title in saved or recent lists | Suspension hides both lists | Passed |
| MK10 | Exact public specification. | market, discovery and detail | Funded detail and publicSpecificationAndReviewNotice | Exact detail preserved | Passed |
| GV01 | Draft ownership. | governance, funding and finance | Sponsor saves, reopens, edits and reopens draft, independentDraftsAndOrganizationRestriction | Sponsor scoped | Passed |
| GV02 | Conditional draft updates. | governance, funding and finance | Sponsor saves, reopens, edits and reopens draft, independentDraftsAndOrganizationRestriction | Edition validator | Passed |
| GV03 | Immutable proposal edition. | governance, funding and finance | Chrome proposal, separate maintainer decision and immutableReview | Immutable review | Passed |
| GV04 | Independent consent. | governance, funding and finance | Chrome proposal, separate maintainer decision and immutableReview | Separate maintainer | Passed |
| GV05 | Consent revocation. | governance, funding and finance | Independent maintainer Denied and Granted then Revoked via Chrome. Sponsor funding refused under both current consent versions | J03 stale 412 then revoked | Passed |
| GV06 | Authoritative funding initiation. | governance, funding and finance | Browser requires pending and 2756 cents, exact amount adapter checks | Consent rechecked | Passed |
| GV07 | Unknown outcome handling. | governance, funding and finance | Unknown, failed and confirmed without activation in Chrome plus bounded receipt polling and explicit retry key tests | No automatic retry | Passed |
| GV08 | Simulated confirmation presentation. | governance, funding and finance | Unknown, failed and confirmed without activation in Chrome plus bounded receipt polling and explicit retry key tests | Simulation explicit | Passed |
| GV09 | Quarantine preservation. | governance, funding and finance | Contradictory payment returned 409, funded browse suppressed, authoritative detail changed from Available to Restricted on reload. Private reason undisclosed | J04 restricted after 409 | Passed |
| GV10 | Exact monetary representation. | governance, funding and finance | Browser requires pending and 2756 cents, exact amount adapter checks | Integer cents | Passed |
| CW01 | Exclusive capacity. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | Exclusive queue | Passed |
| CW02 | Limited capacity. | work and Competition | Limited claim in Chrome and competitionLastSlot race | Limited claim | Passed |
| CW03 | Open Race behavior. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Open Race has no queue | Passed |
| CW04 | FIFO queue. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | FIFO promotion | Passed |
| CW05 | Reservation lifecycle. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | Offer consumed or expired | Passed |
| CW06 | Personal commitment limit. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Busy actor blocked | Passed |
| CW07 | Effective expiration. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Expired action disappears | Passed |
| CW08 | Stable contribution identity. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | PR retained | Passed |
| CW09 | Independent technical review. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | Independent decision | Passed |
| CW10 | Technical and financial separation. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | No technical payout | Passed |
| LP01 | Authoritative learning catalogue. | education and profile/publication | Published test curriculum read by Learner | Server catalogue | Passed |
| LP02 | Edition-bound progress. | education and profile/publication | Edition mismatch rejection and native learning tests | Edition cursor matched | Passed |
| LP03 | Authoritative assessment. | education and profile/publication | Browser quiz submission returned grade 100 from Spring | Grade reread | Passed |
| LP04 | Practice independence. | education and profile/publication | Browser practice, assessment, education-only disclosure and no professional evidence before review | Practice independent | Passed |
| LP05 | Educational evidence separation. | education and profile/publication | Browser practice, assessment, education-only disclosure and no professional evidence before review | Education labelled | Passed |
| LP06 | Professional evidence. | education and profile/publication | Accepted second revision projected into settings and published Passport | J09 accepted work | Passed |
| LP07 | Unrated dimensions. | education and profile/publication | Adapter rejects synthetic scores | Unrated preserved | Passed |
| LP08 | Publication controls. | education and profile/publication | Browser publication, private biography and withdrawal | Withdrawal enforced | Passed |
| LP09 | Passport visibility. | education and profile/publication | Browser Passport before and after withdrawal | Passport denied when hidden | Passed |
| LP10 | Evidence invalidation. | education and profile/publication | Controlled evidence correction and terminal check, Chrome fresh public card and Passport show unrated contribution and remove invalidated work | Correction removes item | Passed |
| RC01 | Current organization membership. | tenancy, tenant and introductions-api | Chrome seat selection and switch, membershipContinuityAndRevocation | Seat loss rechecked | Passed |
| RC02 | Authorized organization selection. | tenancy, tenant and introductions-api | Chrome seat selection and switch, membershipContinuityAndRevocation | Organization scoped | Passed |
| RC03 | Candidate disclosure. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Authorized candidates only | Passed |
| RC04 | Collection lifecycle. | tenancy, tenant and introductions-api | Chrome create, edit, add, remove, archive, remove Saved and Comparison and verify isolated seats | J10 lifecycle complete | Passed |
| RC05 | Comparison limits. | tenancy, tenant and introductions-api | Chrome four members, 409 on fifth, three visible after withdrawal, authorized replacement, database read confirms four | Fifth rejected | Passed |
| RC06 | Authorized introduction. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Current consent | Passed |
| RC07 | Recipient response. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Recipient acceptance | Passed |
| RC08 | Consent withdrawal. | tenancy, tenant and introductions-api | Hunter grant and withdrawal repeated twice with reload | Withdrawal hides | Passed |
| RC09 | Obsolete interest exclusion after re-consent. | tenancy, tenant and introductions-api | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | J11 old notice absent | Passed |
| RC10 | Lifetime introduction uniqueness. | tenancy, tenant and introductions-api | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | Duplicate refused | Passed |
| NT01 | Authorized inbox. | notices, polling and inbox | Browser projected practice notice | Scoped list | Passed |
| NT02 | Authoritative unread count. | notices, polling and inbox | Browser bulk count to zero | Unread reread | Passed |
| NT03 | Independent read and archive state. | notices, polling and inbox | Browser individual read, unread, archive and restore | Archive distinct | Passed |
| NT04 | Individual validators. | notices, polling and inbox | Individual update and bulk confirmation, individualAndBulkShareSnapshotBoundary | Item tag | Passed |
| NT05 | Preference validators. | notices, polling and inbox | Learning mute persisted across reload with preference tag | Preference conflict | Passed |
| NT06 | Bulk snapshot validator. | notices, polling and inbox | Individual update and bulk confirmation, individualAndBulkShareSnapshotBoundary | Old snapshot 412 | Passed |
| NT07 | Confirmed read-all. | notices, polling and inbox | Browser confirmation and adapter snapshot test | Fresh confirmation | Passed |
| NT08 | Authorized destination. | notices, polling and inbox | Browser Learner destination and adapter | Destination gated | Passed |
| NT09 | Bounded foreground polling. | notices, polling and inbox | Polling suite | Foreground bounded | Passed |
| NT10 | Consent-related invalidation. | notices, polling and inbox | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | Consent supersession | Passed |
| AD01 | Independent operator identity. | operator, staff and publication | Browser independent staff session | Isolated staff | Passed |
| AD02 | Existing challenge and MFA behavior. | operator, staff and publication | Controlled MFA under trusted Chrome | MFA controlled | Passed |
| AD03 | Domain-specific reports. | operator, staff and publication | Chrome Moderator common reports, users, repositories and bounties, Verification administrator, Dispute and all seven Finance areas under distinct operator sessions | J13 role reports | Passed |
| AD04 | Unsupported report presentation. | operator, staff and publication | Moderator risk area shows unavailable and no inspection action | Unsupported risk gated | Passed |
| AD05 | Authorized inspection. | operator, staff and publication | Moderator target inspection confirmed by Spring | Target tag | Passed |
| AD06 | Independent financial decision evidence. | operator.ts, staff.tsx, boundary.mjs and native controlledAction | Independent operator decisions with approved gateway, replay, unchanged dispute funds and payable balance | J07 separate proof | Passed |
| AD07 | Account settings isolation. | operator, staff and publication | Persisted account headline survives stale preference 412, muted category remains saved, no false success. Dedicated 403 invalidation test | Headline survives conflict | Passed |
| AD08 | Publication settings isolation. | operator, staff and publication | Publication and consent forms saved separately and reread | Publication independent | Passed |
| AD09 | Recruitment settings isolation. | operator, staff and publication | Publication and consent forms saved separately and reread | Consent isolated | Passed |
| AD10 | Notification preference isolation. | operator, staff and publication | Independent notification preference save and reload | Preferences independently saved | Passed |
| UX01 | F15 design preservation. | WorkspaceShell, Resource and useCommand | F15 mobile and desktop review, 80 overflow checks, keyboard and motion checks, selected icon correction and computed colors on both themes | Sampled F15 continuity | Passed |
| UX02 | Responsive layout. | WorkspaceShell, Resource and useCommand | 80 full-page Chrome overflow assertions across ten routes | 80 overflow checks | Passed |
| UX03 | Light and dark themes. | WorkspaceShell, Resource and useCommand | Keyboard activates light and dark settings | Theme contrast sampled | Passed |
| UX04 | Reduced motion. | WorkspaceShell, Resource and useCommand | Reduced motion media and no running animation in settings | Reduced animation | Passed |
| UX05 | Keyboard navigation. | WorkspaceShell, Resource and useCommand | Theme activation, keyboard dismissal and focus return in inbox | Keyboard controls | Passed |
| UX06 | Focus restoration. | WorkspaceShell, Resource and useCommand | Chrome Escape restores read-all trigger | Escape returns focus | Passed |
| UX07 | Accessible asynchronous feedback. | WorkspaceShell, Resource and useCommand | Status roles checked on loading, saved, conflict and uncertain preference save plus unavailable Refresh. Keyboard Escape restores inbox focus | Status announcements present | Passed |
| UX08 | Loading and empty-state distinction. | WorkspaceShell, Resource and useCommand | Held session on Chrome and Edge until loading visible. HTTP 502 removes loading without false empty view. Real archived inbox empty state | Loading precedes failure | Passed |
| UX09 | Unknown and unavailable-state distinction. | WorkspaceShell, Resource and useCommand | Unknown receipt and unavailable backend produce distinct messaging | Uncertainty distinct | Passed |
| UX10 | Dashboard data integrity. | WorkspaceShell, Resource and useCommand | Authorized desks and explicit empty and unavailable states reviewed. Current page chart, keyboard and table, role-scoped reports, cursor and private progress tests | Page chart scoped | Passed |
| RG01 | Historical backend regression. | native runner, Node suites and architecture verifier | 66 unit/architecture and 197 native | 263 backend | Passed |
| RG02 | Historical frontend regression. | native runner, Node suites and architecture verifier | 603 frontend including F14 A-J | 603 historical | Passed |
| RG03 | Original F14 scenarios. | native runner, Node suites and architecture verifier | 603 frontend including F14 A-J | A through J included | Passed |
| RG04 | Authoritative journey coverage. | native runner, Node suites and architecture verifier | J01 through J15 in targeted closure report, production Chrome, isolated Spring and PostgreSQL, domain and generation checks | See matrix R | Passed |
| RG05 | Strict TypeScript. | native runner, Node suites and architecture verifier | Full strict tsc and production build | Strict clean | Passed |
| RG06 | ESLint. | native runner, Node suites and architecture verifier | Full ESLint, zero warnings | Zero warnings | Passed |
| RG07 | Production build. | native runner, Node suites and architecture verifier | Single worker, 22 shells | 22 generated | Passed |
| RG08 | Production fixture isolation. | native runner, Node suites and architecture verifier | b16-graph direct and transitive scan, 38 static and 263 server files | 301 scripts | Passed |
| RG09 | Architecture inventory verification. | native runner, Node suites and architecture verifier | architecture/verify.mjs | Inventory stable | Passed |
| RG10 | Git and historical evidence integrity. | native runner, Node suites and architecture verifier | Branch, HEAD, ancestor and recovery checks, empty index | See Y | Passed |

## T–U. Reliability review

In IdentityIT, independentFinancialReconciliation and interruptedEvidence now run the specific repository refresh inside withEarlierDeliveriesLocked. The pre-existing test-only isolation locks older eligible deliveries on a separate connection and rolls back afterward. This prevents unrelated retry work consuming the fixture's turn. The financial obligation and replay checks, interrupted evidence denials and existing stale synchronization race remain. No assertions were removed. These two cases do not measure global worker fairness. Backend production sources are unchanged.

CP9-03. Earlier guest practice Save timed out at 20 seconds after navigation. Request timing instrumentation showed guest session 401 and opportunities 200. Low available memory was observed during qualification, with no demonstrated causal link. Subsequent targeted success and the bounded CP9 run did not reproduce the stall. A slow first action may still require recovery. No evidence of a lost confirmed write. J02 is exercised successfully. Preserve diagnostics and measure hydration, readiness, network and first interaction latency on repeated cold starts in B17.

## V–W. Final verification and architecture

| Unique regression groups | Passed |
|---|---:|
| Maven unit and architecture | 66 |
| PostgreSQL 17 native | 197 |
| Historical Node including all F14 A–J groups | 603 |
| B16 adapters, scope, polling and TLS | 31 |
| Chrome secure realms | 1 |
| BrowserQualification | 1 |
| Total | 899 |

Final failures, errors and skips were zero. Historical baseline 866. The focused cookie suite ran twice separately (first red, then green) before inclusion in the 31. Chrome had one prior bind failure. Repeated checks, four unavailable runs, 15 journeys, 80 overflow assertions, migration and restart checks and F14 groups add no unique tests.

Prettier, zero-warning ESLint, generated Next types, strict nonincremental TypeScript, one-worker production build (22/22), graph, architecture verifier, draft checks and Redocly minimal lint of both OpenAPI descriptions passed. PowerShell surfaced Redocly stderr as NativeCommandError alongside successful validation and exit 0. Flyway applied 25 then zero and validated checksums. All historical migration paths match HEAD. PostgreSQL restart snapshots matched. Inventory remains 53 tables, 73 operations, 95 schemas, 30 events, 32 policies and 85 service members (67 remote and 18 client). B15 inventory checks retained. No new dependency, canonical capability or production schema change. Browser suites require local trust, engines and controlled infrastructure outside the hosted job.

## X–Y. Scope, limitations and handoff

Serialized on Windows with 8 GiB RAM. Free disk began at 8.74 GiB and ended at 8.07 GiB. Sampled available RAM included 640 MiB during native tests and 1377 MiB before browser qualification. Samples are not peak measurements. Retained prior evidence and isolated harness data. No duplicate capture set. Both native harnesses stopped their clusters.

All ten rows are non-blocking for local B16 within the listed scope. No further B16 approval is needed. The final column identifies where a different product or trust boundary needs explicit authority. B17 items are handoff only.

| B16 scope | Impact and basis | B17 obligation | New approval |
|---|---|---|---|
| Simulated finance | J04/07 cannot move money | Maintain simulation until separately authorized | Required for live funds |
| Controlled providers | J01/06 do not prove live provisioning | Qualify provider credentials and callbacks | Before live configuration |
| Controlled staff gateway | J13 and AD06 cannot establish deployed trust | Provision issuer, MFA and rotation independently | Before live provisioning |
| Local execution | Workflow parsed, hosted runners untested | Obtain hosted runs | Separate integration authorization |
| Local scale | Small isolated dataset, no capacity conclusion | Measure latency and load | No scope change |
| Chrome authenticated | Edge, Firefox and WebKit covered unavailable only | Extend signed-in matrix | No |
| Emulated widths | No physical touch or device evidence | Test real devices | No |
| Keyboard and status semantics | No screen-reader session | Check announcements and navigation with assistive technology | No |
| Bounded cold run | CP9-03 remains a latency risk | Profile cold Save | No |
| Event-driven rediscovery | J14 can leave stale display until revalidation, server authorization remains required | Measure detection window | Required for new push architecture |

The index remained empty. Local upstream comparison 0/0 without fetch. All 34 F00–F17 and B00–B15 milestones are reachable. backup/f15-recovery remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Git whitespace and path/content screening found no unexpected artifacts, private key blocks or recognized credential patterns. Pattern checks are not a guarantee. No staging, commit, push, branch change or B17 work.

## Z. Final disposition

B16 FINAL ENGINEERING AUDIT — PASSED WITH DOCUMENTED LIMITATIONS

## File inventory

47 modified and 49 untracked. Status M denotes tracked edits and ?? denotes new files. Primary classification only.

| Status | Classification | Path |
|---|---|---|
| M | CI configuration | `.github/workflows/backend.yml` |
| M | Backend test infrastructure | `backend/src/test/java/com/mergebase/admin/infrastructure/ResolutionProbe.java` |
| M | Backend test infrastructure | `backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java` |
| M | Architecture verification | `docs/F17_SOURCE_INDEX.md` |
| M | Application composition | `frontend/next.config.ts` |
| M | Authentication | `frontend/src/app/(identity)/auth/connect-github/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/auth/recovery/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/auth/sign-in/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/auth/sign-up/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/auth/verify/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/layout.tsx` |
| M | Authentication | `frontend/src/app/(identity)/onboarding/complete/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/onboarding/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/company/[[...path]]/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/funder/[[...path]]/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/hunter/[[...path]]/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/learner/[[...path]]/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/maintainer/[[...path]]/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/notifications/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/page.tsx` |
| M | Authentication | `frontend/src/app/(identity)/workspace/settings/[[...path]]/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/bounties/[id]/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/bounties/create/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/bounties/drafts/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/issues/[id]/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/layout.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/practice/[id]/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/requests/[id]/page.tsx` |
| M | Application composition | `frontend/src/app/(workflows)/requests/create/page.tsx` |
| M | Application composition | `frontend/src/app/admin/[[...path]]/page.tsx` |
| M | Application composition | `frontend/src/app/companies/[slug]/page.tsx` |
| M | Application composition | `frontend/src/app/developers/[slug]/[[...path]]/page.tsx` |
| M | Application composition | `frontend/src/app/layout.tsx` |
| M | Application composition | `frontend/src/app/learn/[[...path]]/page.tsx` |
| M | Application composition | `frontend/src/app/marketplace/page.tsx` |
| M | Application composition | `frontend/src/app/practice/page.tsx` |
| M | Application composition | `frontend/src/components/layout/application.tsx` |
| M | Application composition | `frontend/src/components/layout/shell.tsx` |
| M | Domain integration | `frontend/src/features/company/introduction.tsx` |
| M | Presentation | `frontend/src/features/company/shared.tsx` |
| M | Presentation | `frontend/src/features/hunter/common.tsx` |
| M | Authentication | `frontend/src/features/identity/frame.tsx` |
| M | Presentation | `frontend/src/features/marketplace/market.tsx` |
| M | Presentation | `frontend/src/features/notifications/hub.css` |
| M | Domain integration | `frontend/src/features/preview/index.ts` |
| M | Domain integration | `frontend/src/features/preview/workspace.tsx` |
| M | Backend test infrastructure | `scripts/verify-native.ps1` |
| ?? | Backend test infrastructure | `backend/src/test/java/com/mergebase/identity/infrastructure/BrowserQualification.java` |
| ?? | Documentation | `docs/B16_FINAL_AUDIT.md` |
| ?? | Documentation | `docs/B16_IMPLEMENTATION_REPORT.md` |
| ?? | Documentation | `docs/B16_VERIFICATION.md` |
| ?? | Transport | `frontend/operations.json` |
| ?? | Security | `frontend/server/boundary.mjs` |
| ?? | Transport | `frontend/server/local.mjs` |
| ?? | Security | `frontend/server/tls.mjs` |
| ?? | Application composition | `frontend/src/components/layout/workspace-shell.tsx` |
| ?? | Authentication | `frontend/src/features/admin/staff.tsx` |
| ?? | Domain integration | `frontend/src/features/company/introductions-api.tsx` |
| ?? | Domain integration | `frontend/src/features/company/tenant.tsx` |
| ?? | Domain integration | `frontend/src/features/company/weave.tsx` |
| ?? | Authentication | `frontend/src/features/identity/desk.tsx` |
| ?? | Authentication | `frontend/src/features/identity/entry.tsx` |
| ?? | Authentication | `frontend/src/features/identity/live.tsx` |
| ?? | Authentication | `frontend/src/features/identity/participant-controls.tsx` |
| ?? | Domain integration | `frontend/src/features/learning/education.tsx` |
| ?? | Domain integration | `frontend/src/features/marketplace/branches.tsx` |
| ?? | Domain integration | `frontend/src/features/marketplace/detail.tsx` |
| ?? | Domain integration | `frontend/src/features/marketplace/discovery.tsx` |
| ?? | Domain integration | `frontend/src/features/notifications/inbox.tsx` |
| ?? | Domain integration | `frontend/src/features/profile/publication.tsx` |
| ?? | Domain integration | `frontend/src/features/workflows/finance.tsx` |
| ?? | Domain integration | `frontend/src/features/workflows/governance.tsx` |
| ?? | Domain integration | `frontend/src/features/workflows/work.tsx` |
| ?? | API adapters | `frontend/src/services/api/decode.ts` |
| ?? | API adapters | `frontend/src/services/api/education.ts` |
| ?? | API adapters | `frontend/src/services/api/funding.ts` |
| ?? | API adapters | `frontend/src/services/api/governance.ts` |
| ?? | API adapters | `frontend/src/services/api/market.ts` |
| ?? | API adapters | `frontend/src/services/api/notices.ts` |
| ?? | Authentication | `frontend/src/services/api/operator.ts` |
| ?? | Authentication | `frontend/src/services/api/participant.ts` |
| ?? | State management | `frontend/src/services/api/polling.ts` |
| ?? | API adapters | `frontend/src/services/api/profile.ts` |
| ?? | State management | `frontend/src/services/api/scope.ts` |
| ?? | State management | `frontend/src/services/api/session-store.ts` |
| ?? | API adapters | `frontend/src/services/api/tenancy.ts` |
| ?? | Transport | `frontend/src/services/api/transport.ts` |
| ?? | API adapters | `frontend/src/services/api/work.ts` |
| ?? | API adapters | `frontend/tests/b16-adapters.mjs` |
| ?? | Security | `frontend/tests/b16-boundary.mjs` |
| ?? | Architecture verification | `frontend/tests/b16-graph.mjs` |
| ?? | Browser verification | `frontend/tests/b16-https.mjs` |
| ?? | State management | `frontend/tests/b16-polling.mjs` |
| ?? | Browser verification | `frontend/tests/b16-spring.mjs` |
| ?? | State management | `frontend/tests/b16-state.mjs` |
| ?? | Browser verification | `frontend/tests/b16-unavailable.mjs` |
