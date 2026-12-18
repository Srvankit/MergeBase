# F16 engineering quality

## Architecture and complexity

A TypeScript preProcessFile scan of 186 TS/TSX files resolved 664 local references. Three back edges connect workflows to maintainer, maintainer via hunter and funder. The return references at services/contracts/workflows.ts use import types for Governance, DecisionInput, Proposal and Portfolio. No runtime cycle identified in that scan. It cannot prove arbitrary computed import resolution. The twelve service contract files have corresponding providers. Client features sometimes import mock adapters directly, for example marketplace/library.ts. Keep provider replacement explicit.

Strict and noUncheckedIndexedAccess remain enabled. No explicit ': any', 'as any' or TypeScript suppression matches in the source search. Parsing is a weaker boundary. For example mock-admin and mock-company assign JSON to typed records before checks. Workflow replay checks size, version, arrays and event limits, then preserves damaged histories. Marketplace library parsing filters and bounds identifiers and can discard malformed preferences. There is no general migration or transactional guarantee.

The shared workflow adapter combines history, permissions, command checks and projections. Splitting it before fixing backend contracts risks duplicate authority. No second authoritative payment or reputation engine found. Preserve typed selectors and tests when separating it. Identity and workflow route groups include retry boundaries, with per-workspace loading states. Unexpected exceptions outside those groups still depend on framework handling.

## Invariants and negative paths

Use [business rules](BUSINESS_RULES.md) and features/workflows/policy.ts for policy version 2. Workflow, money and role tests cover trimmed 10–150 titles, structured specification versions, $25–5,000 rewards, integer half-up 10% fees, active issue uniqueness, separate consent and confirmed funding, capacity and 24-hour FIFO. No inferred winner, automatic payment or paid practice. Reputation and skill evidence retain independent dimensions and unrated states. Notification ownership, stale links, read counts and archive operations are projections.

|Replay in tests/integration.mjs|Evidence from the passing run|
|---|---|
|A|Shared claim with two attempts, single profile and Passport evidence, independent review without settlement|
|B|SET-901 authorization reserves once, without execution|
|C|Scoped USD reconciliation excludes unsupported attribution across 16 historical examples|
|D|Reload and retry coverage for confirmed, unknown, pending and failed outcomes. No blind retry for unknown|
|E|Queue leave, acceptance and expiry, with separate late-offer test|
|F|Learning and private practice preserve paid capacity|
|G|Shortlist, interest and response use current candidate visibility|
|H|Revocation, tenant switch and session expiry invalidate access|
|I|Independent operator session, MFA and production restrictions|
|J|Malformed, null, future-version and unknown event histories protected. Guest receipt, mismatched actor and stale draft checks|

## Test quality

Fixture-driven replay covers otherwise unavailable states. Browser journeys complement seeded records. Direct navigation checks alone cannot prove data protection. Production branches sometimes log zero scans because they test denial rather than authorized screens. Keep development axe checks separate. The production smoke previously checked branding, assets and design routes but missed response policy. New assertions cover home and marketplace without changing test count. No tests removed. Timing waits and shared machine pressure limit reproducibility. No branch coverage, exhaustive dead-code proof, concurrent database or external provider tests.
