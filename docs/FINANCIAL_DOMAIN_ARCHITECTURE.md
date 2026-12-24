# Financial, ledger and compliance design

BP26–30. Simulation only. No real provider is selected. No launch, custody, licensing or accounting classification is implied.

## B08 local authorization

D8 distinguishes a disputed possible obligation from booked gross. Reconcile both registers by issue and funding ID. A verified contradiction after Failed creates immutable discrepancy evidence in V0018. It freezes new commitments and allocations across the issue. Preserve earlier postings and accept legitimate outstanding results into unallocated holds. No release, reversal or write-off is authorized.

[D1–D7](FUNDING_ACTIVATION_ARCHITECTURE.md) approve only the first three illustrative journal examples for simulated funding and activation. Deferred fee recognition remains unapproved. The F17 Funding request supplies edition and confirmation only. Monetary cents derive from frozen B07 terms. The simulator consumes signed status snapshots. Commercial retrieval and statement reconciliation remain future work.

## Intent and provider port

Sponsor submits proposal reference, pinned edition, confirmation, version and command key. Compute USD cents from validated exact decimal strings, reject excess precision or overflow. Beta range 2,500–500,000 cents inclusive. Calculate fee with integer division (reward + 5) / 10, equivalent to 1,000 basis points half up. Add to principal, never subtract from reward. A 2,505-cent reward incurs 251 cents. Duration, proof of consent and active-issue restriction share the [activation guards](COMPETITION_CONCURRENCY_ARCHITECTURE.md).

|Port operation|Input and authoritative result|Ambiguity handling|
|---|---|---|
|createFunding|Stable key, terms digest, payer reference, gross amount and currency to opaque provider reference|Persist local pending intent first. Do not create another on timeout.|
|confirmFunding and retrieve|Reference to signed or authenticated canonical status, amount, owner and provider timestamp|Match issuer and gross, quarantine mismatches. Confirmed alone eligible for posting.|
|verifyDelivery|Original bytes, headers and rotated verifier to validated event identity|Use [durable receipt protocol](GITHUB_INTEGRATION_ARCHITECTURE.md), reconcile out-of-order facts.|
|requestRefund|Approved remaining amount, original reference and stable correction key to refund status|Reconcile partial and pending amounts, no duplicate credit.|
|requestPayout|Single authorized settlement, verified payee, net amount and permanent execution key|Query before retry. No second execution on an ambiguous response.|
|reconcile|Statement cursor and canonical objects to matched, missing and unmatched references|Freeze differences and preserve evidence until independent review.|

Provider calls occur after a durable intent and outbox commit. Use a sandbox adapter first. Persist provider identity with each reference before supporting multiple providers. Reject cross-provider collisions. Unknown and pending block new commands. Definitive failed funding permits a fresh eligible attempt with a new key. Never treat a transport error as definitive failure.

## Illustrative double-entry design

One USD journal per economic operation with a unique operation key, reconciliation reference and at least two lines. Positive signed cents represent debits, negative credits. Ledger codes scope currency and liability bucket. Add deferred database checks for zero sum per journal, nonempty lines, same currency, complete reversal and sufficient remaining balance under locked accounts. Permit inserts through posting procedure only. Deny UPDATE and DELETE via privileges and triggers. Independently reconcile journal sequence, reference and provider statements. Examples are design illustrations subject to accounting approval.

|Event|Debit cents|Credit cents|
|---|---|---|
|Confirmed gross funding|Provider clearing 11000|Unallocated 11000|
|Fee separation|Unallocated 1000|Deferred fee 1000|
|Bounty allocation|Unallocated 10000|Bounty obligation 10000|
|Authorized settlement|Bounty obligation 10000|Payee payable 10000|
|Successful payout|Payee payable 10000|Provider clearing 10000|
|Failed or unknown payout|No clearing movement|Keep payable reserved until reconciled|
|Alternative full principal refund before authorization|Bounty obligation 10000|Provider clearing 10000 upon completion|
|Correction of mistaken allocation|Bounty obligation 10000|Unallocated 10000, new journal referencing original|

Refund and reversal examples are alternate branches. No fee recognition or fee refund rule is approved. Never add all example rows into a single history. Receipt confirmation, posting and allocation status change together. Chargebacks and disputes create holds and separately attributable adjustments, never destructive edits.

Closure check in cents. The successful path has 42,000 debits and 42,000 credits across five journals. Unallocated nets to 11,000 − 1,000 − 10,000 = 0. Bounty obligation and payable each clear to zero after the authorized payment. The remaining 1,000 debit in clearing offsets the deferred fee. A failed or uncertain payout adds zero entries. The alternate refund and reversal each balance 10,000 against 10,000, with different credit destinations. These are illustrative postings only. The SQL draft enforces unique references and nonzero signed lines. B08 and B12 must implement immutable roles, same-currency balance checks, linked reversals, reconciliation and serialized cap and reservation checks.

## Resolution and payout

A verified independent review admits evidence only. Later authorized adjudication must identify a single supported winner under the locked bounty. Block missing tie-break policy, uncertainty, disputes, unresolved reversals, restrictions and self-dealing. No browser winner command. Unique winner per bounty. Financial report returns a candidate ID distinct from an executed payout. A fresh, independent finance operator checks evidence, amount, identity, limits and live holds. One atomic authorization creates unique settlement, reservation journal, audit and outbox notice. SET-901 must reserve once without executing. A separately enabled dispatcher claims the eligible row, persists one execution key and releases the transaction before provider I/O. Only verified confirmation completes settlement. Hold unknown outcomes, reconcile before retry. A definitive failure requires independent approval and provider-specific evidence that retry cannot duplicate execution. Keep disabled until provider guarantees are established.

Refund request, approval, dispatch and completion are independent states. Serialize against existing reservations, completed amounts, chargebacks and concurrent refunds. Reject over-refund in the database. Financial summaries partition confirmed, reserved, outstanding, completed, unknown and unsupported history. Preserve [F14 reconciliation](CROSS_ROLE_FINANCIAL_RECONCILIATION.md) including unknown ownership and no invented joins.

## Launch restrictions

Before any real funding, obtain qualified review of marketplace eligibility, provider terms, jurisdiction and cross-border routes, beneficiary onboarding, KYC/KYB, applicable sanctions screening, tax calculation and reporting, classification and safeguarding of funds, retention, refund terms, dispute deadlines, chargebacks and accounting treatment. Assess each provider for idempotency retention, signed callbacks, status retrieval, statements, reconciliation, regional payout coverage and independent account verification. Unsupported corridors remain disabled. See [decision gates](B00_READINESS_CHECKLIST.md).

## B12 winner resolution and financial integrity

Reserve moves obligation to payable. Confirmed simulated settlement clears payable once. See [approved decisions and boundaries](WINNER_RESOLUTION_ARCHITECTURE.md).
