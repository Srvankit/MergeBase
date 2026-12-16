# Administration dashboard · F09

Run `.\scripts\web.ps1 dev` from the repository root. Visit http://127.0.0.1:3000/admin/sign-in and choose a fictional operator. Production disables this demonstration.

## Route inventory

The optional catch-all under /admin renders the application shell only after access checks. Sign-in and mfa are the entry routes. The overview lives at /admin. Each following segment supports a list and a single encoded record ID. Dashboard is also a list alias for the overview stream.

| Group | Segments |
| --- | --- |
| Operations | dashboard, system, users, repositories, bounties, contributions |
| Money | winners, settlements, payouts, refunds, transactions, ledger, reconciliation |
| Governance | disputes, appeals, risk, verification, audit, policies, permissions |
| Insights | analytics, activity, notifications |

Invalid records fail closed. Reload to rebuild projections. Search covers displayed fields and references. Filters operate before ten-row pagination. The theme preference uses the shared theme provider. No contact data or documents are requested.

## Reading the numbers

Account inventory counts the four provider identities, including incomplete profiles. Active and restricted are provider statuses. Participant sessions count a recognized local participant key, at most one. Repository inventory counts distinct non-practice repository names. Verified counts the catalog label only. Independent bounty enablement grants are unavailable. Pending consent counts outstanding proposals. Active funding requires a confirmed active listing with time remaining.

Contributions count claims with submissions. Attempts include every revision. Pending and accepted use latest review status. Winners include separately labelled lab examples. Unresolved counts accepted candidates awaiting a decision. Resolved counts explicit decisions only. Settlement candidates and authorizations count records by state. Paid requires completed execution. Requested and refunded count distinct refund records. Open disputes count open cases. Verification counts inspection subjects, including missing evidence. Risk counts review signals. Counts overlap and cannot be summed into a funnel.

## Interaction and review

The existing shell provides navigation, themes, commands and mobile controls. Count bars share a zero origin and show numeric alternatives. Grid records stack on narrow screens. CSS entrances on the shell, illustration, metrics, bars, queue, status and evidence fields use finite opacity and transform transitions. Reduced motion disables them. Confirmations use the shared Radix dialog and native validation.

Run `.\scripts\web.ps1 test:admin` with Chrome and the development server. The ignored gallery is frontend/coverage/f09-review.html. Scans and viewport checks sample rendered states. Screen readers, physical touch, motion comfort, other engines and production-scale volumes require independent review. Local replay and filtering run synchronously on small fixtures.

See [access](ADMINISTRATIVE_ACCESS_ARCHITECTURE.md), [financial controls](FINANCIAL_GOVERNANCE_ARCHITECTURE.md), [cases](DISPUTE_MANAGEMENT_WORKFLOW.md) and [audit](ADMINISTRATIVE_AUDIT_ARCHITECTURE.md).

## Final audit baseline

Independently counted from the fresh provider records. The four identities have three active statuses and one restriction. There are zero signed-in participants initially. Ten catalog repositories have four verified labels. Forty funded listings remain active and two proposals await consent. Seven claims have eight attempts. Six await review and one awaits revision. None currently has technical acceptance.

Separate examples supply two unresolved accepted candidates and one resolved winner. Financial records include two candidates, one authorization, two completed payouts, one pending refund and one completed refund. One open dispute and two review signals reflect missing case evidence and a failed technical check. These scopes do not reconstruct historical participant activity. No sponsor join is inferred for the Hunter archive. F14 remains deferred.
