# Proposal, claim and competition rules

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
