# Ownership and dependency register

BP03–05. Modules own writes to their listed data. Only exported application ports may mutate those records. Arrows point to permitted calls. An event producer knows no consumers. Infrastructure modules provide receipts to all command handlers via the application interceptor. An em dash means no external operation or event in this draft.

| Owner and responsibility | Owned tables | Calls | Queries (GET) | Commands (POST) | Published event stems (v1) |
| --- | --- | --- | --- | --- | --- |
| audit — Append receipts, audit, job leases and consumer offsets | audit_event, command_receipt, webhook_receipt, outbox, consumer_receipt | — | — | — | audit.recorded |
| identity — Own GitHub subjects, sessions, settings and grants | account, external_identity, user_role, browser_session, oauth_flow | audit | session, callback, settings | authorize, link, unlink, logout, onboarding, complete, selectRole, saveSettings | account.changed, session.revoked |
| organizations — Resolve company identity, membership and verification | organization, membership | identity | company, seats | editCompany | organization.changed, membership.changed |
| repositories — Authorize installations, mirror issues and verify access | installation, repository, repository_grant, issue | identity | repositories, governance | installation, githubEvent | repository.changed, issue.synced, installation.changed |
| bounties — Version specs, consent, activation and deadlines | draft, proposal, specification, maintainer_consent, bounty | repositories | drafts, proposals, spec, consent | saveDraft, discard, propose, decideConsent | proposal.changed, maintainer_consent.changed, bounty.changed |
| competition — Serialize seats, offers and participation | queue_entry, claim | bounties | eligibility, queue, work | participate | claim.changed, queue_entry.changed |
| contributions — Bind attempts, reviews and winner evidence | submission, attempt, technical_review, winner_decision | competition repositories | attempts | submit, review | submission.changed, technical_review.changed, winner_decision.changed, attempt.created |
| finance — Confirm funding, post ledger and reserve settlement | funding, settlement, payout, refund, dispute, ledger_account, journal, posting | contributions bounties | receipt, portfolio, history | fund, paymentEvent, reserve | funding.changed, settlement.changed, payout.changed, refund.changed, journal.posted |
| learning — Publish content, record progress and unpaid practice | content, progress, assessment_attempt, practice_attempt, achievement | identity | catalogue, progress | learn, assess, practice | learning.progress |
| marketplace — Search issues, requests, paid opportunities and practice | issue_request, library_item | bounties learning | browse, opportunity, library | requestIssue, saveLibrary | marketplace.request.created, marketplace.library.changed |
| reputation — Derive evidence, publication and Passport | developer_profile, evidence | contributions learning finance | publicCard, passport, myProfile | publication | evidence.changed, profile.changed |
| recruitment — Authorize disclosure, collections and outreach | recruitment_consent, collection, candidate, collection_member, interest | organizations reputation | talent, collections, outreach, inbox | discoverability, shortlist, send, advance, respond | recruitment_consent.changed, interest.changed |
| notifications — Project recipient activity and resolve destinations | notification, notification_preference | recruitment marketplace finance | notices, destination | mark, preferences | notification.changed |
| admin — Enforce separate staff capabilities and oversight | operator, operator_session | finance repositories | operator, report | challenge, verify, exit, inspect, acknowledge | — |

## Internal interfaces and state authority

The 18 graphs are closed allowlists. A state with no outgoing edge is terminal for that record, including technical acceptance, winner resolution and completed payout. Eligibility for another graph starts a new decision with fresh authorization. Idempotent replay returns the existing receipt without advancing state. Reject stale revisions and unlisted actor or edge combinations. Emit versioned events only on committed changes, join correlation ID to audit, deduplicate by event ID and consumer, recover version gaps by canonical reread. A failed outbox delivery cannot unwind a committed financial fact.

|Graphs|Guard before every transition, in addition to actor and version|
|---|---|
|Account, organization, repository|Check provider subject, current grant and verified scope. Only restricted security or sync principals may change restrictions or verification.|
|Proposal, consent, funding, bounty|Current edition, issue lock, independent approval and bound receipt. Require both permissions on activation. Pause on access loss.|
|Claim, queue entry|Current owner, capacity, reservation, ticket order and database deadline. Expiry and allocation use the worker identity.|
|Submission, technical review|Current claim and revision, independent reviewer and repository grant. Require timely verified merge and checks for acceptance.|
|Winner, settlement, payout, refund|Independent resolution mandate, confirmed funds, no outstanding hold or conflict, current balance and stable execution key. Reconcile unknown outcomes first. No action while requisite authority is unresolved.|
|Evidence, recruitment consent, interest|Canonical attributable proof for evidence. Subject controls consent. Tenant and recipient commands recheck disclosure and current status.|

The actor-facing service composes reads. Governance under repositories reads an inbox populated from proposal and attempt events. Review commands recheck source records. Finance calls bounties.activate with a verified funding reference inside one transaction. Bounties never queries finance to initiate capture. Admin calls finance.reserve with a verified operator assertion. The operator FK provides attribution, not a reverse service dependency. Identity and repository grants are read through narrow ports. Learning owns practice because the catalog and assessment edition determine progress. Bounties owns specifications as immutable aggregate children. Marketplace owns requests and libraries, never the issue or bounty.

All changes use the command protocol in [database architecture](DATABASE_ARCHITECTURE.md). The callback GET is exceptional and consumes a flow exactly once. Public catalog values are derived. No grant, winner, financial balance or badge is assigned by a dashboard.

[Transition registry](../contracts/lifecycles.json) lists permitted edges and actors. Initial means the first conceptual state. Pending reviews, unresolved winners, eligible settlements and eligible evidence can be derived before inserting a decision. Never insert a winner or settlement as a placeholder. Consent is an append-only decision stream. Submission state comes from latest attempt and review. Recruitment private means absent or revoked. Any unlisted state change is denied. A new funding intent after definitive failure is a new record. Never reopen a confirmed one.

Security means a separately approved restriction service. Verification and sync read trusted organization and installation evidence. Only the activation coordinator consumes a current consent and matched receipt. Governance pauses on revoked access. Deadline and expiry workers use database time under the same locks as participants. Allocator serves only queue head. Adjudicator, refundReviewer and failed payout retry are disabled pending approved mandates. Dispatcher and reconciler have separate service principals. Projector derives facts from versioned sources. All human actors must also meet the [operation policies](../contracts/policies.json). No design grants ordinary users service credentials.
