# B14 independent final engineering audit

## A–C · Decision, source and inventory

**PASSED WITH DOCUMENTED LIMITATIONS**

No unresolved P0 or P1 finding remains. The review covers local backend recruitment only. The starting branch was `feature/b14-recruitment`, tracking the matching origin branch at 0 ahead and 0 behind. HEAD was `a1786898fac6b174def04da494aa7052de6e139a` with tree `894792a6456a9ba7c3ce4d2bd8bbe1bb88c5d96b`. The index was empty and no merge, cherry-pick or rebase was active. The original 23 modified and seven untracked files all belonged to B14. This report is the additional file.

The ancestry check compared the 29 SHA entries in B11_IMPLEMENTATION_REPORT.md plus B11, B12 `9719643db91867dafa8602c095e39b17f2c0972b` and B13 `97b25ac3e9b9492214f3acf80af77ffa0aeef3ca` with the reachable commits. All 32 were present. The separate backup/f15-recovery reference remained `79d9b493b90f5a422bd9cff6bf6aaa668a49774d`.

V0024 adds recruitment_consent, collection, candidate, collection_member and interest. The total is 51/53 canonical tables in 24 migrations. Nine annotated handlers under /api/v1 raise mapped operations to 67/73 and configured success paths to 64. No additional operation, event, policy or dependency was introduced. The contract retains 30 events and 32 policies. Direct JSON comparison against HEAD found unchanged paths and Interest schema. The additive response fields are Owner.consentVersion and recruitmentGranted, Collection.validator, CollectionPage.createValidator, RecruiterInterest.validator and Candidate.validator and repositoryExperience.

## D–G · Decisions and traceability

I checked the [decision register](ARCHITECTURE_DECISIONS.md) against the canonical draft in architecture/database/draft.sql, contracts/openapi/mergebase.json, contracts/policies.json, contracts/lifecycles.json, contracts/events.schema.json and the Java and SQL paths below. Existing domain boundaries are described in [B04](B04_FINAL_AUDIT.md), [B10](COMPETITION_CONCURRENCY_ARCHITECTURE.md), [B12](WINNER_RESOLUTION_ARCHITECTURE.md) and [B13](B13_FINAL_AUDIT.md). The frontend references are frontend/src/services/contracts/company.ts, frontend/src/services/providers/mock-company.ts and frontend/tests/integration.mjs.

The [442-entry register](B14_IMPLEMENTATION_REPORT.md) remains the implementation baseline. Its 100 modules, 140 scenarios, 22 decisions, 40 safeguards, 115 supplemental checks and 25 invariants have distinct IDs. This report adds 120 FA and 100 AV entries, bringing the combined inventory to 662. No unsupported Q entries were added. The evidence keys distinguish tests from inspection. These counts do not imply 662 independent runtime tests.

| Decision | Independent check |
| --- | --- |
| D1–D2 | The account owns the consent row. No migration backfill, legacy grant or implicit re-consent. Transition-only versions and events. |
| D3–D4 | Published B13 identity and continuing Hunter grant gate public evidence. No minimum score or contribution requirement. |
| D5–D6 | Literal all-term search, field intersections, stable first-consent ordering and scope-bound pagination. |
| D7–D8 | Current organization and seat checks precede tenant reads and writes. Composite keys constrain custom membership. |
| D9–D11 | Sent can be accepted, declined or withdrawn. Acceptance permits internal progression only. Closed cannot reopen. Lifetime uniqueness survives membership changes. |
| D12–D14 | Consent, publication and professional evidence have separate authorities. Hidden work is excluded before visible counts. |
| D15–D16 | B01 audit, transactional event attribution and independent receipt handling. No shortlist domain event. |
| D17–D19 | No administrative bypass or correction authority. B01 transactions and the nine existing operations remain the service boundary. |
| D20 | Recipient consent version comes from the locked server-side state. A history trigger rejects changes to attribution and binding. |
| D21 | Tenant serialization, at most four retained references, deterministic displacement and rollback. |
| D22 | Both inbox and outreach read current relationships only. No historical metadata or reauthorization. |

## H–L · Authority, discovery and privacy

The B13 owner adapter calls recruitment_owner. The absent consent state is false at version zero. The owner can distinguish granted-but-ineffective consent from actual withdrawal. The consent command requires a current Hunter session but not public visibility. Legacy profile edits cannot alter its revision. The SQL snapshot combines published identity, active account, unrevoked Hunter grant and affirmative consent. Candidate eligibility does not depend on the selected workspace. Recruitment staff must currently hold the Company role, a matching owner or recruiter seat and verified organization with a profile. Private organization publication is allowed. Self-discovery is excluded.

The evidence path uses reputation_card and reputation_work with current repository visibility. It retains qualifying non-winning work and eligible work after exceptional commitment release. Each eligible B13 record enters at most once. Experience counts distinct repository IDs in the authorized window of up to 100 works. The code strips private dimensions, account identity, featured IDs and connection metadata. Empty context and skills indicate unavailable information. Profile skills are self-reported. There is no numerical ranking, inferred availability or suitability score. B13 controlled invalidation fixtures stay test-only. The transfer of the B13 exceptional and terminal cases into recruitment is verified through the shared source path, without a separate HTTP replay for every evidence combination.

Search uses literal substrings over disclosed text. Different filter fields intersect and comma alternatives match within a field. Pagination orders by immutable creation time and ID. Offset, cutoff, actor, tenant, operation and normalized parameters bind each signed cursor. The five-minute cutoff limits later insertions. Visibility changes can shift subsequent offsets. Reads authorize at the current database statement snapshot before pagination and HTTP conditional handling. A response already in flight cannot be recalled.

## M–Q · Lists and introductions

The virtual list versions count successful B01 primary actions scoped by tenant and list kind. Empty reads create no relationships. Custom lists use row versions and normalized active-title uniqueness. Archived lists stay archived. Custom membership deletion removes the join only. The recipient is identified by the public slug, with tenant IDs resolved from the route and rechecked. Hidden references are absent from visible membership chunks.

The comparison fixture retained four rows while showing three, replaced the unavailable member and verified the relationship ID, saved flag, custom memberships, interest digest, binding and retained count against PostgreSQL. Only the comparison flag was retired. A second replacement chose the earliest unavailable relationship by creation time and ID. Non-displaced selections could return. The rollback case injected failure during atomic displacement audit and checked a digest over all five recruitment tables.

An introduction binds the current consent revision within its creation transaction. The lifecycle matrix covered sent, declined, withdrawn, accepted and accepted with Closed stage. It checked authorized terminal visibility without reopening, withdrawal and re-consent, original row digests, binding, audit and event counts, protected read and replay denials and lifetime conflicts. Account restriction revokes sessions. Restoration requires a fresh login. Organization and Hunter restrictions suspend visibility without rewriting history. Only an unchanged binding may recover. The inbox omits the internal stage and contains neither historical nor canRespond flags.

## R–T · Confidentiality, audit and concurrency

The recruitment adapter uses the existing participant cookie, origin, CSRF, rate and request-size protections. It strictly validates action-specific fields and binds semantic fingerprints to the precondition. Introduction content stays in the authorized interest. No code resolves contact records or executes prose. Common address, phone and markup checks are best-effort. They cannot guarantee that users will never volunteer personal data. Current source and account throttles plus lifetime uniqueness are insufficient for production outreach.

PostgresRecruitment invokes Commands.execute with a trusted actor, scoped target and correlation. The database owner routines check identity proof, lock accounts in UUID order followed by session, organization and applicable memberships, then revalidate. The command receipt, mutation, primary audit, any relationship/displacement audits and domain events share one transaction. Protected replays repeat authority checks. Audit metadata uses internal attribution and excludes free text. Event envelopes carry aggregate ID, revision, event ID, type, timestamp and correlation only.

| Concurrency evidence | Qualification |
| --- | --- |
| Duplicate sends, withdrawal against send and acceptance, accept against decline or staff withdrawal | introductionOrderingAndReplay |
| Concurrent saving, revoked replay, separate tenants sharing the same idempotency key | recruitmentTenantBoundaries |
| Collection creation and competing replacements | tenantListsCursorsAndRevocation and retainedCapacityAndDisplacement |
| Inbox versus withdrawal, restoration versus replacement and duplicate event delivery | recruitmentReadAndRestorationRaces |
| Withdrawal against stale grant, decline or replay, publication against disclosure, membership against mutation, restriction against response, stage update against closure and repository restriction against discovery | Source inspection of reauthorization, row locks, conditional versions and current snapshots. Sequential checks cover representative state changes. These particular simultaneous schedules were not independently forced. |

The professional journey uses Studio, Ada and Lin to traverse approval, simulated funding, contribution review, B13 projection, publication and opt-in, all three lists, a confirmed introduction, inbox acceptance and stage movement. It then restricts a repository, recalculates evidence, exercises withdrawal and re-consent, checks duplicate refusal, unpublishes and revokes a seat. Recruitment has no path to write B10 commitments, B12 journals or B13 professional evidence.

## U · Migration and preservation

A separate archive of starting HEAD used the V0023 backend with five original IdentityIT fixtures. The scenarios covered publication, practice, settlement, exceptional release with protected occupancy and contradictory provider evidence. A transaction collected the ordered column list and sorted full-row text digest of each historical table. It applied the actual V0024 file, compared all 46 snapshots, checked consent and effective visibility started empty, and rolled back. All 46 matched. This comparison checks values rather than physical file layout. Of these tables 39 contained data. The seven empty sets were assessment_attempt, dispute, draft, issue_request, library_item, queue_entry and refund. No populated-row claim is made for those seven.

Fresh Flyway and the sequential upgrade through V0023 were separate from the rollback rehearsal. V0001–V0023 were unchanged. Runtime access was checked under the restricted application role. V0024 extends the existing event allowlist and attribution function and grants execution on three entry points. It creates no independent evidence or role authority.

## V · Regression and execution accounting

The final clean package used Java 21 and the existing Maven Wrapper. Dependency convergence passed. The unfiltered native profile ran 53 unit and component tests, 13 architecture tests and 188 PostgreSQL integration tests. All 254 passed. The 603 frontend Node tests passed including the original F14 A–J groups. Total unique coverage is 857, comprising the 845 historical tests, nine implementation additions and three new audit scenarios. No failures, errors or skips occurred in the final suites.

IdentityIT$CompanyTenancy.recruitmentReadAndRestorationRaces was added after the implementation-stage main run and executed separately in a fresh cluster. There was no test exclusion or separate resource prerequisite. Both full audit runs discovered it. The first returned 429 during re-consent. After test-context isolation the unfiltered suite passed its independent consumer, inbox and retained-capacity assertions. It counts once.

| Audit execution | Cases | Failures | Errors | Skips |
| --- | ---: | ---: | ---: | ---: |
| Historical B13 rehearsal fixtures | 5 | 0 | 0 | 0 |
| Focused displacement and history checks | 2 | 1 | 0 | 0 |
| First complete backend | 254 | 1 | 0 | 0 |
| Complete backend after isolation | 254 | 0 | 0 | 0 |
| Frontend | 603 | 0 | 0 | 0 |
| All audit test executions including repeats | 1118 | 2 | 0 | 0 |

The test counts exclude package-only commands, migration and contract probes, and subsequent file checks. The F14 groups are included in the frontend total. No separate browser replay or hosted CI run is claimed. The architecture inventory, Redocly minimal checks for both OpenAPI files, 11 draft constraint rejections and 24 diagram parses passed.

## X · Local observations

The native suite used bounded heaps, two JVM processors, 32 MiB PostgreSQL shared buffers and 20 database connections. Available RAM varied from tens of MiB during transient pressure to over 900 MiB on resampling. Intensive verification ran sequentially. The final fixture contained 30 consents, 16 candidate relationships, 14 interests and three collections. Single PostgreSQL EXPLAIN ANALYZE observations follow.

| Probe | Milliseconds |
| --- | ---: |
| Eligibility and first chronological page | 0.547 |
| Literal search | 1.940 |
| Repository filter | 1.901 |
| Skill filter | 1.683 |
| Displacement lookup | 0.104 |
| Evidence aggregation | 0.521 |
| Collections | 4.682 |
| Comparison selections | 0.019 |
| Relationship uniqueness lookup | 0.009 |
| Interest retrieval | 0.075 |
| Lifetime pair lookup | 0.022 |
| Consent row lock | 0.016 |

These timings measure SQL probes, including the lookup and lock portions of writes. They are not end-to-end latency or production throughput. Collection projection dominated these small samples. The plans include indexed pair and comparison lookups and function scans for evidence and collection projection. Larger directories can incur substantial per-candidate projection cost.

The five-table recruitment digest and historical state matched after a controlled restart. Audit clusters were retained. Ports 59135, 53377, 57212 and 65523 returned no response after shutdown.

## W · Findings and remediation

| Priority | Finding and impact | Resolution and evidence |
| --- | --- | --- |
| P2 | Rules.body originally counted UTF-16 code units for title and message and checked controls only after stripping input. Supplementary characters could satisfy a minimum with fewer actual characters. Unicode line separators were accepted even though introductions are single-line. | Validate raw control and line separators before normalization and use Unicode code-point counts for introduction lengths. RulesTest covers both separators, ten supplementary characters and the existing contact and alias cases. |
| P2 | HTTP-only observations could not prove historical immutability or distinguish a retired selection from a merely invisible one. | Add test-owner-only row digests and state observations in fixture.sql, exercise all terminal states and actual tenant membership, and check comparison displacement and independent links in IdentityIT. No production inspection endpoint was added. |
| P3 | The first new historical matrix asserted 409 during withdrawal. Actual status was 403 because current eligibility is checked before lifetime conflict. The displacement test passed on that run. | Correct the new assertion to require 403 while withdrawn. Preserve the 409 check for a duplicate after re-consent. No historical test or production policy changed. |
| P2 | In the first complete native run the restoration race received 429 instead of 200 during re-consent. The test context refreshed only every third test. Multiple multi-actor journeys shared a loopback request budget. The exact counter was not captured. | Restart the test application before each recruitment journey, retaining the historical cadence elsewhere. No production limit, assertion, fixture data or retry behavior was relaxed. |
| P3 | Offset pagination can drift after visibility changes. Local plan timings do not bound large directories. | Retain signed scope and current authorization, document refresh and deduplication, and require workload qualification before production. |

## Y · Handoff and production gates

**B15.** recruitment_consent.changed.v1 identifies the participant-owned consent aggregate and its new revision on real grant or withdrawal. It has no tenant. Resolve the owner from current authority. interest.changed.v1 identifies the introduction and committed revision on send, status or stage changes. Resolve the tenant and attributed actor using the interest and correlated audit. Only eligible recipients and authorized current staff may receive appropriate redacted signals. An internal stage change must not reveal a stage to a Hunter. Use independent consumer receipts, suppress obsolete or suspended relationships and reauthorize deep links at read time. Notification history grants no disclosure rights. Retain B03 separation. No delivery or expanded administrative authority was implemented.

**B16.** Follow the [owner privacy](PROFILE_PRIVACY_AND_VISIBILITY.md), [query grammar](TALENT_MARKETPLACE_ARCHITECTURE.md), [organization lists](COMPANY_WORKSPACE_ARCHITECTURE.md) and [current inbox](RECRUITMENT_INTEREST_WORKFLOW.md) rules. Search covers disclosed name, headline, bio, skills, authorized work titles and repository names. Learning is a separate filter. Read raw recruitmentGranted, effective recruiters and consentVersion independently. Use quoted personal revisions and the scoped creation, list, candidate and outreach validators. Merge collection chunks by ID and revision. Require two visible members for comparison. Show no displaced identity. Do not import mock alphabetical ranking, availability, historic restoration or notification authority. Missing technical context is unknown. Numerical reputation stays unset. Publication can suspend without revoking consent. Re-consent cannot restore old introductions. Only the intended recipient can accept or decline. Current staff can withdraw sent items and progress accepted items. Closed is terminal.

**B17.** Release gates include independent privacy review, durable organization, recruiter, directory and inbound controls, abuse reporting and investigation governance, retention, export and deletion policies, distributed authorization and cache invalidation, cursor and directory load testing, broader race schedules, hosted CI, browser integration and monitoring. Earlier B03 authentication and B05 delivery scheduling intermittency remain under observation. Numerical reputation, evidence correction authority, appeals, adverse-decision governance and actual financial activity remain separately gated. Repeat introductions, relationship reauthorization and contact exchange are deferred product capabilities.

## Z · Git integrity

The local Git checkpoint uses a SHA-256 manifest retained under ignored verification output. Git blob IDs are computed using repository normalization for every intended path before staging. The index must match that inventory and the commit must have the same tree as the verified index and the original starting HEAD as its sole parent. FA120 and AV100 are post-commit checks. Their result and the resulting commit ID are reported in the final response to avoid a self-referencing hash.

## Independent register

The evidence labels below identify how each item was assessed. Fixture refers to controlled synthetic PostgreSQL observations. Source and Architecture do not imply separate test executions. Restriction means the capability is intentionally absent.

| Key | Location or method |
| --- | --- |
| Git | Git inventory, ancestry, manifest and commit comparisons |
| Contract | F17 and OpenAPI comparison with starting HEAD |
| Migration | backend/src/main/resources/db/migration/V0024__recruitment.sql |
| Owner | recruitment_owner, discoverability, PostgresProfiles and consent history |
| Access | recruitment_access, recruitment_staff, recruitment_current and Rules.body |
| Evidence | recruitment_card and V0023 reputation_card and reputation_work |
| Query | recruitment_page, recruitment_matches and PostgresRecruitment.read |
| Lists | recruitment_lists, title index, tenant keys and shortlist changes |
| Transaction | ParticipantFilter, Commands.execute, PostgresRecruitment.write and verify_audit_reference |
| Rules | RulesTest and recruitment input validation |
| History | recruitmentHistoricalMatrix |
| Tenant | recruitmentTenantBoundaries |
| Journey | recruitmentProfessionalJourney |
| Roles | tenantListsCursorsAndRevocation |
| Replace | recruitmentDisplacementHistory |
| Rollback | retainedCapacityAndDisplacement |
| Consent | consentBindingAndCurrentInbox |
| Consumer | recruitmentReadAndRestorationRaces |
| Races | introductionOrderingAndReplay |
| Upgrade | V0023 archive comparison in section U |
| Regression | Main suite, restart, plan and frontend checks |
| Restriction | No ranking or employment transaction capability |
| Handoff | Section Y |

The nine recruitment integration methods are in backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java under CompanyTenancy. The database probes are in backend/src/test/resources/fixture.sql. The recruitment Java paths are under backend/src/main/java/com/mergebase/recruitment.

| ID | Requirement | Classification | Key |
| --- | --- | --- | --- |
| FA001 | Correct repository and feature branch. | Executable | Git |
| FA002 | Exact expected starting HEAD. | Executable | Git |
| FA003 | Exact expected starting committed tree. | Executable | Git |
| FA004 | Correct upstream synchronization. | Executable | Git |
| FA005 | All 32 previous milestone ancestors preserved. | Executable | Git |
| FA006 | Finalized B13 commit preserved. | Executable | Git |
| FA007 | F15 recovery checkpoint preserved. | Executable | Git |
| FA008 | Historical migrations unchanged. | Executable | Git |
| FA009 | Finalized frontend unchanged. | Executable | Git |
| FA010 | Actual implementation file inventory reconciled. | Executable | Git |
| FA011 | Exactly five approved B14 business tables. | Architecture | Contract |
| FA012 | Nine approved recruitment operations. | Architecture | Contract |
| FA013 | Existing canonical event catalogue preserved. | Architecture | Contract |
| FA014 | Existing authorization policy catalogue preserved. | Architecture | Contract |
| FA015 | Approved lifecycle definitions preserved. | Architecture | Contract |
| FA016 | Database constraints match approved architecture. | Source | Migration |
| FA017 | D20 consent-version persistence remains within approved scope. | Source | Migration |
| FA018 | D21 introduces no unauthorized lifecycle persistence. | Architecture | Contract |
| FA019 | D22 preserves the canonical Interest response schema. | Architecture | Contract |
| FA020 | No unauthorized dependencies or public operations. | Executable | Git |
| FA021 | Sole authoritative consent ownership. | Source | Owner |
| FA022 | Existing participant private defaults. | Source | Owner |
| FA023 | New participant private defaults. | Source | Owner |
| FA024 | Explicit affirmative grant. | Source | Owner |
| FA025 | Authoritative withdrawal. | Fixture | History |
| FA026 | Explicit re-consent. | Fixture | History |
| FA027 | Independent consent versioning. | Fixture | History |
| FA028 | Semantic no-op commands preserve consent versions. | Fixture | History |
| FA029 | Stale commands cannot restore withdrawn consent. | Source | Owner |
| FA030 | Legacy preferences cannot grant recruitment authority. | Source | Owner |
| FA031 | Publication cannot grant recruitment consent. | Source | Owner |
| FA032 | Raw consent and effective eligibility remain distinguishable. | Source | Owner |
| FA033 | Owner authorization remains authoritative. | Source | Owner |
| FA034 | Consent mutations remain auditable. | Fixture | History |
| FA035 | Consent changes preserve historical interest records. | Fixture | History |
| FA036 | Current active Company participant authorization. | Executable | Tenant |
| FA037 | Current organization verification. | Executable | Tenant |
| FA038 | Owner authorization. | Executable | Tenant |
| FA039 | Recruiter authorization. | Executable | Journey |
| FA040 | Viewer refusal. | Executable | Roles |
| FA041 | Restricted organization refusal. | Executable | Roles |
| FA042 | Revoked membership refusal. | Executable | Tenant |
| FA043 | Role changes affect current authorization. | Source | Access |
| FA044 | Cross-organization collection isolation. | Executable | Tenant |
| FA045 | Cross-organization interest isolation. | Executable | Tenant |
| FA046 | Stable B13 candidate identity. | Executable | Journey |
| FA047 | Current Hunter grant. | Fixture | History |
| FA048 | Current publication requirement. | Fixture | History |
| FA049 | Current recruitment consent requirement. | Fixture | History |
| FA050 | Self-discovery exclusion. | Source | Access |
| FA051 | Unrated candidate eligibility. | Executable | Journey |
| FA052 | Accepted non-winning contribution recognition. | Source | Evidence |
| FA053 | Derived repository experience correctness. | Executable | Journey |
| FA054 | Self-reported and verified evidence distinction. | Source | Evidence |
| FA055 | Restricted evidence excluded from discovery. | Executable | Journey |
| FA056 | Restricted evidence excluded from visible aggregates. | Source | Evidence |
| FA057 | Numerical reputation remains null. | Source | Evidence |
| FA058 | No unsupported employment suitability assessment. | Restriction | Restriction |
| FA059 | Chronological ordering remains deterministic. | Source | Query |
| FA060 | Current authorization applies to every cursor page. | Executable | Roles |
| FA061 | Organization-wide saved relationships. | Executable | Journey |
| FA062 | Semantic relationship uniqueness. | Source | Lists |
| FA063 | Stable saved collection identity. | Source | Lists |
| FA064 | Stable comparison collection identity. | Source | Lists |
| FA065 | Authoritative conditional aggregate versions. | Source | Lists |
| FA066 | Tenant-scoped custom collection creation. | Executable | Journey |
| FA067 | Normalized active title uniqueness. | Source | Lists |
| FA068 | Archived collections remain terminal. | Executable | Roles |
| FA069 | Collection membership tenant isolation. | Source | Lists |
| FA070 | Maximum four retained comparison selections. | Fixture | Replace |
| FA071 | Maximum four visible comparison selections. | Fixture | Replace |
| FA072 | Hidden retained selections remain confidential. | Fixture | Replace |
| FA073 | Replacement cannot displace an eligible selection. | Fixture | Rollback |
| FA074 | Displacement preserves saved and custom relationships. | Fixture | Replace |
| FA075 | Displaced selections require explicit reselection. | Fixture | Replace |
| FA076 | Current sender authorization. | Fixture | History |
| FA077 | Current recipient eligibility. | Fixture | History |
| FA078 | Explicit introduction confirmation. | Source | Access |
| FA079 | Lifetime organization-recipient uniqueness. | Fixture | History |
| FA080 | Historical sender attribution. | Fixture | History |
| FA081 | Intended recipient acceptance. | Fixture | History |
| FA082 | Intended recipient decline. | Fixture | History |
| FA083 | Authorized organization withdrawal. | Fixture | History |
| FA084 | Accepted-stage progression. | Fixture | History |
| FA085 | Closed stage remains terminal. | Fixture | History |
| FA086 | Terminal statuses cannot reopen. | Fixture | History |
| FA087 | Private contact information remains undisclosed. | Source | Transaction |
| FA088 | Introduction content remains bounded and inert. | Executable | Rules |
| FA089 | No direct messaging or contact exchange. | Restriction | Restriction |
| FA090 | No real paid trial or employment transaction. | Restriction | Restriction |
| FA091 | Authoritative consent binding at interest creation. | Fixture | History |
| FA092 | Historical consent binding remains immutable. | Fixture | History |
| FA093 | Withdrawal suspends existing interactions. | Fixture | History |
| FA094 | Re-consent does not restore obsolete interactions. | Fixture | History |
| FA095 | Obsolete interests remain absent from recruiter representations. | Fixture | History |
| FA096 | Obsolete interests remain absent from recipient inbox. | Fixture | History |
| FA097 | Temporarily suspended interests require current authorization for restoration. | Fixture | History |
| FA098 | Authorized terminal interests remain visible without reopening. | Fixture | History |
| FA099 | Conditional responses and replay preserve current privacy. | Source | Query |
| FA100 | Lifetime uniqueness survives obsolete inbox removal. | Fixture | History |
| FA101 | Semantic idempotency. | Source | Transaction |
| FA102 | Conditional version enforcement. | Source | Transaction |
| FA103 | CSRF enforcement. | Source | Transaction |
| FA104 | Deterministic transaction boundaries. | Source | Transaction |
| FA105 | Atomic business and audit effects. | Fixture | Rollback |
| FA106 | Atomic applicable outbox effects. | Source | Transaction |
| FA107 | Independent consumer compatibility. | Executable | Consumer |
| FA108 | B13 evidence and publication integrity. | Executable | Journey |
| FA109 | B12 financial integrity. | Executable | Regression |
| FA110 | B10 commitment and protected occupancy integrity. | Executable | Regression |
| FA111 | Fresh PostgreSQL migration. | Executable | Regression |
| FA112 | Populated V0023 upgrade. | Fixture | Upgrade |
| FA113 | Historical preservation of all 46 previous business tables. | Fixture | Upgrade |
| FA114 | Controlled restart durability. | Executable | Regression |
| FA115 | Complete backend regression. | Executable | Regression |
| FA116 | Complete frontend regression. | Executable | Regression |
| FA117 | All ten original F14 scenarios. | Executable | Regression |
| FA118 | Performance and resource observations. | Executable | Regression |
| FA119 | Explicit B15–B17 handoff and production limitations. | Architecture | Handoff |
| FA120 | Audited implementation matches finalized Git contents. | Executable | Git |
| AV001 | Existing affirmative legacy preferences cannot establish consent. | Source | Owner |
| AV002 | Repeated identical grants preserve consent version. | Executable | Consent |
| AV003 | Repeated identical withdrawals preserve consent version. | Fixture | History |
| AV004 | Actual grant and withdrawal transitions advance consent version. | Fixture | History |
| AV005 | Unrelated profile changes preserve consent version. | Source | Owner |
| AV006 | Stale consent commands cannot reverse withdrawal. | Source | Owner |
| AV007 | Ineligible participants cannot grant effective recruitment consent. | Source | Owner |
| AV008 | Owner preference representation distinguishes raw and effective consent. | Source | Owner |
| AV009 | Publication withdrawal preserves independent recruitment consent. | Executable | Consent |
| AV010 | Republishing cannot override withdrawn consent. | Source | Owner |
| AV011 | Current organization authority precedes candidate retrieval. | Executable | Tenant |
| AV012 | Current membership authority precedes recruitment mutations. | Executable | Tenant |
| AV013 | Revoked membership cannot authorize protected replay. | Executable | Tenant |
| AV014 | Cross-tenant conditional validators cannot authorize mutations. | Executable | Tenant |
| AV015 | Historical sender membership does not establish current actor authority. | Executable | Tenant |
| AV016 | Unrated candidate remains discoverable. | Executable | Journey |
| AV017 | Candidate without professional contributions remains discoverable. | Executable | Journey |
| AV018 | Accepted non-winning work remains eligible. | Source | Evidence |
| AV019 | Eligible exceptional-release work remains recognized. | Source | Evidence |
| AV020 | Duplicate revisions cannot inflate professional evidence. | Source | Evidence |
| AV021 | Distinct authorized repositories determine experience. | Executable | Journey |
| AV022 | Restricted repositories cannot influence search. | Source | Evidence |
| AV023 | Restricted evidence cannot influence filters. | Source | Evidence |
| AV024 | Restricted evidence cannot influence visible contribution counts. | Executable | Journey |
| AV025 | Restricted evidence cannot influence visible experience counts. | Executable | Journey |
| AV026 | Restricted evidence cannot influence visible sufficiency bands. | Source | Evidence |
| AV027 | Confidential review proof remains excluded. | Source | Evidence |
| AV028 | Financial credibility remains withheld. | Executable | Journey |
| AV029 | Private Reliability remains withheld. | Executable | Journey |
| AV030 | Educational achievements remain distinct from professional work. | Source | Evidence |
| AV031 | Unknown filters are refused. | Executable | Rules |
| AV032 | Unsupported availability is not inferred. | Executable | Rules |
| AV033 | Re-consent cannot manipulate chronological priority. | Source | Query |
| AV034 | Cursor authorization remains actor and organization scoped. | Source | Query |
| AV035 | Candidate withdrawal affects subsequent authorized page retrieval. | Source | Query |
| AV036 | Empty saved collection has stable identity. | Source | Lists |
| AV037 | Empty comparison collection has stable identity. | Source | Lists |
| AV038 | Ordinary reads do not create unrelated business records. | Source | Lists |
| AV039 | Duplicate saving preserves one semantic relationship. | Source | Lists |
| AV040 | Concurrent saving preserves uniqueness. | Executable | Tenant |
| AV041 | Custom collection membership remains tenant-scoped. | Source | Lists |
| AV042 | Duplicate normalized collection title is refused. | Source | Lists |
| AV043 | Archived collections cannot be restored. | Executable | Roles |
| AV044 | Hidden candidates cannot leak through collection summaries. | Source | Access |
| AV045 | Saved references restore only under current authorization. | Source | Lists |
| AV046 | Four eligible comparison candidates can be selected. | Fixture | Replace |
| AV047 | A fifth selection is refused when all four are eligible. | Fixture | Rollback |
| AV048 | An inaccessible retained selection remains hidden. | Fixture | Replace |
| AV049 | An eligible replacement can retire an inaccessible selection. | Fixture | Replace |
| AV050 | Displacement preserves candidate relationship identity. | Fixture | Replace |
| AV051 | Displacement preserves saved status. | Fixture | Replace |
| AV052 | Displacement preserves custom memberships. | Fixture | Replace |
| AV053 | Multiple inaccessible selections use deterministic displacement. | Fixture | Replace |
| AV054 | Concurrent replacement cannot exceed retained capacity. | Fixture | Rollback |
| AV055 | Failed replacement rolls back displacement. | Fixture | Rollback |
| AV056 | Introduction captures authoritative consent version. | Fixture | History |
| AV057 | Client input cannot establish historical consent authority. | Source | Access |
| AV058 | Historical consent binding cannot be rewritten. | Fixture | History |
| AV059 | Concurrent duplicate introductions create one semantic interest. | Executable | Races |
| AV060 | Different recruiters cannot bypass lifetime uniqueness. | Source | Access |
| AV061 | Recipient acceptance establishes Accepted stage. | Fixture | History |
| AV062 | Recipient decline remains terminal. | Fixture | History |
| AV063 | Organization withdrawal remains terminal. | Fixture | History |
| AV064 | Closed stage cannot reopen. | Fixture | History |
| AV065 | Concurrent acceptance and withdrawal establish one valid outcome. | Executable | Races |
| AV066 | Concurrent acceptance and decline establish one valid outcome. | Executable | Races |
| AV067 | Consent withdrawal suspends pending introductions. | Fixture | History |
| AV068 | Consent withdrawal suspends accepted introductions. | Fixture | History |
| AV069 | Obsolete introductions cannot be accepted. | Fixture | History |
| AV070 | Obsolete introductions cannot be declined. | Fixture | History |
| AV071 | Obsolete introductions cannot be withdrawn by recruiters. | Fixture | History |
| AV072 | Obsolete accepted introductions cannot advance stages. | Fixture | History |
| AV073 | Re-consent cannot restore obsolete interaction authority. | Fixture | History |
| AV074 | Re-consent cannot reset lifetime introduction uniqueness. | Fixture | History |
| AV075 | Republishing cannot restore obsolete consent bindings. | Source | Access |
| AV076 | Currently authorized pending interests appear in the inbox. | Fixture | History |
| AV077 | Currently authorized accepted interests appear in the inbox. | Fixture | History |
| AV078 | Currently authorized declined interests remain visible. | Fixture | History |
| AV079 | Currently authorized withdrawn interests remain visible. | Fixture | History |
| AV080 | Currently authorized Closed-stage interests remain visible. | Fixture | History |
| AV081 | Consent withdrawal removes obsolete inbox interests. | Fixture | History |
| AV082 | Re-consent does not restore obsolete inbox interests. | Fixture | History |
| AV083 | Temporary publication suspension removes affected interests. | Executable | Consent |
| AV084 | Republishing restores only currently authorized interests. | Executable | Consent |
| AV085 | Organization restriction suspends applicable inbox disclosure. | Fixture | History |
| AV086 | Obsolete interests cannot influence visible inbox metadata. | Source | Query |
| AV087 | Obsolete interests cannot be disclosed through conditional responses. | Source | Query |
| AV088 | Obsolete interests cannot be disclosed through protected replay. | Fixture | History |
| AV089 | Historical records remain internally preserved. | Fixture | History |
| AV090 | Canonical Interest schema remains unchanged. | Architecture | Contract |
| AV091 | Confidential introduction content remains excluded from audit metadata. | Source | Transaction |
| AV092 | Confidential search content remains excluded from unnecessary logs. | Source | Transaction |
| AV093 | Recruitment events contain only approved minimum information. | Source | Transaction |
| AV094 | Failed recruitment mutations produce no partial audit or event effects. | Source | Transaction |
| AV095 | Recruitment cannot alter professional evidence eligibility. | Source | Evidence |
| AV096 | Recruitment cannot alter financial journals or payout state. | Source | Evidence |
| AV097 | Recruitment cannot expand paid commitment entitlement. | Source | Evidence |
| AV098 | Historical V0023 upgrade preserves prior business data. | Fixture | Upgrade |
| AV099 | Complete regression and controlled restart qualification pass. | Executable | Regression |
| AV100 | Final committed tree matches the independently audited implementation. | Executable | Git |
