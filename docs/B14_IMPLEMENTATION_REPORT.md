# B14 recruitment implementation and qualification

The [independent audit](B14_FINAL_AUDIT.md) supersedes the implementation checkpoint below. Its 220 additional entries bring traceability to 662. The original 442 entries and original execution counts are retained as historical evidence.

## A–D · Scope and checkpoint

B14 implements the nine recruitment mappings under the [approved decisions D1–D22](ARCHITECTURE_DECISIONS.md). This is a local implementation checkpoint. External outreach and production deployment remain disabled.

The starting branch was `feature/b14-recruitment` at `a1786898fac6b174def04da494aa7052de6e139a`, matching its tracking reference and the tree of finalized B13 `97b25ac3e9b9492214f3acf80af77ffa0aeef3ca`. Source tree `894792a6456a9ba7c3ce4d2bd8bbe1bb88c5d96b` was clean with an empty index. All 32 milestone ancestors were present. The independent F15 recovery reference remained at `79d9b493b90f5a422bd9cff6bf6aaa668a49774d`.

V0024 adds recruitment_consent, collection, candidate, collection_member and interest. D20 adds one immutable consent_version to interest. This brings the inventory to 51/53 canonical tables, 24 migrations, 67/73 mapped operations and 64 configured success paths. The catalogue retains 30 event names and 32 policies. No dependencies, historical migrations or finalized frontend sources changed. The canonical Interest schema stays unchanged.

## E–J · Traceability correction

The available pre-implementation checkpoint attachment requests a verification strategy. Neither that material nor the available repository reports contain an original numbered B14 Q01–Q46 register. No separate completed checkpoint report was available for inspection. Under the product owner's correction, the unsupported 46 entries are excluded. All substantive obligations remain in scope.

The register below covers 100 RC modules, 140 S scenarios, 22 decisions, 40 safeguards, 115 supplemental verifications and 25 invariants. These 442 entries classify evidence, not test cases. A source classification identifies the implementing check without claiming that every path has been exercised. Remaining test gaps are called out separately.

## K–N · Consent, eligibility, evidence and retrieval

- The owner reads raw recruitmentGranted, independent consentVersion and effective recruiters in the authorized B13 owner snapshot. The absent state is false at revision zero. A confirmed transition increments revision once. A matching no-op leaves the revision and domain events untouched. B02 settings and B13 publication have no grant path.
- Recruitment requires a current Hunter grant, active account, affirmative consent and published profile. Selected workspace does not affect candidate eligibility. Commands additionally enforce the appropriate active role. The verified organization, matching active seat and caller are checked at the point of use. Self-discovery is excluded. Organization publication is independent.
- B13 supplies the public card and eligible work. Up to 100 visible records are ordered by acceptance timestamp then evidence ID. Experience counts distinct repository identities within that window. Empty context and work skills mean no verified values. Profile skills remain self-reported. No private proof, internal account ID, numerical ranking or financial dimension is included.
- [Directory query grammar](TALENT_MARKETPLACE_ARCHITECTURE.md) documents exact alias inspection, literal search, filters and signed pagination. A five-minute creation cutoff and unique tie-breaker limit drift. Changes in visibility can shift offsets. Each page and conditional read requires fresh disclosure authority in a database statement snapshot. Revocation cannot recall prior responses.

## O–Q · Organization lists and introductions

Virtual saved and comparison IDs derive from tenant and kind. Their revisions count successful primary B01 audit actions for the respective list under organization serialization. Custom lists use row versions. The creation validator covers the tenant's aggregate custom versions, including the empty state. Membership uses composite tenant foreign keys. Archived lists cannot return to service. Visible membership is returned in chunks of 240. Consumers group chunks by ID and revision.

D21 retains at most four comparison references. Under the organization lock, a full selection displaces only an inaccessible member, ordered by original relationship creation time then ID. No selection timestamp is inferred. The candidate row, saved flag, custom links and interest stay intact. Successful replacement requires explicit reselection for the displaced member to return. A non-displaced hidden reference can return. Render a comparison only with two or more visible selections.

D20 binds every confirmed send to current consent. Only sent permits a recipient accept or decline or organization withdrawal. Acceptance initializes Accepted. Discussion and Evaluation preview are internal alternatives. Closed is terminal. Staff and recipient reads share the same consent, publication, organization and original sender checks. D22 allows terminal records only while disclosure remains current. No stage or contact entitlement enters the inbox.

## R · Visibility matrix

| Condition | Discovery and lists | Introduction access |
| --- | --- | --- |
| Consent absent or withdrawn | Hidden | Hidden, no response |
| Published, granted, eligible | Current public evidence | Matching binding only |
| Unpublished, account restricted or Hunter revoked | Hidden | Temporarily hidden |
| Re-consent after withdrawal | Eligible references can return | Prior bindings remain obsolete |
| Pending, failed or restricted organization | No recruiter access | Hidden |
| Verified active owner or recruiter | Own tenant only | Only currently authorized relationships |
| Viewer or revoked member | No recruiter access | No staff interaction |
| Repository restricted or evidence invalidated | Remove affected work and derived experience | No additional access |
| Passport or education disabled | No corresponding private evidence | No additional access |
| Hidden saved or comparison reference | Omit alias from authorized page | No independent grant |
| Historical sent or accepted | No independent grant | Original binding required |
| Declined, withdrawn or Closed | No independent grant | Visible only while authorized, no reopening |

This matrix records the policy enforced by the source. See the register for actual HTTP and synthetic coverage. Sensitive text screening is deliberately limited. It does not reliably identify all personal information.

## S–T · Atomicity, event delivery and concurrency

B01 scopes receipts to principal, tenant, operation and resource. The adapter fingerprints validated fields and preconditions. It rechecks authority before returning current protected results on replay. Commands lock involved accounts in ID order, session, tenant and memberships, then revalidate. B13 publication and B14 consent writers share the account boundary. Mutations, primary audit, relationship and displacement audit, and applicable events share the transaction. Reads use no-store. No external provider calls are made by recruitment.

B15 may consume recruitment_consent.changed.v1 and interest.changed.v1 using aggregate ID, committed revision, correlation, event ID and occurrence time. Resolve actor and tenant through authorized audit and business records. Re-evaluate recipient authority at delivery and deep-link time. Use an independent consumer receipt, suppress obsolete or unauthorized relationships and avoid candidate details, messages, search terms, private contact data and professional proof in notifications. No shortlist event, notification delivery or new administrative role was introduced.

## U–X · Verification, findings and limits

The initial launcher failed to create a restricted Windows token. An isolated retry stalled before provisioning with redirected output. Only that disposable instance was stopped. Subsequent runs used the repository script without output redirection. A SQL delimiter error and a missing V0023 target in the rehearsal sequence were corrected. No historical migration was edited.

The first B14 full pass returned 400 for one valid introduction. The contact screen had also processed the random alias. The correction limits that check to introduction prose, with an all-digit alias regression test. The original professional journey and replacement race passed on that run.

A separate archived B13 regression attempt encountered two failures before upgrade rehearsal. In interruptedEvidence a refresh left a route visible with 200 instead of 404. In marketplaceClosureAndSuccessor the fixture worker could not resolve the current repository plan. Both paths invoke the shared B05 worker. Earlier pending deliveries are a plausible scheduling factor but the selected delivery order was not captured. No B05 business logic or existing expectations changed. Retain prior B03 authentication and B05 scheduling intermittency observations.

### Concurrency coverage

The new tests use two simultaneous requests and verify public state after the race. They cover duplicate sends, consent withdrawal against send and response, acceptance against decline or withdrawal, duplicate creation of a collection, and competing replacements. The rollback fixture interrupts displacement audit and compares all five recruitment table digests. These observations do not establish exhaustive scheduling coverage.

Still unmeasured as separate simultaneous schedules are grant versus withdrawal, withdrawal versus discovery and saving, publication or seat changes versus send, tenant restriction against mutation, stage advancement against closure, repository or evidence restriction against projection and revocation during replay. Sequential revocation and replay checks do not substitute for those interleavings.

### Local run on Java 21 and PostgreSQL 17.10

Clean packaging and dependency convergence passed. The final main run passed 53 unit and component tests, 13 architecture tests and 184 native integration tests. The five new IdentityIT scenarios and three RulesTest cases account for the eight additions. Both previously failing B13 scenarios passed in the full B14 run. Migration applied 24 then zero on a fresh database. The staged sequence through V0023 applied V0024 once and then zero. Restricted runtime checks passed. Restart digests matched, including all five recruitment tables. A populated rollback rehearsal is tracked separately.

### Performance observations

The isolated full run used two JVM processors, Maven heap capped at 256 MiB, test heap at 384 MiB, PostgreSQL shared buffers at 32 MiB and a 20-connection ceiling. Available memory varied sharply. Verification was sequential. The test fixture held 13 consents, six candidate relationships, five interests and two custom lists.

| PostgreSQL EXPLAIN ANALYZE probe | Single execution, ms |
| --- | ---: |
| Eligible directory in chronological order | 0.231 |
| Authorized term search | 1.740 |
| Repository filter | 1.520 |
| Distinct authorized repositories | 0.584 |
| Collection function | 4.626 |
| Retained selection lookup | 0.022 |
| Candidate pair lookup | 0.007 |
| Current inbox lookup | 0.064 |
| Lifetime pair lookup | 0.011 |
| Consent row lock | 0.016 |

The comparison probe used a bitmap index scan. Candidate uniqueness, inbox and consent used indexes. The collection function was the slowest probe. These are small local statement samples. They exclude HTTP and transaction overhead. Search can build cards across many rows. Offset drift, high-cardinality queries, contention and distributed operation require separate qualification.

### Final comparison and regressions

The first focused historical selector found no nested tests. The corrected selector ran three original B13 scenarios covering professional publication, concurrent practice and independent settlement with closure. The isolated populated V0023 rehearsal compared ordered full-row digests for all 46 historical tables before and after applying V0024 and rolled back. All 46 matched. Empty tables also count toward the inventory. This is separate from the Flyway sequence and does not imply every possible historical state was seeded.

Frontend Node regression passed 603/603 including the original F14 A–J groups. Together with 250/250 backend tests this gives 853/853 with zero failures, errors or skips in the final suites. The three historical fixture reruns are excluded from that total. No browser replay, hosted CI or production qualification is claimed. Both OpenAPI descriptions passed Redocly minimal validation. The architecture check passed after the referenced report was created. Draft validation rejected 11 invalid fixtures and parsed 24 diagrams.

PostgreSQL ports 54885, 64374, 59537, 59125, 61056, 58538, 62146 61272 and 50527 all returned no response. Cluster files were retained. The interrupted archive run left a PID file on the 61056 cluster. Its process was absent and the port was unreachable. No cleanup of retained data or service changes were attempted.

## Y · Future integration and production gates

B16 should follow [directory](TALENT_MARKETPLACE_ARCHITECTURE.md), [lists](COMPANY_WORKSPACE_ARCHITECTURE.md), [consent](PROFILE_PRIVACY_AND_VISIBILITY.md) and [interest](RECRUITMENT_INTEREST_WORKFLOW.md) rules. Use current validators, refresh on stale responses and never infer historic interaction authority from discovery. Do not infer availability, badges, reputation scores or technical expertise from missing data. Treat descriptive evidence as context only. Avoid unsupported facets, totals and activity feeds. Use the current consent version from the owner representation, independent of the profile ETag.

B17 release gates include privacy review, retention, deletion and export policy, abuse reporting and investigation governance, durable organization and recruiter limits, inbound and directory protections, repeated unwanted interaction controls, distributed revocation and cache safety, cursor and query performance at scale, concurrency coverage, hosted CI and operational monitoring. Lifetime uniqueness alone is insufficient. No numerical suitability, new correction powers, discretionary appeals or adverse-decision policy, real financial activity, repeat introductions, reauthorization, private contact exchange or external outreach is approved.

## Z · Repository handoff

The work remains local on the original branch. No file was staged and no Git history changed. The change inventory contains 23 modified files and seven new files. Git whitespace checks and a targeted credential and artifact scan found no matches. No B15 implementation was started.

### Supplemental native qualification

After the full run, recruitmentReadAndRestorationRaces passed in a separate fresh V0024 cluster. This additional test used an authorized interest event and confirmed one consumer effect across duplicate delivery. Concurrent inbox retrieval could observe the authorized pre-withdrawal item or an empty page. A subsequent read had to be empty. Re-consent against selection retained exactly four current members and the committed membership had to match the winning order. The obsolete introduction remained hidden. No application source changed after the full suite.

Across the two runs, 185 distinct native tests plus 66 other backend tests and 603 frontend tests passed. The total is 854 distinct tests with no final failures, errors or skips. This preserves the previous 845 tests and adds nine. The historical rehearsal and ten F14 groups are excluded from additional counting.

## Evidence register

Each row points to the narrowest applicable source or test group. Executable entries refer to the named scenarios and checks in this report. Source entries document code paths inspected independently of whether a related scenario ran. Architecture entries reconcile contracts and decisions. Restriction marks an intentional exclusion. Not verified means the required observation was not established.

| Key | Evidence |
| --- | --- |
| G | Repository checkpoint, decision register, F17 contracts and handoff |
| H | RecruitmentController, Recruitment and Rules |
| M | V0024, Database guard, verify.sql and verify-native.ps1 |
| C | recruitment_owner, recruitment_visible, recruitment_history and discoverability |
| A | recruitment_staff, recruitment_access and organization-scoped command lookup |
| E | recruitment_card, B13 reputation_card and reputation_work |
| P | Rules.query, PostgresRecruitment.read, recruitment_page and recruitment_matches |
| L | recruitment_lists, collection indexes, comparison and shortlist command branches |
| R | recruitment_current, recruitment_intro, consent binding, send, advance and respond |
| T | B01 Commands, PostgresRecruitment.write, ParticipantFilter and event attribution |
| V | Qualification records and regression inventory |
| J | IdentityIT.recruitmentProfessionalJourney |
| B | IdentityIT.consentBindingAndCurrentInbox |
| F | IdentityIT.retainedCapacityAndDisplacement with controlled rollback |
| W | IdentityIT.introductionOrderingAndReplay |
| K | IdentityIT.tenantListsCursorsAndRevocation |
| U | RulesTest |
| N | Full native, restart and frontend regression records |
| X | Populated V0023 comparison |
| Y | IdentityIT.recruitmentReadAndRestorationRaces |

| ID | Requirement | Evidence class | Key |
| --- | --- | --- | --- |
| D1 | Recruitment consent ownership | Architecture | G |
| D2 | Consent scope and lifecycle | Architecture | G |
| D3 | Candidate eligibility | Architecture | G |
| D4 | Candidate evidence projection | Architecture | G |
| D5 | Search and filter semantics | Architecture | G |
| D6 | Candidate ordering | Architecture | G |
| D7 | Organization and recruiter authority | Architecture | G |
| D8 | Shortlisting ownership and lifecycle | Architecture | G |
| D9 | Recruitment interest lifecycle | Architecture | G |
| D10 | Contact information disclosure | Architecture | G |
| D11 | Duplicate prevention and abuse controls | Architecture | G |
| D12 | Consent withdrawal and historical records | Architecture | G |
| D13 | Publication dependency | Architecture | G |
| D14 | Repository restriction and evidence invalidation | Architecture | G |
| D15 | Audit confidentiality | Architecture | G |
| D16 | Events and notifications | Architecture | G |
| D17 | Administrative oversight | Restriction | G |
| D18 | Transactions and concurrency | Architecture | G |
| D19 | Contract compatibility | Architecture | G |
| SG01 | Recruitment consent and publication authority remain independent. | Source | C |
| SG02 | Raw consent and effective eligibility must be distinguishable. | Source | C |
| SG03 | Existing legacy preferences cannot establish recruitment authority. | Source | C |
| SG04 | Recruitment reads must revalidate current company and candidate eligibility. | Source | C |
| SG05 | Public profile publication cannot authorize private evidence disclosure. | Source | E |
| SG06 | Unrated developers remain eligible. | Source | E |
| SG07 | No unsupported employment suitability ranking or inference. | Source | E |
| SG08 | Self-reported and verified evidence remain distinguishable. | Source | E |
| SG09 | Hidden evidence cannot affect recruiter-visible aggregate metadata. | Source | E |
| SG10 | Candidate identifiers must not expose internal account or person identities. | Source | E |
| SG11 | Historical shortlisting cannot establish continuing disclosure authority. | Source | L |
| SG12 | Comparison restoration cannot violate capacity. | Source | L |
| SG13 | Re-consent cannot reset lifetime introduction uniqueness. | Source | R |
| SG14 | Historical relationship restoration cannot bypass current interaction authorization. | Source | R |
| SG15 | Terminal interest statuses and Closed stage remain terminal. | Source | R |
| SG16 | Acceptance cannot authorize private contact exchange. | Restriction | G |
| SG17 | Synthetic B13 invalidation fixtures remain isolated from production. | Architecture | G |
| SG18 | Recruitment cannot change financial state or commitment entitlement. | Source | E |
| SG19 | Conditional responses and cursors cannot bypass current authorization. | Source | T |
| SG20 | Audit and event payloads remain confidentiality-preserving. | Source | T |
| SG21 | Production outreach requires separately qualified abuse governance. | Architecture | G |
| SG22 | Historical retention does not establish indefinite unrestricted access. | Architecture | G |
| SG23 | Consent withdrawal and publication revocation must remain effective for subsequent requests. | Architecture | G |
| SG24 | No new material persistence, operations or policies without explicit approval. | Architecture | G |
| SG25 | All production limitations and deferred capabilities must remain explicit. | Architecture | G |
| RC01 | Repository checkpoint verification. | Architecture | G |
| RC02 | Finalized B13 ancestry verification. | Architecture | G |
| RC03 | Canonical recruitment architecture reconciliation. | Architecture | G |
| RC04 | Approved decision register. | Architecture | G |
| RC05 | Recruitment domain package architecture. | Source | H |
| RC06 | Typed service boundaries. | Source | H |
| RC07 | Canonical request validation. | Source | H |
| RC08 | Canonical response validation. | Source | H |
| RC09 | Forward migration architecture. | Source | M |
| RC10 | Restricted runtime database privileges. | Source | M |
| RC11 | Recruitment consent persistence. | Source | C |
| RC12 | Existing participant private initialization. | Source | C |
| RC13 | New participant private initialization. | Source | C |
| RC14 | Independent consent ownership. | Executable | B |
| RC15 | Explicit initial grant. | Executable | B |
| RC16 | Explicit withdrawal. | Executable | J |
| RC17 | Explicit re-consent. | Executable | J |
| RC18 | Consent versioning. | Executable | B |
| RC19 | Effective eligibility projection. | Source | C |
| RC20 | Legacy preference isolation. | Source | C |
| RC21 | Current Company participant authorization. | Source | A |
| RC22 | Current organization verification. | Source | A |
| RC23 | Current owner authorization. | Source | A |
| RC24 | Current recruiter authorization. | Executable | J |
| RC25 | Viewer refusal. | Executable | K |
| RC26 | Membership revocation. | Executable | J |
| RC27 | Organization restriction. | Executable | K |
| RC28 | Tenant-scoped command identity. | Source | A |
| RC29 | Cross-tenant isolation. | Source | A |
| RC30 | Historical sender attribution. | Source | A |
| RC31 | Stable B13 candidate identity. | Executable | B |
| RC32 | Current Hunter eligibility. | Source | E |
| RC33 | Current publication eligibility. | Source | E |
| RC34 | Current recruitment consent. | Source | E |
| RC35 | Self-discovery exclusion. | Source | E |
| RC36 | Authorized professional work projection. | Executable | J |
| RC37 | Accepted non-winner recognition. | Source | E |
| RC38 | Derived repository experience. | Executable | J |
| RC39 | Educational evidence separation. | Source | E |
| RC40 | Evidence-source classification. | Source | E |
| RC41 | Authorized search representation. | Source | P |
| RC42 | Literal-term normalization. | Source | P |
| RC43 | Bounded filter grammar. | Executable | U |
| RC44 | Skill filtering. | Source | P |
| RC45 | Repository filtering. | Source | P |
| RC46 | Educational filtering. | Source | P |
| RC47 | Passport availability filtering. | Source | P |
| RC48 | Chronological ordering. | Source | P |
| RC49 | Stable cursor pagination. | Executable | K |
| RC50 | Current disclosure revalidation. | Source | P |
| RC51 | Candidate relationship persistence. | Source | L |
| RC52 | Saved candidate lifecycle. | Source | L |
| RC53 | Comparison lifecycle. | Executable | F |
| RC54 | Four-person comparison capacity. | Executable | F |
| RC55 | Stable virtual collection identities. | Source | L |
| RC56 | Aggregate conditional validators. | Source | L |
| RC57 | Custom collection creation. | Executable | J |
| RC58 | Custom collection editing. | Source | L |
| RC59 | Custom collection archiving. | Source | L |
| RC60 | Tenant-scoped collection membership. | Source | L |
| RC61 | Interest persistence. | Source | R |
| RC62 | Introduction validation. | Source | R |
| RC63 | Explicit sender confirmation. | Source | R |
| RC64 | Lifetime duplicate prevention. | Executable | B |
| RC65 | Recipient inbox. | Executable | B |
| RC66 | Organization outreach projection. | Executable | J |
| RC67 | Recipient acceptance. | Executable | J |
| RC68 | Recipient decline. | Source | R |
| RC69 | Organization withdrawal. | Source | R |
| RC70 | Accepted-stage progression. | Executable | J |
| RC71 | Terminal Closed stage. | Source | R |
| RC72 | Private contact-information exclusion. | Source | R |
| RC73 | Consent withdrawal suspension. | Executable | B |
| RC74 | Publication withdrawal suspension. | Executable | B |
| RC75 | Historical reference preservation. | Source | C |
| RC76 | Safe re-consent restoration. | Source | C |
| RC77 | Comparison restoration restrictions. | Executable | F |
| RC78 | Repository disclosure restriction. | Executable | J |
| RC79 | Evidence invalidation reconciliation. | Source | E |
| RC80 | Confidential aggregate metadata protection. | Source | E |
| RC81 | Semantic idempotency. | Executable | B |
| RC82 | Conditional version enforcement. | Source | T |
| RC83 | CSRF enforcement. | Source | T |
| RC84 | Deterministic transaction locking. | Source | T |
| RC85 | Transactional audit. | Source | T |
| RC86 | Recruitment consent outbox integration. | Source | T |
| RC87 | Interest outbox integration. | Source | T |
| RC88 | Independent consumer compatibility. | Source | T |
| RC89 | Rollback integrity. | Executable | F |
| RC90 | Controlled restart durability. | Executable | N |
| RC91 | Fresh migration qualification. | Executable | N |
| RC92 | Populated V0023 upgrade. | Executable | X |
| RC93 | Historical data preservation. | Executable | X |
| RC94 | Complete backend regression. | Executable | N |
| RC95 | Complete frontend regression. | Executable | N |
| RC96 | Original F14 integration preservation. | Executable | N |
| RC97 | B13 privacy and evidence regression. | Executable | N |
| RC98 | Performance and resource observations. | Executable | N |
| RC99 | B15–B17 engineering handoff. | Architecture | G |
| RC100 | Implementation report and repository integrity. | Architecture | G |
| S001 | Existing participants default private. | Source | C |
| S002 | New participants default private. | Source | C |
| S003 | Initial grant requires affirmative confirmation. | Executable | U |
| S004 | Unauthenticated consent mutation is refused. | Source | C |
| S005 | Cross-account consent mutation is refused. | Source | C |
| S006 | Ineligible participant cannot grant consent. | Source | C |
| S007 | Publication cannot grant recruitment consent. | Executable | J |
| S008 | Legacy preferences cannot grant consent. | Source | C |
| S009 | Repeated identical grant is idempotent. | Executable | B |
| S010 | Withdrawal changes effective eligibility. | Executable | B |
| S011 | Repeated withdrawal has no duplicate semantic effect. | Source | C |
| S012 | Re-consent requires a fresh affirmative command. | Source | C |
| S013 | Stale grant cannot reverse withdrawal. | Source | C |
| S014 | Owner projection reflects authoritative consent. | Executable | B |
| S015 | Consent history remains auditable. | Source | C |
| S016 | Verified organization owner can discover candidates. | Executable | B |
| S017 | Verified organization recruiter can discover candidates. | Executable | J |
| S018 | Viewer cannot discover candidates. | Executable | K |
| S019 | Pending organization is refused. | Executable | K |
| S020 | Failed verification is refused. | Source | A |
| S021 | Restricted organization is refused. | Executable | K |
| S022 | Inactive membership is refused. | Source | A |
| S023 | Revoked membership is refused. | Executable | J |
| S024 | Role change updates effective authority. | Source | A |
| S025 | Historical membership cannot authorize access. | Source | A |
| S026 | Organization selection cannot bypass authorization. | Source | A |
| S027 | Cross-tenant collection access is refused. | Source | A |
| S028 | Cross-tenant interest access is refused. | Source | A |
| S029 | Cross-tenant mutation is refused. | Source | A |
| S030 | Public company publication remains independent. | Source | A |
| S031 | Eligible opted-in candidate is discoverable. | Executable | B |
| S032 | Unpublished candidate is hidden. | Executable | B |
| S033 | Candidate without consent is hidden. | Executable | J |
| S034 | Restricted account is hidden. | Source | C |
| S035 | Revoked Hunter grant is hidden. | Source | C |
| S036 | Temporary workspace selection does not remove continuing eligibility. | Source | C |
| S037 | Self-discovery is excluded. | Source | C |
| S038 | Unrated developer remains discoverable. | Source | C |
| S039 | Accepted non-winning work remains eligible. | Source | E |
| S040 | Eligible exceptional-release work remains recognized. | Source | E |
| S041 | Duplicate revisions do not inflate evidence. | Source | E |
| S042 | Distinct repository experience remains correct. | Executable | J |
| S043 | Self-reported skills remain distinguishable. | Source | E |
| S044 | Educational evidence remains separate. | Source | E |
| S045 | Simulated financial activity cannot establish professional suitability. | Source | E |
| S046 | Authorized display-name search works. | Source | P |
| S047 | Authorized headline search works. | Source | P |
| S048 | Published skill search works. | Source | P |
| S049 | Restricted skills cannot influence search. | Source | P |
| S050 | Authorized repository search works. | Source | P |
| S051 | Restricted repositories cannot influence search. | Source | P |
| S052 | Authorized professional work search works. | Source | P |
| S053 | Combined filter semantics are deterministic. | Source | P |
| S054 | Unknown filters are refused. | Executable | U |
| S055 | Malformed filters are refused. | Executable | U |
| S056 | Unsupported availability filter is refused. | Executable | K |
| S057 | Newest ordering is deterministic. | Source | P |
| S058 | Oldest ordering is deterministic. | Source | P |
| S059 | Equal timestamps use stable tie-breaking. | Source | P |
| S060 | Re-consent cannot artificially increase chronological priority. | Source | P |
| S061 | Default pagination limit is correct. | Executable | U |
| S062 | Maximum pagination limit is enforced. | Executable | U |
| S063 | Invalid limits are refused. | Executable | U |
| S064 | Cursor scope binds the requesting actor. | Source | P |
| S065 | Cursor scope binds the organization. | Source | P |
| S066 | Cursor scope binds the authorized query. | Source | P |
| S067 | Expired cursor is refused. | Source | P |
| S068 | Changed filters cannot reuse an incompatible cursor. | Executable | K |
| S069 | Current consent is revalidated on subsequent pages. | Source | P |
| S070 | Restricted evidence cannot influence visible summary metadata. | Source | P |
| S071 | Saving creates one semantic candidate relationship. | Executable | J |
| S072 | Duplicate saving does not create duplicate relationships. | Source | L |
| S073 | Removal updates the saved representation. | Source | L |
| S074 | Comparison selection is organization-scoped. | Source | L |
| S075 | Duplicate comparison selection remains idempotent. | Source | L |
| S076 | Comparison capacity cannot exceed four. | Executable | F |
| S077 | Concurrent comparison changes preserve capacity. | Executable | F |
| S078 | Exclusion removes the selected comparison reference. | Source | L |
| S079 | Empty saved collection has stable identity. | Source | L |
| S080 | Empty comparison collection has stable identity. | Source | L |
| S081 | Custom collection creation succeeds. | Executable | J |
| S082 | Duplicate normalized active title is refused. | Source | L |
| S083 | Custom collection editing preserves identity. | Source | L |
| S084 | Archive preserves historical collection records. | Source | L |
| S085 | Archived collection cannot be silently restored. | Source | L |
| S086 | Collection membership remains tenant-scoped. | Source | L |
| S087 | Duplicate membership is prevented. | Source | L |
| S088 | Membership removal is auditable. | Source | L |
| S089 | Hidden candidate references do not disclose private details. | Executable | J |
| S090 | Comparison restoration cannot exceed capacity. | Source | L |
| S091 | Eligible recruiter can send a confirmed introduction. | Executable | J |
| S092 | Missing confirmation is refused. | Source | R |
| S093 | Invalid title is refused. | Source | R |
| S094 | Invalid message is refused. | Source | R |
| S095 | Ineligible candidate cannot receive a new introduction. | Source | R |
| S096 | Lifetime organization-recipient uniqueness is enforced. | Executable | B |
| S097 | Different recruiters cannot bypass lifetime uniqueness. | Source | R |
| S098 | Concurrent duplicate sends create one semantic interest. | Executable | W |
| S099 | Recipient can retrieve their authorized inbox. | Executable | J |
| S100 | Unrelated participant cannot retrieve another recipient's interest. | Source | R |
| S101 | Intended recipient can accept. | Executable | J |
| S102 | Intended recipient can decline. | Source | R |
| S103 | Authorized organization actor can withdraw a pending interest. | Source | R |
| S104 | Unrelated organization cannot withdraw an interest. | Source | R |
| S105 | Concurrent acceptance and withdrawal establish one valid transition. | Executable | W |
| S106 | Concurrent acceptance and decline establish one valid decision. | Executable | W |
| S107 | Accepted interest begins at Accepted stage. | Executable | J |
| S108 | Approved non-closed stage movement succeeds. | Executable | J |
| S109 | Closed stage is terminal. | Source | R |
| S110 | Terminal interest statuses cannot be reopened. | Source | R |
| S111 | Consent withdrawal hides subsequent candidate discovery. | Executable | B |
| S112 | Consent withdrawal hides applicable saved references. | Source | C |
| S113 | Consent withdrawal suspends applicable recruitment interaction. | Executable | B |
| S114 | Historical interests remain preserved. | Source | C |
| S115 | Re-consent cannot reset duplicate prevention. | Executable | B |
| S116 | Re-consent restores only currently authorized relationships. | Source | C |
| S117 | Publication withdrawal suspends recruitment visibility. | Executable | B |
| S118 | Publication withdrawal preserves independent consent. | Source | C |
| S119 | Republishing cannot override withdrawn recruitment consent. | Source | C |
| S120 | Repository restriction removes affected work. | Executable | J |
| S121 | Public evidence counts exclude restricted repositories. | Executable | J |
| S122 | Derived experience excludes restricted repositories. | Executable | J |
| S123 | Terminal invalidation removes applicable evidence. | Source | E |
| S124 | Private contact information remains undisclosed after acceptance. | Source | E |
| S125 | Restricted records cannot leak through conditional responses. | Source | E |
| S126 | CSRF protection applies to recruitment mutations. | Source | T |
| S127 | Semantic replay preserves one business effect. | Source | T |
| S128 | Materially different commands cannot reuse a receipt. | Source | T |
| S129 | Protected replay revalidates current authority. | Executable | B |
| S130 | Stale conditional updates are refused. | Executable | K |
| S131 | Failed transactions produce no partial recruitment effects. | Executable | F |
| S132 | Applicable audit and outbox effects are atomic. | Source | T |
| S133 | Duplicate event delivery remains independently idempotent. | Executable | Y |
| S134 | Recruitment cannot alter financial journals. | Architecture | G |
| S135 | Recruitment cannot expand paid commitment entitlement. | Architecture | G |
| S136 | Historical V0023 upgrade preserves prior business data. | Executable | X |
| S137 | Controlled restart preserves recruitment state. | Executable | N |
| S138 | Complete backend and frontend regression passes. | Executable | N |
| S139 | All ten original F14 integration scenarios remain preserved. | Executable | N |
| S140 | Repository and architecture inventory remain within approved scope. | Executable | N |
| D1401 | Raw consent and effective eligibility remain distinct. | Source | C |
| D1402 | B13 publication remains independently authoritative. | Source | C |
| D1403 | Existing legacy preferences remain historically preserved. | Source | C |
| D1404 | Re-consent cannot override current account restrictions. | Source | C |
| D1405 | Candidate discovery does not require numerical reputation. | Source | E |
| D1406 | Candidate discovery does not require financial settlement. | Source | E |
| D1407 | Candidate discovery does not require a published Passport. | Source | E |
| D1408 | Current Hunter grant remains authoritative. | Source | E |
| D1409 | Private Reliability remains withheld. | Source | E |
| D1410 | Financial credibility remains withheld. | Source | E |
| D1411 | Confidential evidence proof remains withheld. | Source | E |
| D1412 | Missing work context is not fabricated. | Source | E |
| D1413 | Missing verified skill tags are not fabricated. | Source | E |
| D1414 | Candidate work representations respect canonical bounds. | Source | E |
| D1415 | Authorized evidence summaries do not reveal hidden work. | Executable | J |
| D1416 | Evidence sufficiency is not an employment ranking. | Source | E |
| D1417 | Chronological ordering cannot be manipulated through consent toggles. | Source | P |
| D1418 | Candidate availability is not inferred. | Source | P |
| D1419 | Sensitive attribute filtering remains unsupported. | Source | P |
| D1420 | Candidate detail inspection uses current recruitment authorization. | Source | P |
| D1421 | Virtual collection identities remain stable. | Source | L |
| D1422 | Virtual collection validators represent actual aggregate state. | Source | L |
| D1423 | Empty collection reads do not create unrelated business records. | Source | L |
| D1424 | Archived collections remain terminal. | Executable | K |
| D1425 | Historical removal remains auditable. | Source | L |
| D1426 | Comparison restoration respects current capacity. | Executable | F |
| D1427 | Hidden comparison references cannot leak identity. | Source | L |
| D1428 | Saved reference restoration requires current eligibility. | Source | L |
| D1429 | Custom membership restoration requires current eligibility. | Executable | J |
| D1430 | Historical relationships do not independently authorize interaction. | Source | R |
| D1431 | Suspended interests retain historical provenance. | Source | R |
| D1432 | Terminal interest states survive consent withdrawal. | Source | R |
| D1433 | Closed stage survives consent withdrawal. | Source | R |
| D1434 | Re-consent cannot create a second lifetime introduction. | Source | R |
| D1435 | Acceptance does not authorize contact exchange. | Source | R |
| D1436 | Recruitment does not introduce real paid trials. | Restriction | G |
| D1437 | Recruitment does not introduce employment agreements. | Restriction | G |
| D1438 | Introduction content remains inert. | Source | R |
| D1439 | Sensitive message content is excluded from audit metadata. | Source | T |
| D1440 | Sensitive search content is excluded from unnecessary logs. | Source | T |
| D1441 | Recruitment events contain minimum canonical information. | Source | T |
| D1442 | Shortlist changes do not invent canonical events. | Source | T |
| D1443 | Current authorization precedes protected replay disclosure. | Source | T |
| D1444 | Read authorization remains consistent with committed revocation. | Source | T |
| D1445 | Current membership revocation prevents subsequent organization effects. | Executable | J |
| D1446 | Synthetic invalidation fixtures remain production-isolated. | Architecture | G |
| D1447 | Durable abuse-control limitations remain explicit. | Architecture | G |
| D1448 | Retention governance limitations remain explicit. | Architecture | G |
| D1449 | No unauthorized public operations or canonical tables are introduced. | Architecture | G |
| D1450 | B15–B17 responsibilities remain separately scoped. | Architecture | G |
| I01 | One authoritative recruitment consent record per participant. | Source | C |
| I02 | Recruitment consent defaults private. | Source | C |
| I03 | Publication cannot grant recruitment consent. | Source | C |
| I04 | Legacy preferences cannot grant recruitment consent. | Source | C |
| I05 | Current participant eligibility is mandatory. | Source | A |
| I06 | Current organization authorization is mandatory. | Source | A |
| I07 | Tenant boundaries remain authoritative. | Source | A |
| I08 | Stable candidate identity belongs to B13. | Source | E |
| I09 | Professional evidence belongs to B13. | Source | E |
| I10 | Missing evidence remains Unrated. | Source | E |
| I11 | No numerical employment suitability assessment. | Restriction | G |
| I12 | No unsupported comparative professional ranking. | Restriction | G |
| I13 | Current disclosure authority precedes recruitment visibility. | Source | E |
| I14 | Hidden evidence cannot influence visible aggregate metadata. | Executable | J |
| I15 | Candidate relationships remain organization-scoped. | Source | L |
| I16 | Comparison capacity cannot exceed four eligible selections. | Executable | F |
| I17 | Lifetime organization-recipient introduction uniqueness remains authoritative. | Source | R |
| I18 | Terminal interest states remain terminal. | Source | R |
| I19 | Closed internal stage remains terminal. | Source | R |
| I20 | Acceptance does not authorize contact exchange. | Source | R |
| I21 | Historical preservation does not establish continuing disclosure. | Source | R |
| I22 | Recruitment cannot alter professional evidence eligibility. | Architecture | G |
| I23 | Recruitment cannot alter financial state. | Architecture | G |
| I24 | Recruitment cannot expand commitment entitlement. | Architecture | G |
| I25 | Applicable business, audit and outbox effects remain atomic. | Source | T |
| SG26 | Interest consent-version bindings are authoritative and immutable. | Source | C |
| SG27 | Semantic no-op consent commands do not invalidate existing relationships. | Executable | B |
| SG28 | Re-consent restores discovery, not obsolete interest authorization. | Executable | B |
| SG29 | Publication changes cannot rewrite recruitment consent bindings. | Source | C |
| SG30 | Historical interest suspension does not mutate historical business status. | Source | C |
| SG31 | Lifetime introduction uniqueness survives obsolete consent bindings. | Source | C |
| SG32 | Retained and effective comparison selections cannot exceed four per organization. | Source | L |
| SG33 | Comparison replacement cannot silently displace an eligible selection. | Source | L |
| SG34 | Displacement preserves saved and custom collection relationships. | Source | L |
| SG35 | Failed comparison replacement cannot leave partial displacement effects. | Executable | F |
| D1451 | Initial interest creation captures the authoritative current consent version. | Source | C |
| D1452 | Client input cannot establish authoritative consent binding. | Source | C |
| D1453 | Historical interest consent binding remains immutable. | Source | C |
| D1454 | Actual consent withdrawal advances the applicable consent version. | Source | C |
| D1455 | Actual re-consent advances the applicable consent version. | Source | C |
| D1456 | Repeated identical consent commands do not artificially advance the version. | Executable | B |
| D1457 | Unrelated profile edits do not change recruitment consent version. | Executable | B |
| D1458 | Consent withdrawal suspends a pending introduction. | Source | C |
| D1459 | Consent withdrawal suspends an accepted introduction. | Executable | B |
| D1460 | Post-withdrawal recipient acceptance is refused. | Source | C |
| D1461 | Post-withdrawal recipient decline is refused. | Source | C |
| D1462 | Obsolete consent binding prevents recruiter stage advancement. | Source | C |
| D1463 | Obsolete consent binding prevents recruiter withdrawal. | Source | C |
| D1464 | Re-consent restores eligible discovery without restoring obsolete interests. | Executable | B |
| D1465 | Re-consent cannot reset lifetime introduction uniqueness. | Executable | B |
| D1466 | Publication withdrawal preserves independent consent version. | Executable | B |
| D1467 | Republishing cannot restore an obsolete consent binding. | Source | C |
| D1468 | Protected replay cannot bypass obsolete consent binding. | Executable | B |
| D1469 | Concurrent withdrawal and introduction creation preserve authoritative ordering. | Executable | W |
| D1470 | Historical interest status, stage and attribution survive consent changes. | Source | C |
| D1471 | Four eligible candidates can be selected. | Executable | F |
| D1472 | A fifth eligible selection is refused when all retained selections are eligible. | Executable | F |
| D1473 | An inaccessible selected candidate becomes hidden. | Executable | F |
| D1474 | Hidden retained selections do not disclose candidate identity. | Source | L |
| D1475 | An eligible replacement can displace an inaccessible retained selection. | Executable | F |
| D1476 | Displacement preserves the candidate relationship record. | Source | L |
| D1477 | Displacement preserves saved status. | Source | L |
| D1478 | Displacement preserves custom collection memberships. | Source | L |
| D1479 | Displacement preserves recruitment interest history. | Source | L |
| D1480 | Displacement is attributable through existing audit infrastructure. | Source | L |
| D1481 | A displaced candidate does not automatically return after re-consent. | Executable | F |
| D1482 | A non-displaced selection may restore under current eligibility. | Source | L |
| D1483 | Multiple restored candidates cannot exceed comparison capacity. | Source | L |
| D1484 | Multiple inaccessible selections use deterministic displacement ordering. | Source | L |
| D1485 | Concurrent replacements cannot exceed retained capacity. | Source | L |
| D1486 | Concurrent eligibility restoration and selection preserve effective capacity. | Executable | Y |
| D1487 | Failed replacement rolls back displacement. | Executable | F |
| D1488 | Cross-tenant displacement is refused. | Source | L |
| D1489 | Stale comparison validators cannot overwrite current aggregate state. | Executable | F |
| D1490 | Comparison displacement does not introduce additional canonical events or unauthorized disclosure. | Source | L |
| SG36 | Recipient ownership alone cannot authorize historical interest disclosure. | Source | R |
| SG37 | Obsolete consent bindings permanently exclude interests from the current-authority inbox. | Source | R |
| SG38 | Temporary suspension remains distinct from obsolete consent binding. | Source | R |
| SG39 | Currently authorized terminal interests remain visible without reopening prohibited transitions. | Source | R |
| SG40 | Hidden interests cannot leak through metadata, conditional responses or protected replay. | Source | R |
| D1491 | A currently authorized pending interest appears in the recipient inbox. | Source | R |
| D1492 | A currently authorized accepted interest appears in the recipient inbox. | Source | R |
| D1493 | A currently authorized declined interest remains visible. | Source | R |
| D1494 | A currently authorized withdrawn interest remains visible. | Source | R |
| D1495 | A currently authorized Closed-stage interest remains visible. | Source | R |
| D1496 | An unrelated participant cannot retrieve another recipient's interests. | Source | R |
| D1497 | Consent withdrawal removes affected interests from the recipient inbox. | Source | R |
| D1498 | Consent withdrawal preserves historical interest records. | Source | R |
| D1499 | Re-consent restores eligible discovery without restoring obsolete inbox interests. | Executable | B |
| D1500 | An obsolete pending interest cannot be accepted. | Source | R |
| D1501 | An obsolete pending interest cannot be declined. | Source | R |
| D1502 | Obsolete accepted interests cannot undergo stage advancement. | Source | R |
| D1503 | Obsolete interests cannot be disclosed through protected replay. | Executable | B |
| D1504 | Obsolete interests cannot be disclosed through conditional responses. | Source | R |
| D1505 | Obsolete interests cannot influence visible inbox metadata. | Source | R |
| D1506 | Publication withdrawal temporarily suspends otherwise authorized inbox visibility. | Executable | B |
| D1507 | Republishing may restore visibility when the original consent binding remains current. | Executable | B |
| D1508 | Republishing cannot restore an obsolete consent binding. | Source | R |
| D1509 | Applicable organization restrictions suspend interest disclosure. | Source | R |
| D1510 | Restriction removal restores visibility only under current applicable authorization. | Source | R |
| D1511 | Concurrent inbox retrieval and consent withdrawal preserve approved read authorization. | Executable | Y |
| D1512 | Concurrent recipient response and consent withdrawal preserve authoritative ordering. | Executable | W |
| D1513 | Lifetime organization-recipient uniqueness survives inbox removal. | Executable | B |
| D1514 | The canonical Interest response schema remains unchanged. | Source | R |
| D1515 | No unauthorized historical retrieval, relationship reauthorization or additional lifecycle operation is introduced. | Restriction | G |
| D20 | Immutable consent binding | Architecture | G |
| D21 | Transactional comparison displacement | Architecture | G |
| D22 | Current-authority inbox | Architecture | G |
