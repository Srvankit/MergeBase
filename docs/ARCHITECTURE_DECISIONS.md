# Frontend architecture decisions

## B15 notifications and oversight

[Approved D1 through D18](B15_NOTIFICATION_ARCHITECTURE.md) govern independent projection, current disclosure, administrative inspection and recipient-scoped bulk synchronization. See the [implementation report](B15_IMPLEMENTATION_REPORT.md) for qualification limits.

## B11 backend decisions

The [independent audit](B11_FINAL_AUDIT.md) records the D3 observation floor, B10 authority revalidation and D11 closure safeguards.

[Contribution verification and review](CONTRIBUTION_VERIFICATION_ARCHITECTURE.md) records D1–D9 and follow-up D10 and D11. A timely verified submission protects the commitment. The human decision has no financial side effects. After cutoff, block changes and revision while retaining authorized acceptance or rejection. Closed issues require proof of closure by the same timely merged PR.

## B10 backend decisions

The owner approved D1 active Hunter and global one-claim policy, D2 sponsor and reviewer exclusions, D3 explicit Open Race participation, D4 strict FIFO, D5 explicit offer acceptance, D6 database deadline expiry, D7 bounded transactional processing, D8 aggregate availability and D9 one global offer mutually exclusive with an active paid claim. [Rules, locking and future limits](COMPETITION_CONCURRENCY_ARCHITECTURE.md) govern over earlier planning assumptions. Waiting has no global cap. The [final audit](B10_FINAL_AUDIT.md) records the D6 correction to effective private history and the D7 recovery evidence.

See [F17 proposed decisions](../architecture/decisions/F17.md) for the separate backend design register. Earlier frontend decisions remain in effect.

## B09 · Marketplace decisions D1–D8

The product owner approved [D1–D8](MARKETPLACE_DISCOVERY_ARCHITECTURE.md). Use exclusive current issue classification and immutable category keys, aggregate private requests, require evidence for metadata and trust, restrict paid history and quarantine, use deterministic PostgreSQL search, maintain versioned private collections and emit two minimal transactional events. D8 excludes closed bounty issues from automatic marketplace re-entry. B07 and B08 retain independent authority over subsequent legitimate activation. The original closed identity never changes. Explicit reopening remains deferred. The [B09 audit](B09_FINAL_AUDIT.md) verifies D6 replacement against the complete owner key set and D8 suppression independently of successor activation.

## B08 · Simulation decisions D1–D8

The owner approved [all eight decisions](FUNDING_ACTIVATION_ARCHITECTURE.md). Serialize initiation on the issue, retain confirmed holds, balance simulated gross and allocation journals, consume authenticated status snapshots, preserve independent drafts, implement five existing finance operations and bind current consent to authorization and recovery. D8 preserves contradictory late confirmation as immutable issue-wide quarantine, with no transition from Failed, corrective journal or automatic release. Commercial provider, custody and settlement decisions remain open.

## B07 · Individual bounty proposals and informed consent

The product owner approved [the first six decisions](BOUNTY_GOVERNANCE_ARCHITECTURE.md). Sponsorship is individual, consent requires a different current B05 personal administrator, submitted terms are immutable, competing sponsors are allowed, only open discovered issues qualify and the protected consent GET includes a review projection. Funding and activation remain separate. See the [audit](B07_FINAL_AUDIT.md).

**D7 and D7.1 approved.** Use a separate authority period. Preserve it across routine synchronization and expiry. Deny stale or uncertain access until independent refresh. Interrupt on material loss. Keep ambiguous legacy approvals historical. Require original-reviewer revocation for replacement of approved proposals. See the governance record for recovery limits and B08 revalidation.

## B06 · Educational evidence

The [approved B06 decisions](LEARNING_CENTRE_ARCHITECTURE.md) separate educational evidence from economic and professional records. Lessons are self-reports. Grades measure exact answers within one immutable edition. Diagnostic matches concern a selection only. Private milestones establish no contribution, payout, recruitment or public credential rights. Review the owner-history contract before B16. See the [local audit](B06_FINAL_AUDIT.md).

## F15 · Native technical illustrations and inspectable geometry

Use inline SVG, CSS view timelines and the existing lazy Motion boundary. This avoids a new dependency and preserves the first render without scripting for essential copy. A native button group and live description provide keyboard inspection. Use the same integer ledger inputs for table, chart and tooltip. Keep account transitions immediate. Consequences include static storytelling in browsers without timeline support and a continuing need for browser and print review.

## F03 marketplace

- Use one route with typed parameters so back, forward and shared links reproduce browsing criteria. Native history updates notify subscribers synchronously to keep controlled inputs aligned with the URL.
- Use the existing mock-provider pattern and precompute searchable text and facet values once. A 120-entry local read model needs neither a remote cache nor a global state framework. Render only the current page.
- Model the four listing kinds separately. Saved and recent are collections across kinds. Keep simulated time fixed for deterministic tests. Do not derive a reward from an issue or request.
- Use local storage only for non-sensitive collection IDs and view preference. Defer history reordering within Recent until the summary closes. This keeps the trigger mounted while the dialog has focus.
- Enable explicit TypeScript import extensions under noEmit for shared source modules executed by the existing Node 24 test runner.

## F02 public site

- Choose locally packaged Fontsource variable fonts over remote CSS or build-time font downloads. Pin them through the lockfile and retain their OFL notices. The Latin subset limits transfer size and leaves other scripts to fallbacks.
- Use CSS and inline SVG for the technical illustrations. Native view timelines allow progressive scroll effects without a JavaScript scroll loop. Unsupported engines see static diagrams.
- Use Motion for React only in the landing feature. LazyMotion defers its layout features. CSS handles the first viewport independently. No separate animation engine is needed.
- Reuse the preview contract, shared controls and domain presentation components. The production homepage offers in-page demonstrations while internal design references remain development-only. Avoid speculative production addresses in metadata.
- Local Chrome measurements are lab observations. Recheck on throttled hardware and collect field percentiles after deployment before drawing conclusions about production performance.

## F01 decisions

- Adopt next-themes for early initialization and persistence. A client-only effect would change colours after first paint. Limit hydration suppression to the document element.
- Compose native controls with Radix primitives for overlays, menus, tabs and toast. This adds runtime dependencies but delegates keyboard and focus behaviour to maintained primitives. Keep styling and public APIs local.
- Use a development environment guard for both preview pages and test real production HTTP responses. Navigation hiding alone is insufficient.
- Use Playwright Core with local Chrome and axe-core as development dependencies. This avoids a browser download, with reduced portability and coverage limited to Chrome.
- Use integer decomposition and Intl currency precision for display. No financial calculations or conversions occur in components.

## F00 package boundary

Keep the lockfile and scripts under frontend. A root workspace manager adds little until another JavaScript package exists. This leaves the future Java build independent and requires running pnpm from frontend.

## Data boundary

Use a single injected read service instead of embedding fixtures in React or maintaining a mock HTTP server. This keeps local development lightweight. A later REST provider must handle validation and network failures. Domain types document shape only.

## Rendering and styling

Use static server components and system fonts to avoid runtime JavaScript for interactions and external font downloads. The installed system determines exact font metrics. Initialize shadcn manually with components.json, aliases, cn and Tailwind variables. Defer component generation and a full semantic palette to F01.

## Quality tools

Use ESLint 10 with direct Next core web vitals, React Hooks and TypeScript rules. The preset pulled three plugins with incompatible peer ranges and ESLint 9 was deprecated. Core syntax selectors check React attribute names, image alternatives, document language and click handlers on div and span elements. These checks require explicit attributes and cannot assess rendered semantics or keyboard behaviour. Revisit full JSX accessibility and import plugin coverage when compatible.

Use the Node test runner and loopback HTTP instead of a browser automation dependency. This verifies compiled HTML but leaves visual layout, keyboard behaviour and browser compatibility for later review.

## F04 decisions

- Reuse the F03 inventory and apply a bounded local log of simulated commands. Rebuild the marketplace index only on catalog replacement. Roll back in-memory changes on write failure.
- Maintain one immutable reviewed specification per activated mock bounty. Use the draft UUID as the local idempotency key. Block additional attempts on the same issue while confirmation remains uncertain.
- Use the existing decimal parser and integer basis points. Workflow policy v2 enforces 10–150 title characters and FIFO offers lasting 24 hours or until the bounty deadline. Specification v1 and local storage v1 are independently versioned. See [unresolved decisions](BUSINESS_RULES.md#unresolved-decisions).
- Development participant controls are gated by build mode. Anonymous sandbox proposals and creation contain no credentials. Client state has no security authority.

## F05 decisions

- Use fixture-derived immutable identity and capabilities with a typed external store. The selected role changes the workspace presentation only.
- Keep one device theme and separate account marketplace collections. Preserve untagged workflow records as guest data. Add owner metadata to the existing log so published capacity, issue uniqueness and pending funding checks stay shared.
- Use explicit internal return routes. Fall back to the workspace for other destinations. Do not create real credentials, OAuth exchanges or session tokens.
- Keep the local registration slot, profile length limits and simulated expiration controls as presentation choices. Server authorization and production identity policy remain future work.

## F06 decisions

Reuse the existing event log for submissions to prevent a second claim dataset. Rebuild typed verification and history during replay. Use a read-only Ada archive with distinct historical IDs for financial examples. Native SVG and CSS avoid another chart dependency. The catch-all route validates path depth and IDs against the current account. See [analytics](DASHBOARD_ANALYTICS_ARCHITECTURE.md) and [workflow limitations](CONTRIBUTION_SUBMISSION_WORKFLOW.md).

### F06 audit decisions

Separate PR identity from a revision and its checks. Preserve earlier different-PR events on replay and keep the current URL as the editor default. Centralize cumulative payout values in the projection and identify duplicate financial records before summation. Treat the 24-hour inactivity warning and 72-hour review period as policy defaults independent of future scheduling.

## F07 Funder dashboard

Derive the [funding ledger](FUNDING_ANALYTICS_ARCHITECTURE.md) from existing receipts and shared contribution records to avoid divergent balances. F06 archive entries lack funder attribution, so separate examples demonstrate closed projects. Replace fixture attribution and local timestamps with authoritative backend records before production.

### F07 audit decision

Persist the provider response timestamp with each new simulated funding event. Keep absent legacy dates unknown. Do not backfill using a draft date, current clock or receipt visit. Historical sponsor matching is deferred to F14 and requires explicit associations before joining archived Hunter contributions to funders.

## F08 Maintainer dashboard

Extend the versioned workflow log for consent submission and review. Replay evaluates decisions against the applicable repository and latest claim revision. Avoid a separate Maintainer store for shared evidence. Use a mock assignment directory because public repository projections lack authoritative GitHub IDs. See [F08 governance](REPOSITORY_GOVERNANCE_ARCHITECTURE.md).

F08 finalization retains catalog object identity for indexing and protects shared terms against mutation. New merged scenario submissions persist separate mock verification and merge evidence per revision. Replaying an old submission cannot infer a historical provider timestamp. Technical acceptance applies to one contribution and never allocates a financial reward.

## F09 administration

Separate operator MFA from participant identity. Reuse workflow replay for oversight and keep financial scenario data outside historical ownership. Project SET-901 from its authorization event to avoid mutable copies. Production routes fail closed. See [access decisions](ADMINISTRATIVE_ACCESS_ARCHITECTURE.md).

F09 finalization binds confirmation to a single operator snapshot and verifies audit persistence before reporting success. Historical allocation arithmetic and evidence completeness are separate checks. No historical winner relationships are reconstructed.

## F10 developer identity

Use provider aliases for stable public lookup and retain subject ownership across edits. Extend F05 progress with optional v1 publication preferences. Reuse F08 evidence checks for both pending decisions and accepted evidence. Preserve live workflow eligibility independently from preview thresholds. Export uses native print from a freshly authorized public projection.

## F11 learning and practice

Use an editioned learning event log under the immutable participant subject. Reuse F03 practice identifiers and saves, F05 identity and F10 public allowlists. The diagnostic choice is separate from submitted code. Only a supported observation can complete the practice check. Replay derives outcomes and retains archived editions. Browser storage cannot guarantee integrity. See [assessment decisions](ASSESSMENT_ENGINE_ARCHITECTURE.md).

F11 finalization pins the edition 1 assessment variant by module ID. Public catalogue order is a presentation choice and cannot change historical evaluation. Changes to question wording during this pre-release review preserve keys and scoring. No production migration is implied.

## F12 · Company and Talent

Store tenant-scoped aliases and events instead of copying profile snapshots. Recheck current publication at read time. This favors safe revocation over historical completeness. See [organization access](ORGANIZATION_IDENTITY_AND_ACCESS.md).

## F13 · Notifications and settings

Project authorized updates from validated domain histories and persist only flags and channel choices. This avoids a second sensitive event store. The trade-off is repeated synchronous replay. [Privacy and authorization](NOTIFICATION_PRIVACY_AND_AUTHORIZATION.md) describes invalidation and production requirements.

## F14 · Preserve authoritative histories

Use scoped domain projections and explicit fixture mappings. Avoid mutable global copies or heuristic joins. Separate historical exceptions from linked USD arithmetic. Reject unsafe writes while preserving the original workflow log. Keep reconciliation within administrative grants. The tradeoff is repeated synchronous local projection pending a transactional backend. See [initial findings](UNIFIED_MOCK_DATA_ARCHITECTURE.md).

The final audit retains rejected log positions to preserve stable references during partial replay. Recovery remains read-only for unsafe history. A fresh browser journey complements checkpoint scenarios so cross-role lifecycle decisions can be verified without injecting successful decisions.

## F15 final audit

Consolidate the two mb-rise keyframe definitions. Next can emit route CSS in different orders, so a duplicate name could change dialog and workspace motion after navigation. Remove opacity interpolation from this shared entrance and leave timing with the consumer.

## B12 winner resolution and financial integrity

D1–D17 govern adjudication, identity independence, contradictory reconciliation and protected seats. See [approved decisions and boundaries](WINNER_RESOLUTION_ARCHITECTURE.md).

B12 audit clarification under D15 and D16 preserves original enrollment through revocation and serializes movement evidence across issues. See [the independent audit](B12_FINAL_AUDIT.md).

## B13 reputation and publication — approved decisions

Product owner approved Option 1 for D1–D18 with SG01–SG18. D1–D5 establish descriptive counts, verified professional work and separate factual role histories. Scores remain null. D6 keeps one commitment. D7 uses reputation.projector.v1 independently of audit delivery. D8 keeps terminal invalidation and a fixed B13-evidence.1 policy. D9–D12 establish sole profile consent, independent immutable public identity, field-level revocation and dynamic Passport generation. D13–D17 isolate simulated finance, education, restricted repository history and recruitment, with source-driven correction only.

D18 supersedes D7's repository key proposal and clarifies SG03. Only contribution proof persists for experience. Count distinct stable repositories over currently eligible claims in the applicable authorized snapshot. Losing the last support removes the count. A different qualifying claim may re-establish it without undoing invalidations. No repository-level record, counter or lifecycle event.

### B13 D19 · Authoritative evidence correction

Approved option 1 narrows D17. The projector reconciles immutable B11 acceptance
against its exact attempt, claim, author, specification, repository and review.
No current authoritative transition proves a historical acceptance wrong.
There is consequently no production invalidation predicate or issuer. Missing
proof is temporarily unverifiable, restricted disclosure is reversible, and
ambiguous or discretionary correction requests are unsupported. Eligible records
count once. A demonstrably ineligible classification requires a separately
approved contradiction source and policy. Prior terminal records never count
or revive. Only isolated test fixtures model such contradictions. D18 experience
can return through independent support. Neither administrator instructions nor
database ownership constitute correction authority.

### B14 recruitment decisions D1–D22

- D1–D3. The participant owns one global, independently versioned consent. No row means private. Publication, legacy preferences and organization membership cannot opt anyone in. Discovery needs an active account, live Hunter grant, published B13 profile and current consent. No minimum evidence, selected workspace or Passport prerequisite applies to candidates.
- D4–D6. Use the public B13 evidence policy, a maximum of 100 eligible works, literal all-term search, disclosed filters and chronological ordering by first consent creation and immutable ID. No numerical ranking, inferred availability or fabricated technical claims.
- D7–D8. Active Company sessions need current verified tenant authority and an owner or recruiter seat. Lists belong to the organization. Archived custom collections cannot reopen. Preserve hidden references and apply D21 to comparison replacements.
- D9–D11. One introduction per organization and recipient for life. Only sent can become accepted, declined or withdrawn. Accepted opens the internal stage, Closed ends it. No exchange of contact records or automatic expiration. Production outreach remains gated on approved abuse protections.
- D12–D14. Withdrawal suspends disclosure. Publication remains independent. Recompute work from current repository access and independent evidence eligibility. Historical professional records remain under B13 authority.
- D15–D19. Reuse B01 audit, transaction and consumer boundaries. Only consent and interest changes use recruitment domain events. No discretionary administration. Reauthorize every operation including protected replay. Preserve nine operations and additive owner, evidence and validator metadata.
- D20. Capture the authoritative consent version at creation under the recipient lock. Its immutable value governs both sides. Actual withdrawal permanently invalidates the binding without changing the stored status, stage, attribution, timestamps or lifetime uniqueness. Re-consent permits new discovery. Existing obsolete relationships have no reauthorization workflow.
- D21. Retain at most four compared rows per tenant. Under organization serialization replace the oldest inaccessible relationship by creation time then ID. Never displace an eligible member. Record displacement in atomic audit only. Preserve all other references. A displaced person requires explicit reselection.
- D22. The inbox discloses only current relationships, including authorized terminal records. Reapply account, role, publication, consent version and organization checks before pagination. Temporary restriction removal can restore a current binding. No historical flag, response override or new operation exists.

The [B14 independent audit](B14_FINAL_AUDIT.md) retains D1 through D22 without extending relationship authorization, the historical inbox, comparison persistence or public operations.

## D02 managed staging · approved design

- D1. Limit staging to intermittent availability and ₹0 monthly infrastructure spend.
- D2. Evaluate Netlify Free first, Cloudflare Workers second, Render Free for Java and Neon Free PostgreSQL 17. Exclude Vercel Hobby pending independent eligibility evidence.
- D3. Accept required provider branding temporarily on staging. Preserve F15 design.
- D4. Isolate managed staging from B17 controlled deployment.
- D5. Require authenticated forwarding, durable single-use requests and full application authorization before permitting public backend routing.
- D6. Qualify managed PostgreSQL in isolation with unchanged historical migrations and restricted roles.
- D7. Allow staging cold starts and delayed workers with durable recovery and authoritative deadlines.
- D8. Block staff and privileged operations pending independent compliant authentication.
- D9. Retain simulation only. Deny actions lacking independent financial authorization.
- D10. Use separate staging GitHub OAuth and App registrations.
- D11. Stop on quota exhaustion. No paid fallback or automatic upgrade.
- D12. Limit work to repository implementation and isolated verification. Provisioning and deployment require separate action.

See [D02 design and verification register](D02_MANAGED_STAGING.md). D13 approved V0027 for a migration-owned operational nonce table and restricted atomic reservation with bounded cleanup. Keep the 53 business tables separate.

D14 approved independent local credential-free builds and temporary pinned Netlify tooling. Keep projects private and unlinked. Withhold uploads pending proof of signing-key isolation, including packaging, aliases and rollback. Cloudflare remains the fallback.

## D03-CP07 D1–D4 · approved for CP08

CP09R limits retained migrate:staging authorization to read-only validation of the complete approved V0001–V0027 history. No retained initialization, repair or pending application. Future migrations require separate release policy approval.

Retain mergebase_dev and its restricted _owner and _app roles in the isolated Neon staging project. Owner-role rename authority was unavailable. Explicit MB_MANAGED_DB_IDENTITY=retained-bootstrap selects this family only for ordinary managed staging. The selector conveys no authority. Require direct host authorization, verified TLS, staging profile, simulation, existing proofs and full privilege validation. Bootstrap remains empty-only without a selector. Preserve controlled identities, canonical staging and every historical migration. No live mutations or privilege changes. See [CP08](D03_NEON_IDENTITY_COMPATIBILITY_REPORT.md).
