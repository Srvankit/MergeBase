# Funding analytics · F07

## Projection rules

features/funder/finance.ts builds a typed ledger from account projects. Each row has a type-prefixed ID, UTC event time, amount and project. Entry IDs suppress replay. Confirmed project IDs suppress duplicate funding across references. Settlement IDs and submission references prevent duplicate payout counts. A settlement must match a latest accepted, successfully verified, merged attempt with accepted review, matching currency and full reward. Invalid event times and impossible settlement chronology fail validation. Invalid minor units fail closed. Filter to one currency before aggregation. The UI displays USD only.

The default overview is cumulative to the fixture clock. The chart, analytics and printable report use the chosen 7, 30 or 90 UTC calendar dates including today, or all history through the snapshot. The default selection is 30 days. The period is a display preference. Each row uses its own event time. F04 funding commands now persist the atomic provider response time. A confirmed response is the confirmation event. Reopening never assigns a new time. Legacy receipts with no recorded response appear as undated in all-time totals and are excluded from dated filters and the timeline.

| Measure | Interpretation |
| --- | --- |
| Gross confirmed | Sum each confirmed reward plus its independently rounded fee once |
| Rewards and fees | Components of gross. F04 calculates 10% per reward, rounded half up to cents |
| Pending, unknown, failed | Separate attempt totals including fees, excluded from gross |
| Paid and awaiting | Settlement event amounts using F06 paid and waiting predicates |
| Refunded and pending refund | Completed events versus requested or approved amounts |
| Active, accepted, expired and cancelled | Current states among projects funded in the interval |
| Attempts | All submissions and revisions for that cohort |
| Repository impact | Gross by full repository name, current active and accepted counts, validated payouts in the interval for that cohort |

Payouts and refunds can refer to older funding. Never sum these rows with gross or infer a spendable balance. The chart accumulates confirmed amounts in time order, combining identical timestamps. Allocation splits rewards from fees. Distribution groups rewards by source. Reports reuse the same projection.

## Independent Ada fixture check

Before new local activity, USD rewards are 750 + 1,450 + 500 + 600 + 900 + 400 + 800 + 350 + 200 = 5,950. Fees total 595. Gross is 6,545 across nine confirmations. Seven days include 2,700 in rewards and 270 in fees. Thirty days include 4,450 and 445 respectively. Ninety days and all history include all nine.

Three are active and four accepted. Two completed payouts total 1,500. Awaiting settlement totals 1,200 (400 authorized and 800 candidate). Refunds are 350 completed and 200 requested. Other attempts total 275 pending, 132 unknown and 330 failed. The Node suite fixes these expectations independently of UI labels.

## Limits

The provider composes three public examples with separate historical scenarios and account-owned F04 activity. F06 personal history lacks sponsor attribution and remains separate. A backend must supply authoritative timestamps, stable cross-role keys, reconciled provider events, immutable fee snapshots, server-side currency partitions, pagination and authorization. Browser deduplication cannot resolve conflicting provider evidence.

## F07 audit evidence

Independently summed the three catalog rows and six confirmed historical examples using integer division of (reward cents + 5) by 10 per transaction. Individual fees in USD are 75, 145, 50, 60, 90, 40, 80, 35 and 20. Two rewards of 25.05 each generate 2.51 each, totaling 5.02. Rounding after summing would understate the fee by one cent.

The three static listings use their catalog creation dates as demonstration proxies because provider history is unavailable. The closed examples have scenario dates. Neither proves a real confirmation. A saved draft time describes editing only. New mock funding responses use the fixed simulation clock at command time. Separate initiation and receipt issuance times are unavailable. Payment and refund timestamps describe the projected state, including completion only for completed records. A period's paid count uses payout dates. Current project outcomes use the funding cohort. Revisions affect attempt counts, while acceptance counts a bounty once. No completion-rate denominator or CSV export is exposed.
