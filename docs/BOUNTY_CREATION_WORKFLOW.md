# Bounty studio · F04

Open /bounties/create, optionally with ?issue=discover-1. /bounties/drafts lists local records and supports confirmed deletion. /requests/create accepts a discovered issue ID. No external requests, identity collection or payment credentials are needed. Use fictional content only.

## Nine steps

1. Search the sample catalog by repository and issue. Reject active paid duplicates by issue ID.
2. Write the structured specification. The demo accepts 10–150 title characters, required text up to 2,000 characters per field and 1–12 items per editable list.
3. Choose source technologies, repository language and difficulty. Skills and expectations describe the work without creating new eligibility barriers.
4. Select open race, exclusive assignment or limited competition. Limited defaults to three and permits two through five in the demo.
5. Enter a USD reward and duration. The sandbox snapshot is noon UTC on 14 December 2026. The default duration is 14 days, with bounds of 3 and 90.
6. Check read-only provider consent. Discover issues 1–5 demonstrate granted, required, pending, denied and revoked. Only granted allows review and funding. The funder cannot change the maintainer decision.
7. Review the complete specification and acknowledge v1. Editing clears confirmation. Resume validates earlier steps. A URL cannot choose a step.
8. Simulate a provider event. The service repeats validation and deduplicates by draft ID. Confirmed creates one active listing. Failed, pending and unknown produce inactive receipts. Never infer settlement or payout from activation.
9. Inspect the actual response and follow the created bounty link only on confirmation.

## Calculation and persistence

Policy version 2 in features/workflows/policy.ts holds provisional thresholds. Decimal USD strings convert to integer cents. The demo range is $25–$5,000. Add 1,000 basis points to the reward, rounding half up to the nearest cent with integer division. $100 + $10 = $110. $25.05 + $2.51 = $27.56. No tax, FX or provider charges.

Local storage mergebase.workflows.v1 holds up to 20 schema-checked drafts and a bounded simulated event log. Changes debounce for 450 ms. Step navigation saves explicitly. A UUID identifies the draft and its funding attempt. Funding consumes the draft. Refresh before confirmation resumes no later than review. Use Save & exit before leaving. Clearing storage loses all local work. Browser storage is untrusted, lacks encryption and has no cross-tab transaction isolation.

Community proposals require a discovered issue, motivation and impact. A reward suggestion is optional. The demo allows one local request per issue and rejects existing paid work. The resulting request is discoverable under Requested. No pooled deposits, automatic consent or automatic funding.

## Recovery and integration

On reload the saved attempt resolves to its original receipt. A failed attempt permits a fresh draft with a new ID. Pending or unknown responses block another attempt on the issue. The simulator has no reconciliation service. The provider checks current consent again before activation and rejects revoked consent or stale specification acknowledgement. See [unresolved decisions](BUSINESS_RULES.md#unresolved-decisions). Real integration needs account-scoped drafts, optimistic concurrency, server validation, transactional uniqueness, provider idempotency, reconciliation of pending and unknown responses and append-only audit trails. No real payment or ledger exists.

## F05 ownership

Existing drafts and receipts without an owner remain guest-owned. Account drafts and receipts use the stable fixture scope. A completed eligible demo can create a proposal. No role selection bypasses approval, review, duplicate or funding checks. The shared local store keeps its browser-wide draft cap. Conflicting snapshot writes require reload. See [ownership and limitations](IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F07 Funder dashboard

The Funder board links to the existing issue and draft entry points. Eligible community requests still require complete review, permission and confirmed funding. Confirmed owners can open management from the result. Draft deletion is confirmed and scoped to the owner.

New F04 simulation events persist respondedAt in UTC milliseconds. Confirmed expenditure uses that response time. Repeated funding with the same owner, draft and specification returns a snapshot of the original receipt. Legacy timestamps remain unavailable. No separate initiation or issuance event exists.

## F08 Maintainer dashboard

Development Funders may send eligible v1 terms from step six for independent review. Resume the same saved draft after approval. Confirmation and all pricing and duplicate checks still apply. See the [three-role walkthrough](CROSS_ROLE_WORKFLOW_INTEGRATION.md).

F08 rejects a changed submitted specification even after approval. This includes deliverables, acceptance criteria, test and documentation obligations, exclusions and competition terms. A pending or unknown provider response preserves existing restrictions. No automatic reapproval is assumed.
