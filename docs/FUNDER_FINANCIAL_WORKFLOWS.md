# Funder financial workflows · F07

## Approved boundaries

- A community request expresses interest. Preparation enters the same F04 wizard. Saving, reviewing or having permission does not confirm funding. Existing issue eligibility, specification, duplicate, consent, price and final review checks still apply.
- Keep maintainer permission separate from provider status. Required, pending, denied or revoked permission cannot start activation. Pending, unknown or failed funding cannot activate a bounty. Reconcile uncertainty before retry. Only confirmed eligible records enter active funding.
- Funder monitoring shows public contribution state, queues and revisions. Existing competition, capacity, review and queue rights remain intact. A funder cannot accept work, select winners, override verification or trigger payment.
- Acceptance, settlement eligibility, authorization and completed payout remain distinct. A receipt, transaction or printable report is illustrative. No money, custody, GitHub verification, tax invoice or statement is created.
- Cancellation and dispute previews never change lifecycle, participant rights, review deadlines, rewards or refund obligations. They grant no adjudication powers.

## Provisional simulation

The mock provider checks ownership and current capability before reading or writing. Only active confirmed work without acceptance, a settlement or refund qualifies for cancellation preview. Dispute categories cover specification, participation, funding and settlement. Settlement previews require an associated settlement. Review requires a nonblank reason up to 500 characters. Confirmation saves at most one marker per project and category without transmitting the reason or opening a case.

Refund examples reference confirmed receipts in the same currency. The validator rejects duplicates, nonpositive values, settlement conflicts and amounts exceeding remaining reward allocation. Declined records do not consume the cap. The display supports one refund snapshot per project. The reward-only cap is conservative and establishes no fee policy.

## Open decisions

Confirm fee refundability, partial allocations, cancellation after work starts, dispute enforcement and outcomes, review timeout consequences and tie handling before implementation. Production needs authenticated resource checks, transactional idempotency, audited state transitions, provider reconciliation and independent review. No local preview submits an instruction to an external service.

## Timing and conservation

Provisional dispute targets are 24 hours for acknowledgement, 72 hours for evidence, seven business days for resolution and seven days for appeal. See [business rules](BUSINESS_RULES.md). The preview runs no clocks. A saved cancellation or dispute marker leaves claim capacity, revisions, review rights, payments and refunds untouched.

Only one full allocation can support a simulated settlement. Completed payout requires a linked verified, merged and accepted attempt, a settled payment, completed payout status and no dispute. Refund projections cannot overlap settlement allocations. Pending records remain separate. Partial reservations and fee returns require a future decision.

## F08 Maintainer dashboard

Submitted consent appears in Funder drafts and consent tracking. The permitted contribution projection reflects the latest maintainer decision and retained attempts. Acceptance adds no expenditure or settlement and grants no payment authority. Historical attribution remains deferred to F14.

F08 technical acceptance changes the contribution projection only. Two accepted Open Race candidates do not create competing financial allocations. The Studio walkthrough retains USD 110 gross and USD 0 completed settlement across two attempts. Existing F07 fee, currency, deduplication and refund safeguards remain in force.

## F09 administration

The separate SET-901 status appears on Studio’s Funder overview after simulated authorization. No new receipt or completed expense enters F07 totals. See [financial governance](FINANCIAL_GOVERNANCE_ARCHITECTURE.md).
