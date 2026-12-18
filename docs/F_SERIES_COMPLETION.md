# MergeBase F-series closure

The product owner accepted the initial backend engineering direction and authorized local F17 closure with documented limitations. This completes the frontend roadmap. No production backend, identity provider, payment integration or launch is authorized.

## Commit and feature inventory

|Milestone|Commit|Delivered scope|
|---|---|---|
|F00|4032b89|Engineering foundation and typed money|
|F01|2554113|Design system and application shell|
|F02|4e30bea|Animated public landing|
|F03|bd40614|Discovery and personal library|
|F04|19efbcf|Proposals, bounty details and participation|
|F05|19415ab|Simulated identity and onboarding|
|F06|2a590db|Hunter claims and submissions|
|F07|27b8837|Funder projects and financial previews|
|F08|4a72f67|Maintainer governance and review|
|F09|34696d5|Independent administrative console|
|F10|c88caab|Reputation, profiles and Passport|
|F11|1dc8151|Learning and unpaid practice|
|F12|e6723e5|Organization and talent workspace|
|F13|2b40644|Notifications and settings|
|F14|57a5742|Cross-role reconciliation and ten scenarios|
|F15|157e98d|Premium visual transformation|
|F16|30b021a|Cumulative security and engineering audit|
|F17|Commit introducing this report|Backend preparation and design verification|

Resolve the F17 hash with `git log -1 --diff-filter=A --format=%H -- docs/F_SERIES_COMPLETION.md`. Parent 4175b52 matched the F16 tree. Recovery branch backup/f15-recovery remained at 79d9b49. All seventeen predecessors passed ancestry checks. No application or frontend test changes.

## Closure evidence

- Fresh checks passed Prettier, ESLint, strict TypeScript, production build with 22/22 static pages, 603/603 Node cases including production HTTP security headers and the ten existing simulated A–J scenarios. No backend scenarios have been executed.
- Earlier F17 browser run passed 15/16 development suites initially, then the remaining suite twice in isolation. All 10 production suites passed. The closure pass targeted the affected area. Two isolated notification runs and two runs alongside integration passed, including 20 scans per notification run. Both concurrent integration runs passed.
- The initial mobile Escape failure remains intermittent and unresolved. The bell uses a portaled Radix Popover, separate from dialogs. The fixture clears and seeds local storage in a fresh browser context. The reduced-motion harness waits for hidden content and immediately compares the active element to the trigger. FocusScope schedules unmount autofocus on a timer. Under scheduling pressure, hidden content can precede restored focus. In a separate 390-pixel Chrome probe, a DOM observer and focus listener measured 1.2–27.8 ms between removal and trigger focus across 24 cycles. All 24 immediate checks also passed. The timing gap is plausible but does not establish causation. No assertion or application change. [QA gate](TECHNICAL_DEBT_REGISTER.md).
- [All 40 architecture modules](F17_BACKEND_PREPARATION_REPORT.md) accounted for. The [validation recipe](BACKEND_TESTING_STRATEGY.md) passed with fresh temporary tool installation from cached packages. OpenAPI 3.1 lint passed. The 73 operations across 62 paths reference 94 schemas and 32 policy definitions. All 85 service members are classified. The 14-module graph is acyclic. The 18 lifecycles contain 72 transitions and the event vocabulary contains 28 types.
- PGlite confirmed the [SQL draft](DATABASE_ARCHITECTURE.md) with 53 tables, 53 primary keys, 81 foreign keys, 61 unique constraints, 79 checks, 371 not-null constraints, four partial unique indexes and 11 rejected writes. Real concurrency, privilege, migration and restoration tests remain open.
- All 24 Mermaid sources parsed. Rendered and inspected 02, 04, 06, 12, 15, 22 and 23. The ER diagram requires zoom for details. Corrected unique relationship cardinalities, one-use OAuth state sequencing, staff checks and event handoffs. Other diagrams received source and syntax review only.

## Handoff

The [roadmap](BACKEND_DEVELOPMENT_ROADMAP.md) orders B00–03 foundation and trust, B04–07 tenancy, repositories, learning and proposals, B08–12 funding through resolution, B13–15 evidence, recruitment and inbox, B16 adapter cutover and B17 release qualification. Integration tests apply to every gate.

The [decision register](../architecture/decisions/F17.md) preserves partial approvals. B00 requires separate authorization, an approved clean baseline and a real disposable PostgreSQL path. Java 21 and JAVA_HOME were verified. Select and pin stable Spring Boot 4.x and its managed Jupiter generation during B00. [Entry and launch gates](B00_READINESS_CHECKLIST.md) carry forward F16 accessibility, browser, performance, installation and security limitations. Accounting examples remain illustrative. Financial, regulatory, hosting and live data approvals remain independent.
