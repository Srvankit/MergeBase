# Business invariants

## CRITICAL BUSINESS INVARIANTS

Mandatory requirements for future implementation. All provisional numbers require versioned configuration.

1. Discovered issues and funded bounties are distinct domain entities.
2. Unfunded issues cannot be claimed as paid opportunities.
3. Paid bounty activation requires confirmed funding and verified maintainer consent.
4. Only one active paid bounty per issue during the MVP.
5. One authorized final settlement per bounty.
6. A merged pull request creates a settlement candidate, not an automatic payout.
7. Settlement requires eligibility verification, maintainer acceptance and applicable review controls.
8. Financial operations must be transactional, idempotent, authorized and auditable.
9. Financial ledger entries are append-only; corrections require compensating entries.
10. Repository and user identities use immutable GitHub identifiers.
11. Repository opt-out and consent withdrawal must be respected.
12. Bounty, claim, submission, funding, settlement, refund and dispute lifecycles must remain independent.
13. Reputation-based active claim limits are provisionally 1, 2, 3, 5 and 8.
14. Default claim inactivity expiration is provisionally seven days with a warning 24 hours beforehand.
15. Default review window is provisionally 72 hours.
16. Default bounty duration is provisionally 14 days.
17. Limited Competition defaults to three claimants with a provisional maximum of five.
18. The provisional platform fee is 10%, charged to the funder.
19. Numerical business thresholds must remain configurable and versioned.
20. Mock financial operations must be clearly identified.
21. Learning and practice achievements must remain distinct from paid contribution history.
22. Recruitment discoverability must be opt-in.
23. AI-assisted contributions are permitted subject to repository policies and quality requirements.
24. Insufficient reputation history must not be treated as poor reputation.
25. Real-money functionality must remain disabled until payment, legal, security and compliance requirements are independently satisfied.

Do not implement financial or marketplace business logic during F00. Establish the documentation and architectural boundaries only.

## F04 workflow policy

Workflow policy version 2 is centralized in frontend/src/features/workflows/policy.ts. The creation studio and service use the same validation.

- Bounty titles require 10–150 characters. Surrounding whitespace cannot satisfy the minimum.
- Exclusive assignment permits one active participant. Limited competition permits two to five and defaults to three.
- Waiting queues use FIFO. Membership consumes no active claim slot. An offer requires explicit acceptance within 24 hours and cannot extend beyond the bounty deadline. Expired offers cannot be accepted.
- The provisional USD reward range is $25–$5,000. Add a 10% funder fee, rounded half up to the nearest cent using integer arithmetic. Duration is 3–90 days with a 14-day default.
- Consent must still be granted at activation. Acknowledgement must match the current specification version. A failed, pending or unknown response cannot activate a bounty.

## F06 contribution safeguards

- Preserve timely eligible submissions when later review extends beyond the bounty deadline. Neither passing checks nor a merge authorizes payment.
- Revisions preserve the original specification and prior attempts. Only the owning participant may respond to requested changes. Verification, review, merge, acceptance and settlement remain separate.
- Policy v2 includes the provisional 72-hour review window and seven-day inactivity period with a 24-hour warning. The warning threshold is displayed for active work without a submission. No automated reminders, review decisions, inactivity jobs, winner selection or settlements run in this simulation.
- Existing grant, consent and revocation safeguards still apply. The timing defaults do not decide the outcome of an overdue review or a dispute.

## Unresolved decisions

- Winner-selection tie-break, review timeout consequences, post-deadline revisions, reverted pull requests, exceptional author associations, dispute resolution, final settlement eligibility and production inactivity scheduling.

- Production account retention, migration and conflict rules for drafts and collections. Twenty local drafts and one local request per issue are provisional browser simulation limits. Specification list and text caps remain demo constraints.
- Production reputation tier mappings, reliability sample thresholds, claim renewal rules and handling of material amendments after participation.
- Winner ties, exceptional cancellation, dispute review and the treatment of earlier eligible work after consent withdrawal. No automatic winner or settlement rule is assumed.
- Funding reconciliation for pending or unknown results, provider event ordering, idempotency scope and final commercial terms. Real operations require separate legal, security and financial approval.

## F07 Funder dashboard

Funder visibility grants no authority over consent, winner selection, acceptance, settlement or refunds. Confirmed expenditure includes fees and rewards once. Pending and unknown funding confer no activation rights. [Local previews](FUNDER_FINANCIAL_WORKFLOWS.md) preserve participation and financial obligations. The simulated refund cap is provisional.

### Provisional dispute timing defaults

Acknowledge within 24 hours. Allow 72 hours for evidence submission. Target resolution within seven business days. Allow seven days for appeal. These are provisional policy defaults. Clock triggers, business calendars, pauses, enforcement and outcomes require production decisions. Local previews start no timers and cannot reverse funding, erase eligible submissions or grant adjudication authority. The provisional 72-hour contribution review, seven-day inactivity period and 24-hour inactivity warning remain separate.

## F08 Maintainer dashboard

Repository authority requires an explicit simulated assignment, active role and valid session. A contributor cannot review their own work. An owner conflict requires independent resolution. Approval binds the submitted v1 terms. Denial and revocation preserve history. Existing obligations restrict revocation. Rejection never releases a claim or reverses money. Acceptance requires verified timely merged evidence and an independent review of the latest eligible attempt. It neither picks a winner nor grants settlement authority. Existing provisional timers remain unchanged.

F08 acceptance requires valid provider verification and merge evidence for the specific claim, current revision and accepted specification. Required CI jobs must pass. Both submission and merge must precede the bounty deadline. Review can occur later. Several independently eligible contributions may receive technical acceptance without selecting a winner, reserving funds or creating payouts.

## F09 administration

An operator review changes no participant rights, consent, eligibility, trust or earnings. Technical acceptance cannot resolve winners. Only a separately resolved provider example supports simulated authorization. No payout, refund, dispute outcome or retroactive policy change follows. See [financial governance](FINANCIAL_GOVERNANCE_ARCHITECTURE.md).

F09 finalization keeps historical settlements separate from current technical acceptance. Financial arithmetic cannot supply missing winner evidence. The only authorizable example remains SET-901. No binding adjudication or trust progression is permitted.

## F10 developer identity

The F10 model remains an evidence preview. Insufficient history stays unrated. No missing weight is reassigned. Independent acceptance can establish contribution evidence without a winner or settlement. Self-reported technology, authorizations, historical earnings and raw review counts confer no levels or claim privileges. See [policy definitions](REPUTATION_ENGINE_ARCHITECTURE.md).

## F11 learning and practice

Practice remains unpaid and unscored. A diagnostic choice can establish a local preparation check only. Lessons are self-reported. The provisional quiz threshold is 80% with exact selections. Unlimited retakes and the three-practice preview are learning-only proposals. No activity changes professional reputation, payments, queue membership, claim capacity, eligibility or recruiter visibility.

The F11 audit preserved these separations. A passed diagnostic represents only the selected observation. Drafts, visits and saved items establish no completed requirement. The three-practice preview requires distinct challenge IDs. All education thresholds remain provisional.

## F12 · Company and Talent

Explicit recruiter opt-in and valid public publication are both required. Membership and demo verification cannot grant funding rights. Recruitment and learning have no effect on claim capacity, payouts or reputation. The local one-send rule is provisional.

## F13 · Notifications and settings

Inbox state creates no workflow authority. Read, archive, restore and category preferences never change consent, eligibility, reputation, participation or payment records. Authorization does not imply execution. Discovery revocation suppresses affected activity.

## F14 · Integration boundaries

Confirmed receipt ownership or an explicit catalogue assignment can establish personal sponsorship. Organization membership, copied templates, equal amounts and similar names cannot. A participant token must match the account. Technical acceptance, independent winner evidence, authorization and completed execution remain distinct. Historical samples confer no new privileges.

The administrative outstanding subtotal is a scoped simulation measure. It includes F07 waiting examples and recognizes SET-901 only upon authorization. It never adds the specimen twice. A request, approval and completed refund are distinct states. No fee refund rule or payout authority is implied.
