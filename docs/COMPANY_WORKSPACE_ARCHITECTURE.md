# Company workspace · F12

The existing shell hosts a route-keyed client workspace. Use the Company role in /workspace. A separate membership gate controls the organization selector. Public pages use the public shell. All organization and recruitment activity is fictional and browser-local.

| Route | Responsibility |
| --- | --- |
| /business and /talent | Product introductions without inventory |
| /companies/[slug] | Local published organization or unavailable |
| /workspace/company | Current organization, access and next action |
| /workspace/company/{onboarding,organization,members,verification} | Setup, editing, seat list and provider status |
| /workspace/company/talent and /workspace/company/talent/[slug] | Search and inspection |
| /workspace/company/{compare,shortlist,collections} and /workspace/company/collections/[id] | Private organization references |
| /workspace/company/{interests,pipeline,analytics,activity} | Local introductions, stages, counts and event log |
| /workspace/company/{opportunities,trials,evaluation} | Funder handoff and inactive concepts |
| /workspace/hunter/interests and /workspace/hunter/profile/privacy | Recipient responses and F10 visibility |
| /developers/[slug] and /developers/[slug]/passport | Existing public publications |

CompanyService joins F05 identity to provider seats, F10 public projections and a versioned organization event sequence. mergebase.company.v1.<organization> contains actions, immutable organization and actor keys, sequential IDs and UTC epoch times. mergebase.company.v1.selected.<account> contains an organization and switch nonce. Forms and unsent drafts are ephemeral. Replay checks sequence, authorization and transitions. Commands require a prior read and compare the current serialized revision before writing. Replay rejects missing or surplus command fields, malformed references, invalid timestamps and redirected recipient decisions. The adapter checks the stored value after writing. Malformed histories fail closed and remain available for inspection. Activity IDs can have gaps when consent hides records. Visible event counts do not describe the entire retained history. A two-million-character limit bounds each log. No automatic recovery or cross-tab transaction guarantee exists.

Counts are current absolute totals. Discoverable counts unique eligible other accounts, shortlist counts visible references, collections counts active lists including empty ones. Each visible introduction contributes once to its current status. Meter scale is the largest displayed category across the underlying metric set or one when empty. No conversion rate or time series is inferred. Activity uses actual event IDs, roles and UTC, with candidate-linked rows filtered again after consent changes. The overview shows the latest four.

See [access](ORGANIZATION_IDENTITY_AND_ACCESS.md), [discovery](TALENT_MARKETPLACE_ARCHITECTURE.md), [privacy](CANDIDATE_DISCOVERY_AND_PRIVACY.md), [interests](RECRUITMENT_INTEREST_WORKFLOW.md) and [sponsorship](COMPANY_SPONSORSHIP_AND_PAID_TRIALS.md).

### B14 organization workspace

Saved and comparison lists are stable virtual aggregates, including when empty. Merge visible chunks of up to 240 aliases by collection ID and version. Use createValidator for creation, validator for list mutation, candidate validator for sending and outreach validator for advancing. Supply the quoted consent or inbox item version for the respective personal commands. Refresh after changes or stale validators. Never compare fewer than two visible candidates.

Up to four retained selections include temporarily unavailable references. A replacement may retire an unavailable selection without naming it. Otherwise a live reference may return when eligibility returns. Exclusion clears comparison only, removal clears saved only, and removing a custom membership deletes only its join row. Audit history remains. Archive is permanent.

The displacement audit compares persisted membership counts, saved and compared flags, relationship identity, audit attribution and the interest digest before and after replacement. A valid list validator from one organization cannot authorize a change in a different organization.
