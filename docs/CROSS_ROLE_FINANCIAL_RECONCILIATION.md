# F14 financial reconciliation

In development, use the financial administrator challenge and inspect /admin/reconciliation/USD, /admin/reconciliation/archive-usd and /admin/ledger. Unauthorized accounts cannot read the diagnostic. Reproduce with the integration tests. All amounts below are simulated USD, all-time, using integer cents. No other currency is in the supported fixtures.

| Scope | Attempts / confirmed | Gross | Reward | Fee | Completed payouts | Outstanding | Refunded / requested |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F07 Ada sample portfolio | 12 / 9 | 6,545 | 5,950 | 595 | 1,500 | 1,200 | 350 / 200 |
| F09 baseline including SET-901 funding | 13 / 10 | 6,655 | 6,050 | 605 | 1,500 | 1,200 | 350 / 200 |
| Plus the Studio contribution scenario | 14 / 11 | 6,765 | 6,150 | 615 | 1,500 | 1,200 | 350 / 200 |
| After independent SET-901 authorization | 14 / 11 | 6,765 | 6,150 | 615 | 1,500 | 1,300 | 350 / 200 |

Rows are successive or overlapping views. Never sum them. F07 includes three mapped catalogue entries with USD 2,700 rewards and USD 270 fees, plus six illustrative confirmations with USD 3,250 rewards and USD 325 fees. Unconfirmed gross attempts are USD 275 pending, USD 132 unknown and USD 330 failed. Unknown requires provider reconciliation. A new reference after failure must satisfy all original gates.

Settlement allocations total USD 2,800 across the F07 completed 1,500, candidate 800, authorized 400 and the independent 100 specimen. Authorized amounts increase from 400 to 500. Outstanding uses F07 waiting amounts plus the specimen only once authorized. The separate J-901 example balances 110 debit against 100 reward and 10 fee credits. Authorization reserves 100 and executes zero. No other journal linkage is inferred. EXEC-92 and EXEC-93 are unlinked unknown and failed examples of 50 each, excluded from paid amounts.

The F06 archive has USD 3,505 completed, USD 620 awaiting including USD 380 authorized, USD 200 failed and USD 175 disputed. All remain outside sponsor, company and administrative linked totals. No reliable gross expenditure or organization amount can be derived from them. Historical paid labels lack independent winner evidence and never confer professional credit.

## Calculation boundaries

- Funding counts receipt attempts. Confirmed gross includes one allocation per listing and receipt, reward plus a separately half-up rounded ten percent fee. Fee rows are components. Date is response time, historical scenario time or an explicitly illustrative creation proxy. Undated legacy rows stay out of dated periods.
- Funder reports use the selected UTC interval through the simulation snapshot. Accepted counts projects with a latest accepted attempt. Attempt counts include revisions. Repository shares divide confirmed repository gross by confirmed gross in that cohort. There is no implied conversion rate.
- Completed payouts require the settlement and completed execution states, accepted matching submission, currency and reward evidence in the F07 ledger. Hunter counts distinct claims and dated payment IDs or submissions. Waiting excludes disputes, failures and incompatible execution states. Periods use payment dates. Profile credibility additionally requires independently resolved evidence.
- Refunds use refund IDs, funding associations and their own dates. Requested and approved values stay outside completed refunds. Allocation checks prevent overuse and settlement conflicts. Fee refundability and binding cancellations remain unresolved.
- The administrative check detects duplicate references, missing submission evidence, chronology errors, currency mismatches and incompatible states. Balanced means arithmetic consistency within this limited scope. No spendable balance, complete double-entry ledger, provider execution, production accounting policy or financial guarantee is implied.

## Audit definitions

The diagnostic is a cumulative USD snapshot. F07 uses the fixed simulation cutoff, including undated history in all-time totals. Current responses use their recorded response time. SET-901 uses its own fixture dates and the audit event time for authorization. Receipt references identify attempts. Confirmations additionally deduplicate by listing. The account portfolio excludes unrelated owners. Operator totals add the independent specimen and valid current responses once. No conversion or cross-currency summation occurs.

| Metric | Source, predicate and overlap |
| --- | --- |
| Attempts and confirmations | One funding response per reference including pending, failed and unknown. Only confirmed responses contribute to confirmations and money. Proposals, fee lines and draft saves are excluded |
| Gross, reward and fee | Confirmed reward cents plus the fee rounded half up per receipt. Fees and rewards partition gross. Settlement and refund rows never add to gross |
| Allocations | Distinct eligible F07 paid and waiting settlement rows plus the independent specimen once, including before authorization. This is a scope total, not a balance |
| Authorized | Undisputed F07 authorized settlement rows plus SET-901 only when an authorization event exists. A subset of outstanding |
| Outstanding | Recognized waiting F07 samples by settlement time, USD 800 candidate plus USD 400 authorized. The separate SET-901 preview contributes USD 100 only on authorization. It has no waiting F07 row. This mixed fixture measure is neither all unpaid obligations nor exclusively approved amounts |
| Completed payouts | Settled, undisputed and completed examples by payment time, deduplicated by payment and submission IDs. Unknown, failed, disputed and incomplete execution are excluded |
| Requested, approved and completed refunds | Distinct refund IDs linked to the same receipt and currency by refund event time. Requested USD 200, approved USD 0, completed USD 350. Pending in the portfolio combines requested and approved. Failed or declined records never imply completion. Unknown outcomes lack a supported event and require review |
| Unmatched historical amounts | F06 payment and submission references within the personal archive only. USD 620 waiting includes USD 380 authorized and USD 240 candidate. Failed and disputed samples are separate here. None is evidence of F07 ownership |

The recognized outstanding increase is a presentation rule of the existing simulation. It does not recognize another reward, execute a payout or prescribe future accounting treatment. SET-901 changes authorization from USD 400 to USD 500 while allocations remain USD 2,800.
