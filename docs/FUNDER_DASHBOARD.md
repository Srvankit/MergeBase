# Funder dashboard · F07

Run `.\scripts\web.ps1 dev` at the repository root. At [sign-in](http://127.0.0.1:3000/auth/sign-in), choose Ada, complete onboarding with Funder enabled and make it active in /workspace. Open the [dashboard](http://127.0.0.1:3000/workspace/funder). Use a fresh Studio Funder session for an empty portfolio. Test data in the gallery also includes a saved review draft and another fixture's development participation.

## Route map

The optional catch-all below /workspace/funder validates the path, renders the shared Application shell and resolves details within the current snapshot. Unknown records have an unavailable state. The workspace remains the role switcher.

| Suffix | Purpose |
| --- | --- |
| root | All-time KPIs, period chart, links to actionable items and recent activity |
| bounties and bounties/{id} | Search and filter projects, inspect terms, competition, funding and participation |
| drafts | Inspect validation gaps, resume the existing wizard or confirm deletion |
| requests | Check eligibility and prepare an issue-linked proposal |
| participants | Inspect pseudonymous attempts, revisions, verification, reviews and capacity |
| consent | Separate permission state and any known prior state |
| funding | Financial command centre, funding attempts and confirmation history |
| transactions and transactions/{id} | Filter, sort and page through the ledger, inspect and print demonstration details |
| settlements and refunds | Independent downstream status views |
| cancellation and disputes | Review consequences and save a local preview |
| analytics and reports | Period comparisons, allocation, performance, repository impact and printable demonstration summary |

Discovery returns to /marketplace. Creation and resumption use /bounties/create with the existing issue or draft query. Follow the management link after confirmation. See [workflows](FUNDER_FINANCIAL_WORKFLOWS.md) and [metrics](FUNDING_ANALYTICS_ARCHITECTURE.md).

## Access and persistence

The client board owns a FunderService instance for its account. read() composes F04 portfolio(), drafts, catalog and source validation with scenario records. period(), remove() and preview() recheck the captured identity, active Funder role, workspace and proposal grants and stale local data. Draft changes go through F04. Only the selected period and project/category preview markers use mergebase.funder.v1.{fixture}. Reasons stay out of storage. Invalid preferences fall back safely. Refresh after external changes. Untrusted local storage provides no production security.

## Interaction and verification

Shared Hunter chart primitives support a keyboard slider and visible numeric values. Finite entrance, chart traces, allocation arc and state transitions share workspace styles and reduced-motion treatment. Use dark and light themes, narrow layouts and keyboard controls. With Chrome and the dev server, run `.\scripts\web.ps1 test:funder`. RECORD=1 enables CDP frame capture. Local review artifacts live under frontend/coverage/f07-*.

Automated scans cover selected states. Manual screen reader, print, touch, motion comfort and cross-engine reviews remain open. Local fixtures do not measure production latency, large portfolios or concurrent updates.

## Engineering audit

A new shared bounty was checked through owner confirmation, catalog publication, an independent Hunter claim, submission and same-PR revision. Both dashboards use the shared workflow events. Role switching cannot authorize self-claims on owner-funded receipts. Cancellation and dispute previews retained the contribution history. F06 archive attribution remains deferred to F14. The three example listings illustrate sponsorship without establishing historical owner identity.

Legacy receipts appear with an unavailable date. All-time accounting includes them, while dated reports and charts require recorded times. See [timestamp and conservation details](FUNDING_ANALYTICS_ARCHITECTURE.md).

## F12 · Company and Talent

Company links to the existing personal Funder dashboard. Its role and capability checks remain authoritative. No personal proposal is displayed as company-sponsored.
