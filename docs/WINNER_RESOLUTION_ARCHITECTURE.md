# Winner resolution and settlement

B12 is local simulation only. V0022 adds winner_decision, settlement, payout, refund and dispute. The last two reserve policy boundaries. Acknowledgment records awareness only. No command here opens a refund, replaces a winner, makes a bank transfer, releases quarantine or reverses history.

## Approved decisions and enforcement

1. **D1** Internal adjudication requires the dedicated adjudicate capability, fresh signed decision proof and a live staff session. Participant and maintainer credentials cannot choose winners.
2. **D2** All modes wait for deadline. Exclusive assignment still requires a reasoned selection. Limited and race compare all eligible latest revisions. A tie, unresolved submission or absence of a qualifying selection holds the decision. No automatic speed ranking.
3. **D3** resolution_context captures specification, revision, review, PR, grant, identity and timing evidence. Each eligible review needs findings in criterion order. The signed selection includes rationale. Human adjudicators remain responsible for substantive comparisons and non-selection reasons.
4. **D4** A distinct financial administrator reserves the exact immutable obligation. Re-read provider facts before locking, then compare local context, authority, freshness and conditional tag in the transaction. Winner selection alone moves no funds.
5. **D5** Authorization creates authorized settlement. Dispatch moves it to processing and creates one pending execution. Unknown or failure holds processing. Confirmation completes processing, via held → processing when necessary. No replacement execution.
6. **D6** Integer USD minor units only. Reserve debits obligation and credits payable. Confirmed movement debits payable and credits clearing once per funding. Dispatch and uncertainty post nothing. Original deferred fee and unallocated balances remain untouched. Unique journal operation keys and balanced posting checks protect replay.
7. **D7** Issue discrepancy evidence blocks new economic decisions and closure. Recording actual simulated movement against an existing execution does not clear the hold.
8. **D8** Winner decision permanently releases personal commitments of submitted participants, including non-winners. Historical reviews survive. No implicit release on technical acceptance.
9. **D9** Waiting entries expire at cutoff through the worker. Existing active claims and offers drain through expiry. Preserve FIFO and terminal rows.
10. **D10** Explicit closure requires cutoff, completed movement with journal, no unresolved competing funding, disputes, discrepancy, live claims, unreleased submissions or outstanding queue work. Closed history stays closed.
11. **D11** Unallocated funding remains restricted. Refund execution, corrective entries and fee recognition await separate policy.
12. **D12** Preserve historical acceptance when current eligibility fails. Check current authority, public repository, participant roles and exact merged PR evidence before economic progression.
13. **D13** Scoped staff projections distinguish authorization, movement, accounting and discrepancies. Owner history uses existing participant access. B16 must render simulation, holds and effective capacity separately from historical status.
14. **D14** Only local/test simulation with separate 32-byte base64 MB_SIM_PAYOUT_KEY and MB_SIM_OBSERVATION_KEY. Internal service ports select the channel. Signatures bind purpose, event and exact bytes. Correlate execution, reference, beneficiary, amount, currency and funding. Never log keys or raw callbacks.
15. **D15** Owner-managed resolution_provision associates authoritative person references with subjects and assigns capabilities. Missing mappings fail closed. Gateway assurance binds purpose, person, enrollment, session and command. Freshness limit is five minutes. Separate accounts for the same person do not establish independence.
16. **D16** Pending may become unknown, failed or completed. Unknown may become failed or completed. Failed → completed requires a retained contradictory completion and corroborating independent observation of that movement. Keep failure and conflict receipts. Later failure cannot reverse completion. No retry on uncertainty.
17. **D17** Exceptional release is a separate signed recovery decision with durable reason and evidence. Grounds include post-cutoff rejection or exhausted changes, prolonged unresolved review, quarantine, repository restriction and attested provider or closure holds. A released submission remains submitted and can progress on its merits. Its protected seat lasts until cutoff in limited and exclusive competitions. Open race reserves zero. Restoration never reacquires a personal commitment. B16 must never label release as withdrawal or expose confidential evidence.

## Transaction boundaries

B01 command receipts, domain writes, audit and outbox share the database transaction. External observations occur outside database locks. resolution_lock coordinates issue, competition and funding records. Database transition guards reject mutation of decision evidence. Recovery uses durable execution identity and separately authenticated evidence. Reconciliation is distinct from a balanced ledger. Neither authorizes unrestricted spending.

## B16 integration notes

The winner decision UUID is the stable resource key before authorization. It also becomes the settlement primary key. Do not use the command receipt, funding ID or payout ID as a substitute. The finance report's fields.tag is the conditional token for this operation. A page ETag describes the page only. Obtain a fresh purpose-specific assertion over the intended command and idempotency key. Refresh on a stale precondition and require a new deliberate decision for changed semantics.

In participant history, render submitted status, releasedAt, personalCommitment, reservedSeat and capacityExpired independently. The requires_revalidation value is provisional. It does not promise review, selection or payment. A winner may still lack authorization. A held settlement can have an unknown or failed payout. Show posted, independentMovement, contradiction and quarantine separately to authorized staff. Preserve discrepancy indicators after reconciliation. No public action may issue an adjudication, release, observation or dispatch.

## Independent audit clarifications

The first independently provisioned person reference remains anchored across revocation. Revocation clears the active association and invalidates staff sessions. Re-enrollment through the same provisioning operation must match the original person. Identity correction needs a separate approved process. Reservation rechecks the original adjudicator's active authority. Comparative findings use exactly the accepted review keys and an explicit Boolean tie flag. Movement and delivery identities are serialized across issues. Multiple movement evidence and funding discrepancies have separate report flags. None permit a second posting or quarantine release.
