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
14. Default claim inactivity expiration is provisionally seven days.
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
