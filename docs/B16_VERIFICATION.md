# B16 verification register

The original identifiers and expectations are preserved. Implementation references are relative to frontend unless specified. State denotes tests/b16-state.mjs. Pending rows have no conclusive application qualification. Focused checks do not establish the entire journey.

| ID | Expected behavior | Implementation | Evidence | Disposition |
| --- | --- | --- | --- | --- |
| TR01 | Fixed upstream configuration. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR02 | Approved operation inventory. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR03 | Participant and staff boundary separation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR04 | Provider-only operation exclusion. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR05 | Authoritative status preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR06 | Cookie attribute preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR07 | Multiple cookie preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR08 | Conditional and idempotency header preservation. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| TR09 | Bounded request handling. | server/boundary.mjs and operations.json | Boundary rejects a 262145-byte request and enforces deadline | Passed |
| TR10 | Protected no-store behavior. | server/boundary.mjs and operations.json | Chrome HTTPS and boundary suites | Passed |
| AU01 | Guest bootstrap. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU02 | OAuth initiation. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU03 | Approved callback navigation. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU04 | Authoritative onboarding. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU05 | Current granted role selection. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU06 | Session rotation. | participant, entry, setup and operator | BrowserQualification production UI | Passed |
| AU07 | Session expiry. | participant, entry, setup and operator | b16-state expiry cancels outstanding work and clears subject | Passed |
| AU08 | Logout and revocation. | participant, entry, setup and operator | BrowserQualification participant logout | Passed |
| AU09 | Independent operator session. | participant, entry, setup and operator | BrowserQualification independent operator | Passed |
| AU10 | Production authentication fixture exclusion. | participant, entry, setup and operator | b16-graph production scan | Passed |
| ST01 | Participant cache scope. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Passed |
| ST02 | Operator cache scope. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Passed |
| ST03 | Account switching. | scope, session-store and Live | Scoped reads, participant rotations and independent staff logout in BrowserQualification | Passed |
| ST04 | Organization switching. | scope, session-store and Live | Chrome seat selection and switch, membershipContinuityAndRevocation | Passed |
| ST05 | Role invalidation. | scope, session-store and Live | Role switches and delayed completion tests in b16-state | Passed |
| ST06 | Session-generation invalidation. | scope, session-store and Live | Role switches and delayed completion tests in b16-state | Passed |
| ST07 | Authorization-generation fencing. | scope, session-store and Live | State generation change | Passed |
| ST08 | Obsolete response rejection. | scope, session-store and Live | State late completion | Passed |
| ST09 | Non-sensitive cross-tab coordination. | scope, session-store and Live | b16-state actual BroadcastChannels carry only invalidation in the matching realm | Passed |
| ST10 | Protected persistence exclusion. | scope, session-store and Live | Storage key check during funding, service inspection and b16-graph historical marker scan | Passed |
| MK01 | Canonical opportunity identity. | market, discovery and detail | State and practice detail | Passed |
| MK02 | Category exclusivity. | market, discovery and detail | Cross-category rejection plus marketplaceBrowse | Passed |
| MK03 | Authoritative search. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Passed |
| MK04 | Authoritative filters. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Passed |
| MK05 | Authoritative sorting. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Passed |
| MK06 | Pagination honesty. | market, discovery and detail | Chrome search, facet, newest, second page and authoritative totals | Passed |
| MK07 | Guest library isolation. | market, discovery and detail | Guest saved key absent on account login | Passed |
| MK08 | Authenticated library updates. | market, discovery and detail | Account save and recent write plus adapter conflict | Passed |
| MK09 | Current repository disclosure. | market, discovery and detail | Chrome saved Discover detail before test repository suspension, then 404, no title in saved or recent lists | Passed |
| MK10 | Exact public specification. | market, discovery and detail | Funded detail and publicSpecificationAndReviewNotice | Passed |
| GV01 | Draft ownership. | governance, funding and finance | Sponsor saves, reopens, edits and reopens draft, independentDraftsAndOrganizationRestriction | Passed |
| GV02 | Conditional draft updates. | governance, funding and finance | Sponsor saves, reopens, edits and reopens draft, independentDraftsAndOrganizationRestriction | Passed |
| GV03 | Immutable proposal edition. | governance, funding and finance | Chrome proposal, separate maintainer decision and immutableReview | Passed |
| GV04 | Independent consent. | governance, funding and finance | Chrome proposal, separate maintainer decision and immutableReview | Passed |
| GV05 | Consent revocation. | governance, funding and finance | Independent maintainer Denied and Granted then Revoked via Chrome. Sponsor funding refused under both current consent versions | Passed |
| GV06 | Authoritative funding initiation. | governance, funding and finance | Browser requires pending and 2756 cents, exact amount adapter checks | Passed |
| GV07 | Unknown outcome handling. | governance, funding and finance | Unknown, failed and confirmed without activation in Chrome plus bounded receipt polling and explicit retry key tests | Passed |
| GV08 | Simulated confirmation presentation. | governance, funding and finance | Unknown, failed and confirmed without activation in Chrome plus bounded receipt polling and explicit retry key tests | Passed |
| GV09 | Quarantine preservation. | governance, funding and finance | Contradictory payment returned 409, funded browse suppressed, authoritative detail changed from Available to Restricted on reload. Private reason undisclosed | Passed |
| GV10 | Exact monetary representation. | governance, funding and finance | Browser requires pending and 2756 cents, exact amount adapter checks | Passed |
| CW01 | Exclusive capacity. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | Passed |
| CW02 | Limited capacity. | work and Competition | Limited claim in Chrome and competitionLastSlot race | Passed |
| CW03 | Open Race behavior. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Passed |
| CW04 | FIFO queue. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | Passed |
| CW05 | Reservation lifecycle. | work and Competition | Exclusive join, leave, FIFO rank, offer, acceptance and native reserved counts | Passed |
| CW06 | Personal commitment limit. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Passed |
| CW07 | Effective expiration. | work and Competition | competitionCrossBounty, competitionLogicalExpiration and competitionReservationExclusion with server eligibility and refresh-only Until | Passed |
| CW08 | Stable contribution identity. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | Passed |
| CW09 | Independent technical review. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | Passed |
| CW10 | Technical and financial separation. | work and Competition | Browser changes, stable PR revision, independent acceptance and unchanged payable balance | Passed |
| LP01 | Authoritative learning catalogue. | education and profile/publication | Published test curriculum read by Learner | Passed |
| LP02 | Edition-bound progress. | education and profile/publication | Edition mismatch rejection and native learning tests | Passed |
| LP03 | Authoritative assessment. | education and profile/publication | Browser quiz submission returned grade 100 from Spring | Passed |
| LP04 | Practice independence. | education and profile/publication | Browser practice, assessment, education-only disclosure and no professional evidence before review | Passed |
| LP05 | Educational evidence separation. | education and profile/publication | Browser practice, assessment, education-only disclosure and no professional evidence before review | Passed |
| LP06 | Professional evidence. | education and profile/publication | Accepted second revision projected into settings and published Passport | Passed |
| LP07 | Unrated dimensions. | education and profile/publication | Adapter rejects synthetic scores | Passed |
| LP08 | Publication controls. | education and profile/publication | Browser publication, private biography and withdrawal | Passed |
| LP09 | Passport visibility. | education and profile/publication | Browser Passport before and after withdrawal | Passed |
| LP10 | Evidence invalidation. | education and profile/publication | Controlled evidence correction and terminal check, Chrome fresh public card and Passport show unrated contribution and remove invalidated work | Passed |
| RC01 | Current organization membership. | tenancy, tenant and introductions-api | Chrome seat selection and switch, membershipContinuityAndRevocation | Passed |
| RC02 | Authorized organization selection. | tenancy, tenant and introductions-api | Chrome seat selection and switch, membershipContinuityAndRevocation | Passed |
| RC03 | Candidate disclosure. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Passed |
| RC04 | Collection lifecycle. | tenancy, tenant and introductions-api | Chrome create, edit, add, remove, archive, remove Saved and Comparison and verify isolated seats | Passed |
| RC05 | Comparison limits. | tenancy, tenant and introductions-api | Chrome four members, 409 on fifth, three visible after withdrawal, authorized replacement, database read confirms four | Passed |
| RC06 | Authorized introduction. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Passed |
| RC07 | Recipient response. | tenancy, tenant and introductions-api | Browser candidate disclosure, send and independent recipient acceptance | Passed |
| RC08 | Consent withdrawal. | tenancy, tenant and introductions-api | Hunter grant and withdrawal repeated twice with reload | Passed |
| RC09 | Obsolete interest exclusion after re-consent. | tenancy, tenant and introductions-api | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | Passed |
| RC10 | Lifetime introduction uniqueness. | tenancy, tenant and introductions-api | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | Passed |
| NT01 | Authorized inbox. | notices, polling and inbox | Browser projected practice notice | Passed |
| NT02 | Authoritative unread count. | notices, polling and inbox | Browser bulk count to zero | Passed |
| NT03 | Independent read and archive state. | notices, polling and inbox | Browser individual read, unread, archive and restore | Passed |
| NT04 | Individual validators. | notices, polling and inbox | Individual update and bulk confirmation, individualAndBulkShareSnapshotBoundary | Passed |
| NT05 | Preference validators. | notices, polling and inbox | Learning mute persisted across reload with preference tag | Passed |
| NT06 | Bulk snapshot validator. | notices, polling and inbox | Individual update and bulk confirmation, individualAndBulkShareSnapshotBoundary | Passed |
| NT07 | Confirmed read-all. | notices, polling and inbox | Browser confirmation and adapter snapshot test | Passed |
| NT08 | Authorized destination. | notices, polling and inbox | Browser Learner destination and adapter | Passed |
| NT09 | Bounded foreground polling. | notices, polling and inbox | Polling suite | Passed |
| NT10 | Consent-related invalidation. | notices, polling and inbox | Temporary publication restoration, permanent recruitment exclusion and fresh send rejected with 409 | Passed |
| AD01 | Independent operator identity. | operator, staff and publication | Browser independent staff session | Passed |
| AD02 | Existing challenge and MFA behavior. | operator, staff and publication | Controlled MFA under trusted Chrome | Passed |
| AD03 | Domain-specific reports. | operator, staff and publication | Chrome Moderator common reports, users, repositories and bounties, Verification administrator, Dispute and all seven Finance areas under distinct operator sessions | Passed |
| AD04 | Unsupported report presentation. | operator, staff and publication | Moderator risk area shows unavailable and no inspection action | Passed |
| AD05 | Authorized inspection. | operator, staff and publication | Moderator target inspection confirmed by Spring | Passed |
| AD06 | Independent financial decision evidence. | operator.ts, staff.tsx, boundary.mjs and native controlledAction | Independent operator decisions with approved gateway, replay, unchanged dispute funds and payable balance | Passed |
| AD07 | Account settings isolation. | operator, staff and publication | Persisted account headline survives stale preference 412, muted category remains saved, no false success. Dedicated 403 invalidation test | Passed |
| AD08 | Publication settings isolation. | operator, staff and publication | Publication and consent forms saved separately and reread | Passed |
| AD09 | Recruitment settings isolation. | operator, staff and publication | Publication and consent forms saved separately and reread | Passed |
| AD10 | Notification preference isolation. | operator, staff and publication | Independent notification preference save and reload | Passed |
| UX01 | F15 design preservation. | WorkspaceShell, Resource and useCommand | F15 mobile and desktop review, 80 overflow checks, keyboard and motion checks, selected icon correction and computed colors on both themes | Passed |
| UX02 | Responsive layout. | WorkspaceShell, Resource and useCommand | 80 full-page Chrome overflow assertions across ten routes | Passed |
| UX03 | Light and dark themes. | WorkspaceShell, Resource and useCommand | Keyboard activates light and dark settings | Passed |
| UX04 | Reduced motion. | WorkspaceShell, Resource and useCommand | Reduced motion media and no running animation in settings | Passed |
| UX05 | Keyboard navigation. | WorkspaceShell, Resource and useCommand | Theme activation, keyboard dismissal and focus return in inbox | Passed |
| UX06 | Focus restoration. | WorkspaceShell, Resource and useCommand | Chrome Escape restores read-all trigger | Passed |
| UX07 | Accessible asynchronous feedback. | WorkspaceShell, Resource and useCommand | Status roles checked on loading, saved, conflict and uncertain preference save plus unavailable Refresh. Keyboard Escape restores inbox focus | Passed |
| UX08 | Loading and empty-state distinction. | WorkspaceShell, Resource and useCommand | Held session on Chrome and Edge until loading visible. HTTP 502 removes loading without false empty view. Real archived inbox empty state | Passed |
| UX09 | Unknown and unavailable-state distinction. | WorkspaceShell, Resource and useCommand | Unknown receipt and unavailable backend produce distinct messaging | Passed |
| UX10 | Dashboard data integrity. | WorkspaceShell, Resource and useCommand | Authorized desks and explicit empty and unavailable states reviewed. Current page chart, keyboard and table, role-scoped reports, cursor and private progress tests | Passed |
| RG01 | Historical backend regression. | native runner, Node suites and architecture verifier | 66 unit/architecture and 197 native | Passed |
| RG02 | Historical frontend regression. | native runner, Node suites and architecture verifier | 603 frontend including F14 A-J | Passed |
| RG03 | Original F14 scenarios. | native runner, Node suites and architecture verifier | 603 frontend including F14 A-J | Passed |
| RG04 | Authoritative journey coverage. | native runner, Node suites and architecture verifier | J01 through J15 in targeted closure report, production Chrome, isolated Spring and PostgreSQL, domain and generation checks | Passed |
| RG05 | Strict TypeScript. | native runner, Node suites and architecture verifier | Full strict tsc and production build | Passed |
| RG06 | ESLint. | native runner, Node suites and architecture verifier | Full ESLint, zero warnings | Passed |
| RG07 | Production build. | native runner, Node suites and architecture verifier | Single worker, 22 shells | Passed |
| RG08 | Production fixture isolation. | native runner, Node suites and architecture verifier | b16-graph direct and transitive scan, 38 static and 263 server files | Passed |
| RG09 | Architecture inventory verification. | native runner, Node suites and architecture verifier | architecture/verify.mjs | Passed |
| RG10 | Git and historical evidence integrity. | native runner, Node suites and architecture verifier | Branch, HEAD, ancestor and recovery checks, empty index | Passed |

## Current reconciliation

The [independent CP9 review](B16_FINAL_AUDIT.md) confirmed all 120 requirements and all 15 journeys. The product owner accepted the local result with documented limitations.

120 passed including RG04. The targeted report links the fifteen journeys to the application, API and persistence evidence. The original 107 passes remain preserved. AD06 uses controlled independent authority. No pending or waived requirement. The Stage A snapshot retains historical limitation labels for traceability.

## Stage A starting inventory

The original implementation and evidence columns above identify the consumer and available checks. Each row below requires a reproducible assertion of its expected outcome with the indicated prerequisites. The ten previous limitations remain B16 work until verified. None is waived or reassigned to B17. Source names refer to frontend services/api or feature files unless qualified.

| Requirement | Starting state | Gap | Source / prerequisite / verification | Closure criterion |
| --- | --- | --- | --- | --- |
| `TR09` | Implemented, verification pending | Missing verification | server/boundary.mjs / isolated HTTPS / exercise request and timeout ceilings | Bounded request handling. |
| `AU07` | Implemented, verification pending | Missing verification | session-store.ts / expiring session / dismiss mounted data and rediscover | Session expiry. |
| `ST01` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Participant cache scope. |
| `ST02` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Operator cache scope. |
| `ST03` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Account switching. |
| `ST04` | Documented limitation | Prove seat reload and loss of membership | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Organization switching. |
| `ST05` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Role invalidation. |
| `ST06` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Session-generation invalidation. |
| `ST09` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Non-sensitive cross-tab coordination. |
| `ST10` | Implemented, verification pending | Missing verification | scope.ts, session-store.ts, tenant.tsx / separate contexts / delay reads through identity and authority changes and inspect storage | Protected persistence exclusion. |
| `MK02` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Category exclusivity. |
| `MK03` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Authoritative search. |
| `MK04` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Authoritative filters. |
| `MK05` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Authoritative sorting. |
| `MK06` | Documented limitation | Complete cursor controls and prove no global inference | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Pagination honesty. |
| `MK09` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Current repository disclosure. |
| `MK10` | Implemented, verification pending | Missing verification | market.ts, discovery.tsx / published and restricted fixtures / compare pages and detail to current authorized projections | Exact public specification. |
| `GV01` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Draft ownership. |
| `GV02` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Conditional draft updates. |
| `GV03` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Immutable proposal edition. |
| `GV04` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Independent consent. |
| `GV05` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Consent revocation. |
| `GV06` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Authoritative funding initiation. |
| `GV07` | Documented limitation | Verify ambiguous mutation reconciliation without retry | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Unknown outcome handling. |
| `GV08` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Simulated confirmation presentation. |
| `GV09` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Quarantine preservation. |
| `GV10` | Implemented, verification pending | Missing verification | governance.ts, funding.ts / independent actors and payment fixture / check editions, denial, activation, holds and history after reload | Exact monetary representation. |
| `CW01` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Exclusive capacity. |
| `CW02` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Limited capacity. |
| `CW03` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Open Race behavior. |
| `CW04` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | FIFO queue. |
| `CW05` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Reservation lifecycle. |
| `CW06` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Personal commitment limit. |
| `CW07` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Effective expiration. |
| `CW08` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Stable contribution identity. |
| `CW09` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Independent technical review. |
| `CW10` | Implemented, verification pending | Missing verification | work.ts, workflows/work.tsx / competing Hunters and provider / verify capacity, immutable attempts and review outcomes against PostgreSQL | Technical and financial separation. |
| `LP02` | Implemented, verification pending | Missing verification | education.ts, profile.ts / curriculum and accepted contribution / recheck edition, disclosure and invalidation on reload | Edition-bound progress. |
| `LP04` | Implemented, verification pending | Missing verification | education.ts, profile.ts / curriculum and accepted contribution / recheck edition, disclosure and invalidation on reload | Practice independence. |
| `LP05` | Implemented, verification pending | Missing verification | education.ts, profile.ts / curriculum and accepted contribution / recheck edition, disclosure and invalidation on reload | Educational evidence separation. |
| `LP06` | Implemented, verification pending | Missing verification | education.ts, profile.ts / curriculum and accepted contribution / recheck edition, disclosure and invalidation on reload | Professional evidence. |
| `LP10` | Implemented, verification pending | Missing verification | education.ts, profile.ts / curriculum and accepted contribution / recheck edition, disclosure and invalidation on reload | Evidence invalidation. |
| `RC01` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Current organization membership. |
| `RC02` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Authorized organization selection. |
| `RC03` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Candidate disclosure. |
| `RC04` | Documented limitation | Implement collection editing and verify lifecycle | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Collection lifecycle. |
| `RC05` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Comparison limits. |
| `RC06` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Authorized introduction. |
| `RC07` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Recipient response. |
| `RC09` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Obsolete interest exclusion after re-consent. |
| `RC10` | Implemented, verification pending | Missing verification | tenancy.ts, tenant.tsx / two organizations and recipient / compare current projections across seat and consent changes | Lifetime introduction uniqueness. |
| `NT04` | Implemented, verification pending | Missing verification | notices.ts, inbox.tsx / projected notices / mutate independent tags and invalidate after withdrawal | Individual validators. |
| `NT06` | Implemented, verification pending | Missing verification | notices.ts, inbox.tsx / projected notices / mutate independent tags and invalidate after withdrawal | Bulk snapshot validator. |
| `NT10` | Implemented, verification pending | Missing verification | notices.ts, inbox.tsx / projected notices / mutate independent tags and invalidate after withdrawal | Consent-related invalidation. |
| `AD03` | Documented limitation | Exercise all supported role projections | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Domain-specific reports. |
| `AD04` | Documented limitation | Show unsupported separately from denial | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Unsupported report presentation. |
| `AD06` | Blocked | Integration required for independent gateway proof and staff decisions | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Independent financial decision evidence. |
| `AD07` | Implemented, verification pending | Missing verification | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Account settings isolation. |
| `AD08` | Implemented, verification pending | Missing verification | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Publication settings isolation. |
| `AD09` | Implemented, verification pending | Missing verification | operator.ts, staff.tsx, publication.tsx / independent realms / exercise role-specific report or independent settings save and rejection | Recruitment settings isolation. |
| `UX01` | Documented limitation | Compare dashboard layout and chart preservation | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | F15 design preservation. |
| `UX02` | Documented limitation | Expand responsive routes | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Responsive layout. |
| `UX03` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Light and dark themes. |
| `UX04` | Documented limitation | Assert reduced motion behavior | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Reduced motion. |
| `UX05` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Keyboard navigation. |
| `UX06` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Focus restoration. |
| `UX07` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Accessible asynchronous feedback. |
| `UX08` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Loading and empty-state distinction. |
| `UX09` | Implemented, verification pending | Missing verification | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Unknown and unavailable-state distinction. |
| `UX10` | Documented limitation | Check incomplete data and simulated amounts | workspace-shell.tsx, live.tsx / built application / compare rendered controls and feedback at eight widths with keyboard and themes | Dashboard data integrity. |
| `RG04` | Failed | Failed gate requires all fifteen journeys | scripts/verify-native.ps1, tests/b16-spring.mjs / isolated cluster / qualify J01-J15 and verify Git inventory | Authoritative journey coverage. |
| `RG10` | Implemented, verification pending | Missing verification | scripts/verify-native.ps1, tests/b16-spring.mjs / isolated cluster / qualify J01-J15 and verify Git inventory | Git and historical evidence integrity. |

## Targeted qualification matrix

Each ID links to the implementation and existing evidence in the primary register. P means implemented pending verification, F means failed. The last column specifies required new evidence and the condition for changing the disposition. Changes target the existing browser and native fixtures unless a product defect is reproduced.

| ID | Start | Batch and journey | Missing assertion and closure test |
| --- | --- | --- | --- |
| `GV05` | P | A J03 | Browser denial and revocation, stale consent conflict, immutable edition and blocked funding under current authority |
| `GV09` | P | A J04 | Reconcile authorized simulated receipt after quarantine and reload, prohibit actions and automatic retries without inferring private reasons |
| `MK09` | P | B J02 | Restrict the actual repository and require saved detail withdrawal without category substitution |
| `LP10` | P | B J09 | Invalidate accepted evidence via approved projector and check updated counts, experience, card and Passport |
| `RC04` | P | C J10 | Remove and archive the renamed custom collection, verify saved removal and seat isolation |
| `RC05` | P | C J10 | Four visible comparisons, fifth refused, hidden capacity and authorized displacement |
| `AD03` | P | C J13 | Render all supported report areas within granted role boundaries and refuse unsupported areas |
| `AD07` | P | C J14 | One independent conflict with another persisted setting, no false success |
| `UX01` | P | E | Compare representative captures with F15 typography, hierarchy, themes and motion |
| `UX07` | P | E | Check live regions on pending, success, conflict and unavailable states |
| `UX08` | P | E | Delay actual reads and distinguish loading, empty and failed content |
| `UX10` | P | E | Inspect all desks, verify bounded charts and truthful totals across pages |
| `RG04` | F | A to F | Above plus open race, reserved expiry and limits (J05), rejected and late revisions (J06), durable learning (J08), snapshot conflict (J12), remote revocation and delayed response (J14), lost reply and restart without duplicate (J15). Preserve J01, J07 and J11 and require every journey to pass |

The ten provisional limitation rows in Stage A described missing evidence. None authorized removal of a requirement. Simulation, trusted provider dependencies, permission limits and unsupported operations remain product boundaries.
