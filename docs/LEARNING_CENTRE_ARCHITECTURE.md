# Learning Centre · F11

## B06 backend decisions · 2026-12-21

The product owner accepted option 1 on all four decisions. The [implementation record](B06_IMPLEMENTATION_REPORT.md) tracks verification separately. The original F11 simulation is described below.

1. **Content authority and revisions.** Only trusted internal provisioning can author a draft. Publish a complete edition in one transaction. Material changes require a fresh edition and new UUIDs. Retire a whole path together. Preserve prior progress, responses, results and badges without carrying them forward. Audit provisioning under SYSTEM. No public authoring or production seed.
2. **Progress and evaluation.** Require enrollment before lesson or assessment participation. Lesson starts are optional. Completion is a self-report. A module requires two reports and an assessment pass. A path requires all three modules. Each of five exact answer sets earns 20 points. Four correct sets pass. New attempts are unlimited and cannot revoke a pass. Only a matching practice diagnostic counts. The six private milestones cover the first lesson, assessment pass, module, path, first diagnostic match and three distinct matched challenges per edition. No professional or economic effect.
3. **Repository-backed practice.** A fictional challenge needs no repository. A linked one references B05 UUIDs, requires a matching open issue if supplied and depends on current public eligibility. Losing access hides the challenge and participant projection, including during replay. Keep evidence private. No remote write, code execution or URL retrieval.
4. **Attempt history.** The five F17 operations expose public content and current owner projections. The database retains each submitted attempt. Before B16, review a contract extension for paginated owner history, attempt references and the client adapter. No history endpoint is authorized here.

### Evidence boundaries

A lesson report is the learner's own assertion. Server grading records performance on a particular edition. Diagnostic practice checks a selected choice and does not verify code or professional experience. Private milestones have no public credential, payout or hiring effect. The [acceptance audit](B06_FINAL_AUDIT.md) maps each milestone to its evidence.

### Integration notes

F11 local identifiers and event references are simulation values. Resolve the catalogue slug and edition to a UUID. A module or its assessment selects the single open quiz for that learner and edition. An old attempt cannot be addressed independently. Use the latest progress ETag on changes. Do not import browser achievements, grades or provider claims. Map empty optional URLs to omitted properties. F17 caps samples at 2,000 characters even though the simulator accepts 3,000. Retain the shorter UI limits on notes and URLs. Treat text as text and never inject HTML. Supply diagnostic labels and instructions in the public body. F17 has no structured difficulty, resource or evaluation key field on Content. Preserve the private key boundary during integration.

## Route map

| Public URL | Purpose |
| --- | --- |
| /learn | Learning Centre, starting paths and interactive roadmap |
| /learn/catalogue and /learn/paths | Search paths by text, topic and difficulty and sort by title or featured order |
| /learn/paths/open | Example path with suggested module sequence |
| /learn/modules/open-1 | Lesson objectives, assessment and optional practice |
| /learn/lessons/open-1-1 | Public reading, example and exercise |
| /learn/skills | Topic explorer |
| /practice | Arena with search, skill and difficulty selection |
| /practice/practice-2 | Existing F04 detail with F11 guidance |

Public pages use Shell. The App Router catch-all resolves stable content identifiers. Unknown content has an in-page unavailable state. No HTTP 404 is implied. The Arena index lives outside the transaction layout. F04 still owns the dynamic detail. [Learner workspace](LEARNER_WORKSPACE.md) documents authenticated routes.

## Boundaries

The typed learning contract models content, actions, events, drafts, results, views and public summaries. The learning engine assembles the static catalogue from two lesson collections and applied cases. It derives progress and projections without browser APIs. The local service handles authorized reads, writes and replay. Components consume the catalogue and one scoped view. Practice uses the marketplace inventory. Opportunity links come from the same workflow catalogue used by marketplace discovery. No paid workflow command is part of LearningService.

The provider reconstructs learning on demand. Views have no background polling or timer. A draft change currently revalidates the account log and reads the local workflow projection. The small local dataset does not establish throughput at scale. Production will need server-side authorization, indexed content and evidence, transactional commands, durable immutable editions, pagination and separate evaluation infrastructure.

## Presentation

The illustrated layer stack is decorative. A keyboard-operated sequence of native disclosures exposes the roadmap. Text accompanies native progress meters, calendar buttons, selected topics and result rings. Responsive grids collapse from a wide asymmetric dashboard to a single column. CSS uses finite translations, opacity and SVG stroke reveals, including question changes, module stages, activity selection and previews. Motion preferences suppress nonessential transitions. Loading routes use the existing motion-safe utilities. No chart or animation package was added.

Chrome automation covers theme switching, eight widths, keyboard recovery, reduced motion and tagged axe checks. Screen-reader interpretation, other rendering engines and real mobile input remain unverified. Automated results cannot certify WCAG compliance.
## Measurement conditions

One production smoke sample on Windows used headless Chrome 159.0.8154.60, reduced motion, GPU disabled, dark theme, 1440 × 1000 CSS pixels and the loopback server. A seeded Learner visited each route twice in one normally cached context. The second load supplied Navigation Timing duration and the observation time after load and a visible learning heading, including browser automation overhead.

| Route | Navigation ms | Heading observed by ms |
| --- | ---: | ---: |
| /learn | 37.8 | 89.8 |
| /workspace/learner | 45.9 | 100.0 |
| /practice | 50.0 | 97.0 |
| /workspace/learner/assessments/open-1 | 39.6 | 99.2 |

The last route measured the assessment introduction. These isolated samples exclude real network and backend costs and cannot establish full interaction readiness or Core Web Vitals.

## Route and presentation audit

The canonical path library is /learn/catalogue. /learn/paths serves the same library. /learn/practice is a compatibility view of the Arena index at /practice. Only /practice/[id] serves the public challenge detail. Private /workspace/learner/practice/[id] owns responses.

The browser run verified visible focus during keyboard roadmap expansion, visible link dimensions of at least 24 × 24 CSS pixels and inclusion of the account menu's visible text in its accessible name. It checked command dialog focus return, reduced motion, light and dark presentation, saved answer recovery after reload, account switching and the restricted route. These checks are limited to Chrome and sampled screens.

The final audit repeated the same production methodology. Document duration and visible heading observation were 37.9 / 82.2 ms for Learning Centre, 44.2 / 101.4 ms for the dashboard, 45.5 / 82.1 ms for the Arena and 26.9 / 74.3 ms for assessment introduction. These are individual warm samples. The development regression ran 19 axe scans, followed by a separate production light-theme check. The gallery includes 45 decoded screenshots and 16 recordings with valid metadata and positive durations.
