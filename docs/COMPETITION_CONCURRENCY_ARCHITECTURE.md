# Proposal, claim and competition rules

## B13 entitlement boundary

D6 leaves B10 serialization, FIFO, outstanding offers and B12 protected seats
unchanged. Evidence writes never acquire commitments or increase the single
paid commitment allowance. No promotion, demotion or recalculation job changes
existing occupancy. Exceptional personal release carries no adverse inference.

## B11 submitted claims

[Contribution verification](CONTRIBUTION_VERIFICATION_ARCHITECTURE.md) implements the reserved Active → Submitted transition. V0021 reuses the participant and issue locks. The existing competition_busy and competition_seats predicates already count submitted work without expiry. Claim submission increments the same claim version, never creates a second claim and never frees capacity. The locked write revalidates the sponsor account and Funder role, original consent holder, Maintainer role, installation and current admin grant. Review and expiry remain independent. B12 must resolve extraordinary or terminal release policies separately.

## B10 implementation under approved decisions D1–D9

These decisions govern B10 where earlier planning text differs. See [implementation evidence](B10_IMPLEMENTATION_REPORT.md) and [independent verification](B10_FINAL_AUDIT.md).

### Authority and allocation

- D1 requires a completed active participant with a live session and selected Hunter grant for interactive access. The server resolves the principal. Every paid mode shares one effective claim allowance until B13. No provisional score, practice credit or tier uplift applies.
- D2 excludes the proposal sponsor and the independent approving reviewer by account identity across role changes. A separate operator session grants no participant authority.
- D3 makes Open Race an explicit paid claim against an immutable edition. Zero means no local seat ceiling and no queue. Exclusive has one seat. Limited has two through five, with three as the product default. Active claims and unexpired offers occupy seats. Waiting consumes neither seats nor the global allowance.
- D4 permits joining when direct capacity is full or FIFO priority exists, even at the participant limit. A unique live ticket per Hunter and bounty and a monotone database ticket determine order. Rejoining goes to the tail. A blocked head holds priority. No skipping, reassignment, direct bypass or cancellation on loss of authority.
- D5 promotes only the head into an offer on the same queue row. Acceptance consumes that offer and creates a distinct linked claim in one transaction. Leaving declines an offer. The exclusive upper bound is the earlier of 24 hours after offer and the original deadline.
- D6 uses PostgreSQL time after locking. At equality the expiring commitment ceases to count even before cleanup. Unsubmitted claims expire at deadline. Waiting history becomes non-actionable. Withdrawal and leave preserve evidence. Submitted is reserved for B11. No inactivity penalties or automatic review decisions.
- D9 permits a single live offer globally, mutually exclusive with a paid claim. Unlimited waiting across distinct bounties remains possible. Multiple workers may discover the same Hunter. Only the first valid allocation can succeed. No cross-bounty ordering guarantee beyond this exclusion.

### Transactions and recovery under D7

B01 authenticates and coordinates command keys. The competition functions take a transaction advisory lock derived from the account, then the issue row shared with finance, then the bounty and current authority rows. B10 never waits on a proposal update lock after taking the issue. Recheck session, account, grants, sponsor, review, repository, deadline, issue quarantine, personal commitments, capacity and head before allocating. B08 quarantine committed first blocks new claims, joins, promotions and acceptance. A later quarantine leaves existing records intact. No provider call or financial write occurs in competition.

V0020 adds claim and queue_entry. The runtime uses guarded functions without direct table mutation. The claim pins the specification, bounty and optional accepted offer. Partial unique indexes protect live membership. B01 records commands, audit and outbox atomically. Workers use conditional row transitions and transaction-local audit and outbox writes. Stale candidates do nothing. The next scan rediscovers uncommitted work. Each scan orders by due or entry time and UUID and returns at most 32 jobs, with one candidate per waiting head. This bounds writes per pass, not the cost of scanning a large backlog.

### Marketplace and privacy under D8

Apply B09 visibility before projection. Restrictions take precedence over deadline, then Open Race availability, FIFO priority or full queue-enabled capacity, then one remaining Limited seat and normal availability. Full is reserved for a capped policy without enrollment. Unknown remains available when evidence is missing. Only active participation counts are public. Offers affect availability without exposing their owners. Queue reads return the caller's rank and state only. Personal history projects elapsed active claims and offered reservations as expired even before cleanup. Waiting history retains its deadline and loses its live rank at cutoff. Consult eligibility again before acting. Browse data never grants a commitment or a payout.

## Earlier planning rules and future submission boundary

BP05, BP08 and BP25. The authoritative [business rules](BUSINESS_RULES.md) and frontend/src/features/workflows/policy.ts govern policy v2. Enforce at command, database and integration-test levels. Do not let changed defaults rewrite old agreements.

|Rule|Atomic implementation and failure test|
|---|---|
|Proposal|Trim title then enforce 10–150 characters. Validate Spec arrays and required sections against versioned DTO and current F04 validation. Pin immutable edition, content digest, terms, reward, mode, duration and policy. A changed contract needs new independent approval. Reject stale acknowledgement.|
|Activation|One active paid opportunity per issue. Check scope, open issue, no opt-out, matching confirmed receipt and live independent approval under issue lock. A denied, revoked, pending or unknown condition cannot activate. Reserve obligations and hold for review when access changes.|
|Capacity|Exclusive assignment one, limited default three and range 2–5, open race no per-bounty cap. Lock actor before parent and count live claims plus reserved seats. A queue entry consumes no active account claim. Do not infer claim tiers from draft reputation. Provisional tier limits 1, 2, 3, 5, 8.|
|Queue|Assign monotone ticket under bounty lock, unique live participant. Offer earliest eligible waiting ticket before new direct claims can bypass it. Offer expires at earlier of 24 hours from offer and bounty deadline. Reserve its seat. Recheck participant capacity at explicit acceptance. If eligibility is ambiguous, hold for policy resolution, never silently reorder.|
|Expiry|On leave, eligible withdrawal or expiry reacquire parent, re-evaluate head and release only unconsumed capacity. Simultaneous accept and expiry use DB time and conditional state. Losing actor receives stale or expired Problem. Expiry sweeper recovers missed ticks.|
|Submission|Validate owner, active claim and spec ID under lock. A submitted claim protects timely work. Neither rejection nor overdue review automatically cancels, releases funds or removes history.|

Preserve 3–90 days with default 14, provisional seven-day inactivity and 24-hour warning, 72-hour review target. Inactivity scheduling and consequences await product authorization. Persist explicit deadlines and warn via outbox once per threshold. Do not introduce automatic adjudication. See [lifecycles](../contracts/lifecycles.json) and [SQL protection plan](DATABASE_ARCHITECTURE.md).

## B12 winner resolution and financial integrity

Personal release does not free protected seats before deadline. Waiting entries expire at cutoff. See [approved decisions and boundaries](WINNER_RESOLUTION_ARCHITECTURE.md).
