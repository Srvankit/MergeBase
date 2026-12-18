# F15 · Premium visual transformation

Final engineering audit · 17 December 2026 · product-owner visual approval and local finalization on 18 December 2026

Start from the repository root with `.\scripts\web.ps1 dev` and open http://127.0.0.1:3000/. Run `.\scripts\web.ps1 test:visual` in another terminal. Use the existing Codex Node 24 and pnpm launcher or the documented frontend equivalents. Production checks used a local build on port 3125 with VISUAL_PORT set to 3125. The pre-commit baseline on feature/f15-visual-refinement was 8e111df9e1ef3797511eafa102d28e9a4cb56888. It started clean with all fifteen non-merge foundation commits from F00 through 57a5742 (F14) present and no tracked difference from that finalized tree.

## Recovery verification · 18 December 2026

Before writing files, verified feature/f15-visual-refinement at 8e111df9e1ef3797511eafa102d28e9a4cb56888. The backup/f15-recovery ref pointed to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d, whose parent is the same HEAD. The index was empty of changes, with no merge, cherry-pick, sequencer or rebase state. The F00–F14 commits listed below were all ancestors.

The union of modified and untracked paths exactly matched the recovery commit. All 57 Git-normalized blob hashes matched, including all 14 additions. The backup diff contained 1,633 insertions and 150 deletions. The original implementation counted 42 tracked modifications. During the first final audit, frontend/src/features/landing/motion.tsx became the 43rd. Its 13 insertions and three deletions retain a reference to the pending preview observer and disconnect it on replacement or unmount. That cleanup was already in the backup. The change is within F15. No extra milestone code, credential matches, dependency or lockfile changes were found.

The recovery commit is a preservation point, separate from the final local F15 commit. The recovery check leaves the backup, main, develop and F16 untouched. Documentation added after the hash comparison accounts for the difference between the restored files and this report.

### Post-recovery validation

The isolated F14 archive reproduced 599 passing tests. All 36 archived test files matched 57a5742. The restored branch passed all 603 Node tests, with the four F15 additions and no skips. The ten integration scenarios, fresh browser journey, SET-901 checks, 16 development suites and 10 production suites passed. Prettier, zero-warning ESLint, strict TypeScript, peer checks and production build passed. No further implementation changes were required.

The local gallery retained the original 36 pairs and 151 final images plus three authorized moderator pairs, for 39 pairs and 154 final images. Rechecked 193 unique PNG hashes, image decoding and 24 positive-duration recordings, sampling three frames per clip. Inspected representative fresh screen captures and the new A4 PDF. All 145 words were within the single page. The product owner explicitly approved the existing visual implementation, recovery documentation and local commit.

### Recovery performance replay

Chrome 159.0.8154.108 was used for both builds on 18 December, a different patch from the earlier audit. The same local production fixtures, 1440 × 1000 viewport and disabled GPU were used. Alternated ports and order with one warm-up and six measured navigations per build per route. The table gives median milliseconds for F14 → F15. The H1 proxy includes browser automation overhead.

| Route | Load | Visible H1 |
| --- | --- | --- |
| Home | 77.25 → 81.80 | 116.50 → 138.30 |
| Marketplace | 51.35 → 49.30 | 120.65 → 122.00 |
| Detail | 41.60 → 35.35 | 97.15 → 91.20 |
| Hunter | 46.00 → 42.65 | 102.30 → 100.45 |
| Funder | 42.45 → 44.75 | 96.50 → 103.30 |
| Learning | 39.55 → 37.70 | 84.50 → 87.10 |
| Talent | 35.35 → 36.40 | 97.60 → 93.70 |
| Notifications | 33.90 → 31.75 | 75.55 → 76.15 |
| Home with motion | 63.55 → 54.05 | 115.30 → 101.35 |

The first reduced-motion home H1 increase of 18.7 percent warranted investigation. Sixteen additional alternating samples per build gave 77.70 → 83.95 ms load and 121.65 → 135.30 ms H1, an 11.2 percent H1 increase. The threshold breach did not repeat, but the slower median deserves monitoring. No long tasks appeared in the initial measured windows. The network had no running animations after 3.4 seconds. The footer again contributed 0.2925 to F14 detail shift, with total shift falling from 0.293 to 0.001 on F15. See ignored recovery-performance.json and recovery-home.json. Local measurements and the limitations below still apply.

## Initial audit and response

The pre-change production inspection used 36 real Chrome views. The [F14 inventory](DEVELOPMENT_ROADMAP.md) and earlier operator dashboard capture supplied additional context. The following priorities describe what drove the work.

| Priority and area | Observation | F15 implementation |
| --- | --- | --- |
| P0 · Shared | Similar dark panels, fine metadata, weak selection and uneven loading | Preserved Geist Variable and JetBrains Mono. Tuned surface contrast, highlights, secondary text, panel spacing, page titles, focus, presses, overlays, hover, skeletons and selected states. EmptyTrace supplies four technical motifs with existing explanations. |
| P0 · Marketing | The chip and long passive rail left review decisions unexplained | Original branching SVG network, repository and PR links to the sample, shorter copy, native scroll reveals, ten selectable checkpoints and a live description. Learn, practice, contribute, evidence and opt-in discovery retain distinct sections. |
| P0 · Marketplace | Similar categories and a large detail-page jump | Distinct edges and labels, flatter list rows, search focus, active categories, filter separation and tabular rewards. Reserved a two-panel detail skeleton. Refined specifications, action panels, creation choices and transitions without altering prerequisites. |
| P1 · Identity and shell | Sparse sign-in panel, hard-to-scan selections and navigation | Technical dot field around the existing identity circuit, role and goal highlights, balanced setup headings, route-aware public links, workspace rail indicator and mobile sheet spacing. Existing switchers, account controls, search and permission logic remain shared. |
| P0 · Workspaces | Competing summary blocks and imprecise point inspection | Hunter gives active work a stronger edge in its asymmetric layout. Subpage entries, empty histories, revision rows and segmented controls share the treatment. Hunter and Funder use a vertical event guide, keyboard hint, clamped inspection and unsmoothed steps. Funding allocations, ledger rows and period selections retain original units. Maintainer reviews separate records, checks and tickets. Administration uses tighter diagnostic panels, tables and filter rules. |
| P1 · Professional evidence | The selected dimension and sources were easy to lose | Added a named selection and radial marks to the existing orbit, separated skill source groups and refined Passport identity, evidence panels and print breaks. Preserved F10-preview.1, unrated states and visibility. |
| P1 · Learning | Similar hero illustrations and a weak next-step indicator | Current module semantics and shading, clearer lesson links and disclosures, tabular progress, a distinct terminal trace for Practice and more readable code inputs. Eight paths and assessment logic unchanged. |
| P1 · Company | Empty metrics, dense comparison and pipeline rows | Organization accent, candidate focus, line spacing and a sticky source column in the scrollable comparison. Evidence remains alphabetical and consent-driven. |
| P1 · Communications | Unread indicators and settings choices lacked differentiation | Unread edge, grouped date rules, preference rows, larger checkbox targets and theme selection. Read, archive, session, privacy and deletion controls retain their original scope. |
| P0 · Mobile | Filters, navigation and comparison competed for width | Safe-area padding, larger actions, two-column sample stages and smaller table source widths. Kept the existing mobile drawer and accessible table. |

See [tokens](PREMIUM_VISUAL_DESIGN_SYSTEM.md), [motion](MOTION_DESIGN_ARCHITECTURE.md), [components](VISUAL_COMPONENT_GUIDELINES.md), [charts](DATA_VISUALIZATION_GUIDELINES.md), [responsive layouts](RESPONSIVE_EXPERIENCE_ARCHITECTURE.md), [accessibility](VISUAL_ACCESSIBILITY_GUIDELINES.md) and [performance](ANIMATION_PERFORMANCE_GUIDELINES.md).

## Engineering and scope

No dependency, lockfile, domain service, contract, persistent schema, formula, role grant or canonical identifier changes. Existing business rules remain authoritative. Only presentation geometry moved into a pure helper. No live verification, authentication, transfer, recruiter delivery, trial, professional certification or backend was enabled.

- Passed Prettier, zero-warning ESLint, strict TypeScript, pnpm peer checks, Next production build and production homepage smoke. Finalized F14 reproduced 599 tests. Four new cases cover absent data, coincident events, zero fees at one instant and independent sample checkpoints. All 603 passed with no skips.
- Development Chrome passed browser, landing, market, workflows, identity, hunter, funder, maintainer, admin, profile, learning, company, notifications, integration, journey and visual. Production Chrome passed integration, notifications, company, learning, profile, admin, hunter, funder, maintainer and visual. Production exercised marketplace search and summaries, detail, creation step guard and specification, operator denial, profile and Passport, assessment, practice, tenant isolation, finance and preferences. Development-only simulations stayed unavailable.
- Resolved an ambiguous Discover control, strict index access, an unused temporary capture import and a low-contrast creation entrance. Learning timed out once during concurrent Chrome runs at a role gate and passed on repeat with 19 scans. The first production visual run expected a development loading control. The test now verifies that production renders opportunities without the preview and development shows the preview.
- Automated checks included keyboard checkpoint selection, chart Home and End, modal focus return, theme persistence, reduced motion, offscreen pause and axe scans. F15 ran five scans per environment. Integration ran eight development and four production scans, plus two fresh-journey scans. Role suites added their own coverage. Checked document overflow at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. Verified actual A4 output in coverage/f10-passport.pdf, f11-passport.pdf and f11-passport-private.pdf. Text extraction found no out-of-page words. Inspected a rendered one-page Passport. The PDFs are unsigned local demonstrations.

### F14 scenario replay

All ten passed within their supported simulation boundaries. See [record semantics](PLATFORM_INTEGRATION_WORKFLOWS.md).

| Scenario | Result |
| --- | --- |
| A · Contribution | Studio proposed, Ada consented and Studio confirmed USD 100 plus USD 10. Lin claimed, submitted and revised the same PR after changes. Two attempts, one accepted contribution, zero resolved winners, attributable settlements, fabricated payouts or promotions. History, recipient updates and evidence synchronized. |
| B · Authorization | SET-901 preserved a single authorization, audit and reservation. Repeat rejected. No completed payment, earnings increase or reputation promotion. |
| C · History | Linked, archived and unattributed scopes stayed separate. |
| D · Funding recovery | Failed attempts permit eligible retry. Pending and unknown outcomes stay restricted. |
| E · Competition | Mode capacity, independent queue membership and FIFO offer boundaries retained. |
| F · Learning | Owner progress and immutable attempts stayed separate from financial eligibility and paid work. |
| G · Talent | Published evidence and distinct discovery consent governed shortlisting and recruitment. |
| H · Revocation | Profile, Passport, learning, candidate, notification and export visibility followed current authorization. |
| I · Administration | Operator capabilities and production restrictions remained independent of account, organization and repository authority. |
| J · Persistence | Session expiry, reloads, stale commands, account isolation and damaged history safeguards retained. |

## Implementation-stage production comparison

Chrome 159.0.8154.60 on Windows with GPU disabled, 1440 × 1000, dark mode and reduced motion. Same browser script, seeded local fixtures, one warm-up then three same-context reloads per route. Each cell gives F14 → F15 medians. Load is Navigation Timing duration. H1 measures elapsed time when Playwright observed the first visible main heading. It can include test overhead and precede full data readiness. Shift sums unexpected layout shifts through the observation window of 350 ms after heading visibility. Focus measures two animation frames after focusing the first main control. JS sums observed encoded script resource sizes, including script prefetches.

| Page | Load ms | H1 ms | Shift | Focus ms | JS KiB |
| --- | --- | --- | --- | --- | --- |
| Homepage | 63.4 → 56.3 | 104.6 → 107.2 | .001 → .001 | 16.4 → 17.2 | 260.83 → 261.42 |
| Marketplace | 42.2 → 33.3 | 124.3 → 109.9 | .064 → .066 | 6 → 7.4 | 345.04 → 345.63 |
| Bounty | 37.6 → 42.5 | 95.2 → 96.9 | .293 → .001 | 13.9 → 15.6 | 263.71 → 264.34 |
| Hunter | 30.4 → 29.6 | 79.8 → 86.8 | 0 → 0 | 13.6 → 6.3 | 270.94 → 271.32 |
| Funder | 44.8 → 26.5 | 112.5 → 83 | 0 → 0 | 15.5 → 6.9 | 279.12 → 279.43 |
| Learning | 37.4 → 28.2 | 74.5 → 68.8 | .001 → .001 | 13.7 → 8.2 | 279.44 → 280.40 |
| Talent | 28.3 → 24.8 | 83.9 → 73.8 | 0 → 0 | 13.7 → 8.9 | 255.40 → 255.63 |
| Notifications | 34.2 → 28.2 | 94.6 → 80.5 | 0 → 0 | 12.1 → 12.6 | 254.30 → 254.49 |

No median load or heading regression exceeded 15 percent. Bounty load rose 13 percent while its skeleton removed most measured shift. Maximum median JS growth was under 1 KiB. One homepage focus sample reached 262.6 ms versus 113.2 ms in the baseline. One reduced-motion run saw a 59 ms task. A separate three-load normal-motion probe recorded one 67 ms startup task and no running network animations after 3.55 seconds on any load. Small samples and warm caches limit interpretation. These measurements do not establish field Core Web Vitals.

## Evidence and acceptance

Open frontend/coverage/f15-review.html locally. All 193 PNG references decoded, including 39 F14 frames and 154 distinct F15 frames. All 24 MP4s loaded with positive durations. The gallery and f15-inventory.json list exact paths. Paired captures use f15-before- and f15-after- with matching filenames. Supplementary views use f15-extra-. Public navigation appears in the hero and marketplace. Production admin comparisons show the restriction screen. The additional fa-before- and fa-after- development pairs show the authenticated operator experience.

Recordings under f15-video- and fa-admin.mp4 cover network, scrolling, lifecycle, public links, search, card inspection, wizard, sign-in, role selection, workspace navigation, Hunter and Funder charts, review changes, admin moderation, evidence dimensions, Passport reveal, roadmap, practice submission, talent filters, comparison, recruiter response, notification read, theme settings and mobile navigation. Clips are CDP captures encoded locally with FFmpeg. Some are brief. Raw samples are in f15-before.json and f15-after.json. All evidence is ignored by Git and remains local.

**Verified** · Engineering checks, simulations, measured routes, gallery decoding and playback metadata passed. No known blocking failure remains.

**Visually approved** · The strongest composition changes are the network, lifecycle and Practice graphic. Operational screens preserve familiar layouts and use focused hierarchy, data and interaction refinements. Some dashboards remain dense. The short clips, narrow comparison table and long-form continuations remain useful targets for physical-device testing.

**Restricted or unverified** · Production admin access, organization spending without attribution and real-world operations remain restricted. No claim of full WCAG conformance, browser parity, continuous frame-by-frame privacy inspection, real-device zoom or field performance. Safari, Firefox, physical devices, screen readers, forced colours and accelerated graphics require further review.

**Deferred** · The [prioritized F16 inventory](DEVELOPMENT_ROADMAP.md) covers security, architecture, persistence, performance, portability and backend readiness. Authorization covers the local F15 commit only. Push, merge and F16 require separate authorization.

## Audit findings and finalization

**Engineering scope.** The branch and initial 42 modified and 14 untracked files matched the request. Git ancestry checks passed for 4032b89, 2554113, 4e30bea, bd40614, 19efbcf, 19415ab, 2a590db, 27b8837, 4a72f67, 34696d5, c88caab, 1dc8151, e6723e5, 2b40644 and 57a5742. HEAD contains the same tracked tree as 57a5742. No original test file, dependency, lockfile, provider, service contract or identity reference changed. Reviewed the existing four Node additions and retained them. Further gaps concerned actual DOM, keyboard and storage events, so new assertions belong to the Chrome suite.

**Corrections.** The shared and notifications styles had competing mb-rise keyframes. One full-contrast translation now serves both. EmptyTrace enters once when motion is allowed. The landing component disconnects pending preview observation on unmount as well as intersection. A zero-total chart labels the baseline once. The selected marker now follows the same clamped index as the guide and accessible value. Financial state still comes from the original services. The browser suite covers all ten stages and compares storage before and after. It also changes a session from another tab with motion enabled and requires the chart and board to detach. A first attempt to create another tab from the single-page test context failed. A real browser popup now exercises the shared origin without changing isolation.

**Visual judgment.** The contribution illustration and Practice console are distinctive. The strongest hierarchy improvement is the compact, inspectable lifecycle in place of the lengthy rail. Authentication uses the existing circuit and a different surface, while onboarding selection and balance changed more than page composition. Workspace panels remain recognizably related. Funder periods, review metadata and operator scope labels justify much of the density. The moderator overview repeats some counts across a scale comparison and a quick summary. A later design review can decide whether that redundancy is worth the space. At phone width the comparison has intentionally scrollable columns and pinned evidence labels. A single screenshot cannot show the entire table. Small illustration metadata warrants physical-device review.

**Security and privacy.** Checked the source-of-truth matrix and the changed presentation paths for client-side business decisions, raw rendering, URL handling, new storage, export and exit animations. No competing authority or outgoing private-content animation was added. Existing session matching, keyed profile remounts, print revalidation, repository and tenant checks remain in effect. Role and owner tests check denial, revocation and reload outcomes. This is sample-based testing, without a guarantee about every possible paint or concurrent update. No financial action became operational.

**Evidence.** Inspected the browser contact sheets for all original 36 pairs and 115 additional views. The baseline script uses matched routes, fixtures, interaction setup and viewport, including explicit light theme and 390 × 844 mobile. Dates, focus and browser rendering can vary. The production operator pair shows access denial only. Added three matched development pairs at 1440 × 1000 using the Moderator fixture for overview, user detail and review confirmation. Inspected first, middle and near-final frames across all original 24 recordings. The moderation clip ended on inspection. Replaced it with a 3.2-second recording through confirmation and inspected four frames. All final media decoded or loaded with positive duration. The gallery contains 39 pairs, 154 final views and 24 recordings. The 193 PNGs have unique hashes. These are viewport captures, including scrollable regions. Recordings were sampled, without exhaustive frame-by-frame certification.

**Passport.** Repeated the supported Chrome print flow. The rendered Lin sample was readable with separated sections, visible simulation and privacy labels, two attempts, one acceptance, unrated reputation and no professional endorsement. One A4 page measured 595.92 by 842.88 points. All 145 extracted words were inside the page. No overlap was visible. Private practice notes and code sentinels were absent. The profile suite also tested revocation before printing.

**Integration.** The fresh browser journey exercised the Studio, Ada and Lin transitions and inspected service records. Browser checkpoints exercised downstream role projections, financial oversight, recovery and recipient synchronization. The integration Node suite independently asserted the A–J outcomes in the table above, including negative cases. SET-901 reserved USD 100 once. Authorized moved from USD 400 to 500 and outstanding from USD 1,200 to 1,300. Completed stayed USD 1,500. No payment execution, completed earnings increase or professional promotion followed. Audit attribution and notification ownership remain separate from contribution acceptance.

**Motion, privacy and reflow probes.** On the production build, toggled account reduction, switched themes and reloaded notifications in each OS mode. OS reduce yielded no animation in both cases. With OS motion allowed, the app preference reduced 240 ms to 0.001 ms. A second tab unpublished the Passport and restricted a session. The visible record and notification rows detached. The suite independently checked cross-tab expiry on the Funder chart. Role and organization changes are covered by their feature regressions, without an exhaustive Cartesian test across all motion and account permutations. At 1280 × 960 and 200 percent CSS zoom, homepage, marketplace, open learning path and bounty detail had zero document overflow. This complements the eight widths and does not reproduce every browser zoom mode.

### Independent performance repeat

The final audit built 57a5742 from a Git archive under ignored coverage, without changing the active branch. Offline pnpm lacked an archive so the isolated copy reused the installed dependency tree with local junctions. No install hooks or global changes. In that isolated copy only, Tailwind scanning was limited to src after unrestricted scans stalled. F14 source and fixtures were unchanged. Treat CSS sizes as estimates because scan roots differed. The F15 production build used the repository configuration. Compiled CSS across 13 files grew from 96,383 to 107,724 bytes. Maximum sampled median encoded JS increase was about 1 KiB. No new client rendering of domain data or additional animation package.

The same Chrome version, viewport, GPU setting and fixtures described above ran on ports 3124 and 3125. Each route had a warm-up and five samples per build. The initial sequential pass showed slower later F15 routes. The follow-up interleaved origins in one browser with one warm-up and eight measured navigations per build per route, reversing the order each round. The table gives F14 → F15 medians in milliseconds. Headings are readiness proxies. Timing includes automation overhead. See ignored fa-performance.json and fa-paired.json.

The layout observer identified a 0.2925 shift from FOOTER.wrap on F14. A single opportunity loading paragraph left the footer near the top until hydration. Reserving a viewport of space with the two-column skeleton kept it below the fold while data resolved immediately. The small remaining header movement was about 0.001 on both builds. No significant shifts were attributed to the fonts, SVGs or action panel in those traces. Reduced and normal motion reproduced 0.293 → 0.001. The marketplace measured 0.064 → 0.066. Normal-motion homepage load and heading were 54.9 → 54.4 and 103.3 → 95.0 ms. Normal-motion bounty load and heading were 34.4 → 31.4 and 110.3 → 99.5 ms. No long task was observed in the measured repeat windows. No running network animations remained after 3.4 seconds on the five normal-motion F15 homepage visits. This does not predict field performance or exclude occasional outliers.

| Route | Sequential load | Sequential H1 | Alternating load | Alternating H1 |
| --- | --- | --- | --- | --- |
| hunter | 28.1 → 42.0 | 77.8 → 93.3 | 50.1 → 48.1 | 115.7 → 108.0 |
| funder | 28.4 → 72.3 | 86.9 → 176.1 | 39.6 → 38.9 | 91.9 → 91.8 |
| learn | 34.6 → 63.6 | 75.9 → 160.8 | 36.1 → 36.1 | 78.2 → 76.6 |
| talent | 27.1 → 54.5 | 78.3 → 145.1 | 34.2 → 36.8 | 86.8 → 91.9 |
| notifications | 28.1 → 35.9 | 75.5 → 85.9 | 26.9 → 27.4 | 73.8 → 80.9 |
| detail | 49.4 → 44.2 | 114.2 → 100.1 | 35.1 → 35.4 | 87.2 → 94.1 |
| grid | 36.8 → 34.4 | 106.2 → 107.0 | 42.2 → 47.3 | 115.6 → 119.7 |
| hero | 57.1 → 47.8 | 102.9 → 87.2 | 75.6 → 78.9 | 117.5 → 120.3 |

No alternating median load or visible-heading increase reached 15 percent. The largest alternating load increase was marketplace at about 12 percent. Both sequences are reported because machine load and ordering can obscure real differences.

## Final audit · VR01–VR42

The table records engineering coverage. “Refined” indicates a targeted presentation change in an existing workflow. “Retained” denotes a verified existing capability. Neither designation implies visual approval. Sources are relative to frontend/src/features unless prefixed with src or tests. Evidence names refer to gallery labels. All rows depend on the shared styles and the regression results below.

| VR | Implementation and source | Representative route | Evidence and verification | Status and limit |
| --- | --- | --- | --- | --- |
| 01 | Visual inventory and paired captures, tests/visual-browser.mjs | / | Hero and dashboard pairs inspected | Reviewed, sampled states |
| 02 | Shared surface and control treatments, src/styles/controls.css | /marketplace | Grid, list and light | Refined, feature-specific sizing remains |
| 03 | Page title scale and metadata, src/styles/globals.css | /workspace/hunter | Hunter titles and numbers | Refined, dense rail retained |
| 04 | Theme highlights and panel rules, src/styles/globals.css | /marketplace | Light and dark grid | Refined, no forced-colour claim |
| 05 | Finite motion and observer cleanup, landing/motion.tsx and src/styles/controls.css | / | Network and offscreen assertions | Refined, native timeline support varies |
| 06 | Shorter hero and sample links, src/app/page.tsx | / | Hero comparison, landing checks | Refined, later content largely retained |
| 07 | Original SVG branches and checkpoints, landing/network.tsx | / | Network clip and mobile hero | Implemented, illustrative data |
| 08 | Native section reveal, landing/landing.css | /#workflow | Scroll clip, ordinary hash navigation | Refined, static fallback |
| 09 | Ten selectable stages, landing/checkpoints.tsx and content.ts | /#workflow | Lifecycle clip, storage and keyboard checks | Implemented, simulation only |
| 10 | Typed current section, src/components/layout/shell.tsx | /business | Business and mobile navigation | Refined, existing menu retained |
| 11 | Category rules and list density, marketplace/market.css | /marketplace | Filter, saved, search, sort, pagination, view and URL checks | Refined, local history |
| 12 | Two-column placeholder and reward emphasis, workflows/detail.tsx | /bounties/funded-1 | Detail, participation, queue | Refined, eligibility unchanged |
| 13 | Full-contrast step transition, workflows/flow.css | /bounties/create | Wizard, specification, consent and draft recovery | Refined, funding simulated |
| 14 | Dot grid and account selection, identity/identity.css | /auth/sign-in | Registration, recovery, GitHub and restricted views, verification checks | Refined, existing circuit retained |
| 15 | Goal and role state, identity/identity.css | /onboarding | Welcome, roles, skills, profile, preferences and completion | Refined, adaptive order retained |
| 16 | Rail selection and mobile actions, src/styles/controls.css | /workspace | Shell, switcher, dropdown and command checks | Refined, existing navigation architecture |
| 17 | Active work, earnings and record rhythm, hunter/hunter.css | /workspace/hunter | Claims, calendar, revisions and settlements | Refined, archive scopes retained |
| 18 | Allocation and ledger hierarchy, funder/funder.css | /workspace/funder | Chart, allocations, transactions and refunds | Refined, confirmed spending only |
| 19 | Review tickets and record rules, maintainer/maintainer.css | /workspace/maintainer | Changes, acceptance and pipeline | Refined, decision detail remains dense |
| 20 | Operational table hierarchy, admin/console.css | /admin | Operator comparisons and production restriction | Refined, development fixtures only |
| 21 | Cumulative step geometry, hunter/plot.ts | /workspace/hunter/earnings | Hunter chart and event geometry tests | Refined, heatmaps retained |
| 22 | Cursor guide and clamped selection, hunter/visuals.tsx | /workspace/funder | Guide, data table, Home and End | Refined, no synthetic data |
| 23 | Named orbit selection, profile/evidence.tsx | /workspace/hunter/reputation | Dimension, history and unrated views | Refined, F10-preview.1 |
| 24 | Print and evidence hierarchy, profile/profile.css | /developers/lin-demo/passport | Passport, A4 export and privacy checks | Refined, unsigned snapshot |
| 25 | Skill group distinction, profile/profile.css | /developers/lin-demo | Skills and backed evidence | Refined, no proficiency rating |
| 26 | Learning surfaces, learning/learning.css | /learn | Catalogue, reader, assessment and Learner dashboard | Refined, eight paths retained |
| 27 | Current module semantics, learning/shared.tsx | /learn/paths/open | Roadmap clip, disclosure and progress checks | Refined, completion still explicit |
| 28 | Practice terminal trace, learning/shared.tsx and explore.tsx | /practice | Challenge, submission and feedback | Refined, no execution of user code |
| 29 | Tenant panel and activity rhythm, company/company.css | /workspace/company | Organization and analytics | Refined, authorization unchanged |
| 30 | Candidate focus and boundaries, company/company.css | /workspace/company/talent | Filters, shortlist and collections | Refined, opt-in only |
| 31 | Sticky evidence headers, company/company.css | /workspace/company/talent | Compare and compare-mobile | Refined, table scroll required |
| 32 | Shared record styling, company/company.css | /workspace/hunter/interests | Pipeline, accepted and response | Retained workflow, no real communication |
| 33 | Unread markers and grouping, notifications/hub.css | /workspace/notifications | Read, archive, dropdown and unavailable | Refined, same recipient checks |
| 34 | Preference focus, theme selection and toggle targets, notifications/hub.css | /workspace/settings | Privacy, communication, security and deletion | Refined, destructive actions disabled |
| 35 | Four original SVG variants and finite entry, src/components/ui/empty-trace.tsx | /workspace/notifications | Empty inbox and earnings | Refined, minor states still text only |
| 36 | Finite skeleton lines, src/components/ui/core.tsx and workflows/detail.tsx | /marketplace?demo=loading | Skeleton, production preview denial and shift probe | Refined, explicit preview development only |
| 37 | Press, hover, disclosure and focus, src/styles/controls.css | /marketplace | Card, bookmark and dialog focus return | Refined, existing primitives retained |
| 38 | Touch spacing and safe areas, src/styles/controls.css | /workspace/settings | Mobile sheets, comparisons and width tests | Refined, emulation only |
| 39 | Light and dark palette, src/styles/globals.css | /bounties/funded-1 | Light gallery, theme switch and reload | Verified in Chrome |
| 40 | Offscreen pausing, landing/motion.tsx | / | Normal motion trace and pause checks | Verified locally, GPU disabled |
| 41 | Reduction guards, src/styles/globals.css and notifications/hub.css | /workspace/settings/accessibility | Four OS and app combinations, keyboard and axe | Verified samples, manual assistive review pending |
| 42 | Browser coverage, tests/visual-browser.mjs | / and /workspace/funder | Gallery, regression and production logs | Chrome coverage, no cross-engine sign-off |

## Working tree inventory

The report itself is new. The 43 modified and 14 new files include the following files plus this report. M marks modifications and ?? marks new files. The inventory uses pre-staging Git status codes.

```text
 M CHANGELOG.md
 M DEVELOPMENT_STATUS.md
 M README.md
 M docs/ARCHITECTURE_DECISIONS.md
 M docs/DESIGN_GUIDELINES.md
 M docs/DESIGN_SYSTEM.md
 M docs/DEVELOPMENT_ROADMAP.md
 M docs/FRONTEND_ARCHITECTURE.md
 M frontend/package.json
 M frontend/src/app/learn/[[...path]]/page.tsx
 M frontend/src/app/page.tsx
 M frontend/src/app/practice/page.tsx
 M frontend/src/components/layout/shell.tsx
 M frontend/src/components/ui/core.tsx
 M frontend/src/features/admin/console.css
 M frontend/src/features/company/company.css
 M frontend/src/features/company/introduction.tsx
 M frontend/src/features/funder/common.tsx
 M frontend/src/features/funder/funder.css
 M frontend/src/features/hunter/common.tsx
 M frontend/src/features/hunter/hunter.css
 M frontend/src/features/hunter/visuals.tsx
 M frontend/src/features/identity/identity.css
 M frontend/src/features/landing/art.tsx
 M frontend/src/features/landing/content.ts
 M frontend/src/features/landing/landing.css
 M frontend/src/features/landing/motion.tsx
 M frontend/src/features/landing/story.tsx
 M frontend/src/features/learning/explore.tsx
 M frontend/src/features/learning/learning.css
 M frontend/src/features/learning/shared.tsx
 M frontend/src/features/maintainer/maintainer.css
 M frontend/src/features/maintainer/shared.tsx
 M frontend/src/features/marketplace/market.css
 M frontend/src/features/marketplace/market.tsx
 M frontend/src/features/notifications/hub.css
 M frontend/src/features/notifications/shared.tsx
 M frontend/src/features/profile/evidence.tsx
 M frontend/src/features/profile/profile.css
 M frontend/src/features/workflows/detail.tsx
 M frontend/src/features/workflows/flow.css
 M frontend/src/styles/controls.css
 M frontend/src/styles/globals.css
?? docs/ANIMATION_PERFORMANCE_GUIDELINES.md
?? docs/DATA_VISUALIZATION_GUIDELINES.md
?? docs/MOTION_DESIGN_ARCHITECTURE.md
?? docs/PREMIUM_VISUAL_DESIGN_SYSTEM.md
?? docs/RESPONSIVE_EXPERIENCE_ARCHITECTURE.md
?? docs/VISUAL_ACCESSIBILITY_GUIDELINES.md
?? docs/VISUAL_COMPONENT_GUIDELINES.md
?? frontend/src/components/ui/empty-trace.tsx
?? frontend/src/features/hunter/plot.ts
?? frontend/src/features/landing/checkpoints.tsx
?? frontend/src/features/landing/network.tsx
?? frontend/tests/visual-browser.mjs
?? frontend/tests/visual.mjs
```
