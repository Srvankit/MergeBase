# F14 integrated simulation

The system is a set of typed providers over local records. WorkflowService replays the shared participation log. Hunter, Funder, Maintainer, administrative oversight, reputation and the notification adapter consume scoped projections. IdentityService supplies ordinary account context. The operator console requires a separate session. [Ownership matrix](DOMAIN_SOURCE_OF_TRUTH_MATRIX.md) and [reference rules](ENTITY_IDENTITY_AND_REFERENCE_MODEL.md) describe the joins.

## Initial gaps and disposition

| Classification | Finding | F14 result |
| --- | --- | --- |
| Confirmed defect | Operator user contribution counts matched author labels | Counts use the immutable subject from inspected claims |
| Confirmed defect | Persisted seat actor could disagree with its owner | Reject contradictory personal identities on replay |
| Confirmed defect | A later save could replace unreadable or partially replayed workflow history | Block writes on damaged history, preserve original bytes |
| Confirmed defect | Invalid pending allocations and inconsistent payout states could enter financial summaries | Validate chronology, currency, lifecycle and references before aggregation |
| Missing integration | Sponsor checks, repository aliases and subject construction duplicated across providers | Shared pure reference functions, catalogue integrity check and cross-role scenarios |
| Missing integration | Personal history could be mistaken for organization or platform spend | Separate restricted archive diagnostic and explicit dashboard scope labels |
| Simulation restriction | No authoritative Hunter sponsor join, organizational receipt or production provider ledger | [Separate histories](HISTORICAL_ATTRIBUTION_AND_RECONCILIATION.md) remain separate |
| Policy pending | Race winners, appeals, binding decisions, refunds and reputation awards | No implicit transitions or new execution commands |

Commands still flow through existing domain services. There is no additional mutable store. Navigation and refresh rebuild views, local activity refreshes the bell, and session or account storage changes invalidate views. Independent tabs can still require refresh. Raw device storage is editable and cannot establish security. Durable server authorization, tenant isolation, transactional event IDs, versioned evidence, idempotent financial commands and privacy invalidation are backend requirements.

[Financial reconciliation](CROSS_ROLE_FINANCIAL_RECONCILIATION.md) · [Workflows](PLATFORM_INTEGRATION_WORKFLOWS.md) · [Persistence](LOCAL_PERSISTENCE_COMPATIBILITY.md) · [Testing](INTEGRATION_TESTING_ARCHITECTURE.md) · [Demo](PLATFORM_DEMONSTRATION_GUIDE.md)

## Final audit

Malformed event replay previously risked shifting downstream position-based identifiers. Rejected entries now retain their log position without granting a projection. Duplicate valid draft IDs and invalid draft owners block unsafe writes. The draft, request and paid participation surfaces explain recovery. The financial projection separates approved from requested refunds and explains recognition of outstanding amounts. No production financial authority or new canonical store was introduced.
