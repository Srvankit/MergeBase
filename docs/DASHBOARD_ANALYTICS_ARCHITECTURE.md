# Hunter analytics · F06

HunterService reads scoped F04 participation and the F03 library. Ada alone also receives a deterministic archive of closed historical issues with separate IDs. These records reuse repository metadata without affecting active inventory, claim limits or marketplace capacity. Financial charts, KPI links, skills and the timeline consume the same snapshot.

## Metric definitions

- Active claims count active seats only. In review counts the latest under-review attempt per thread, including requested changes. Accepted counts latest accepted decisions.
- Financial totals require a matching accepted submission and currency. Use safe integer minor units. Settled requires both settled state and completed payout. Awaiting settlement excludes settled, disputed and failed entries. Authorized and pending payout amounts overlap and must never be summed together.
- USD is the only display currency in the fixtures. No conversion, balance, withdrawal, platform-fee deduction or earning estimate is implied. Eleven completed archive payments sum to 350,500 cents. The 30-day sample contains 248,500 cents and the seven-day sample contains 95,000 cents. The 62,000 cents awaiting settlement include 38,000 cents authorized and pending payout.
- UTC periods include the current simulated day and the previous N minus one calendar days. All time includes all eligible records up to the projection clock. The latest visible simulation clock sets the reporting date. Individual deadlines continue using the F04 per-bounty clock.
- The cumulative SVG step area starts at zero. Pointer inspection, keyboard slider navigation and an expandable table expose the same values. Repository bars show shares of period payouts. Technology bars count accepted examples with that technology. Contributions can use several technologies.
- Claim, queue, submission, review and payment events use stable source identifiers. The timeline sorts newest first, using reverse construction order for equal fixture times. The UTC calendar groups those events by date with intensity capped visually at three. Cells expose actual counts, arrow navigation and a textual breakdown. No page view or bookmark counts as contribution activity.

## Boundaries

Period presets, chart styling, archive values and calendar intensity are provisional. Skills are self-reported or associated with fictional accepted work. No reputation level, certification, badge, statistical reliability or eligibility is inferred. The small local history is filtered in memory. A production service needs validated currency partitions, pagination, authoritative event order, reconciliation, independent settlement and dispute permissions, and explicit reporting-timezone and retention policy. Performance at production scale remains unmeasured.
## Independent reconciliation · 14 December 2026 UTC simulation clock

A separate pass over the underlying archive matched accepted attempts to settlement references and summed USD integer cents without using dashboard totals. Eleven distinct completed payouts belong to 15 accepted contributions.

| Payout dates | Source records in cents | Subtotal |
| --- | --- | --- |
| 8–14 December | 32000 + 18000 + 45000 | 95000 |
| 15 November–7 December | 12500 + 26000 + 39000 + 21000 + 55000 | 153500 |
| Before 15 November | 27000 + 35000 + 40000 | 102000 |

The seven-day total is USD 950. The 30-day total is USD 2,485. All time is USD 3,505. In the currency test, moving the USD 320 row to EUR leaves USD 3,185. The original expectations of USD 2,385, USD 3,405 and USD 3,085 all understated the common 30-day subtotal by USD 100. The latter two carry the same arithmetic difference. No fixture row establishes a USD 100 adjustment.

SIM-h12 is a USD 240 candidate. SIM-h13 is USD 380 authorized and pending payout. Together they represent USD 620 awaiting settlement. The authorized and pending figures refer to the same SIM-h13 record. SIM-h14 failed and SIM-h15 is disputed. Neither contributes to settled or awaiting amounts. SIM-h16 does not exist because the associated attempt was rejected.

Aggregation suppresses duplicate claims, settlement IDs and submission references. The chart and table consume one chronological running sum from eligible completed records. Tests cover the inclusive UTC start, the instant before it, the simulation clock and future rows. Cross-currency conversion remains unsupported.

## F07 Funder dashboard

Hunter earnings and [Funder expenditure](FUNDING_ANALYTICS_ARCHITECTURE.md) use shared paid and waiting predicates. A confirmed funding amount can predate any acceptance. Funder payout events reference accepted attempts and never add to gross.
