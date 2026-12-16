# Administrative access · F09

## Demonstration grants

A separate session uses mergebase.operator.v1. Selecting an explicit provider identity starts a two-minute fictional challenge. Verification starts a fifteen-minute session. Failure, cancellation and expiry require a fresh challenge. No code or credential is collected. These durations are local implementation choices. Participant profiles, GitHub connection, role changes and route input supply no grants.

All operators can inspect the scoped overview, analytics, system and notification previews.

| Operator | Additional read scope | Permitted command |
| --- | --- | --- |
| Moderator | Users, repositories, bounties, contributions, winners, risk | Record inspection on users, repositories and bounties |
| Verification administrator | Repositories and verification | Record inspection |
| Financial administrator | Winners, settlements, payouts, refunds, transactions, ledger and reconciliation | Authorize SET-901 once |
| Dispute administrator | Disputes, appeals and risk | Acknowledge DSP-4 evidence |
| Restricted Superadmin | All areas | None |
| Empty inventory | No records | None |

Service reads require verified unexpired access before returning rows. The UI derives commands and navigation from the same grants. Reason and confirmation are mandatory. Mutation rechecks the current grant and selected resource, session generation, participant records, audit history and workflow snapshot. Switching accounts invalidates outstanding operations.

Review notes cannot restrict a participant, create verification, grant T0–T3 promotion, change consent, modify specifications, revoke claims, adjudicate a dispute or modify permissions. Trust prerequisites remain in BUSINESS_RULES.md. Missing independent proof keeps progression blocked. Demonstration operators have independent identifiers. Production must resolve linked accounts, require server-side resource authorization and MFA, enforce separation of duties and revoke sessions across devices. Browser storage and bundled fictional data provide no confidentiality or tamper resistance.

## Final audit

Browser adapters bind to the exact persisted challenge or session they observed. A replacement invalidates the old adapter, including an open verification or confirmation. The expiry instant is exclusive. A separate adapter may resume the same valid snapshot after refresh. Changes to participant state invalidate an outstanding confirmation. A production build disables even an adapter constructed with the development flag. Browser-local nonce validation detects malformed records but cannot authenticate the contents of storage. Only a server can enforce the real boundary.
