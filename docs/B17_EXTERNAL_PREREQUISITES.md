# External gates and custody · approved boundaries, provisioning pending

## Authentication and provider checklist

1. Obtain approval for environment, domains, TLS, operator custodian and isolated provider test organization. Separate registrations by environment. Record owners and revocation contacts, verify exact participant HTTPS origin plus /api/v1/oauth/callback. B02 GitHub.java requests empty scope. Bind S256 PKCE and one-use state to the initiating browser, reject mismatched redirect, scope or identity. Test immutable ID, onboarding, rotation, expiration, logout, suspension and current roles.
2. Register a separate selected-public-repositories GitHub App. B05 accepts exactly metadata and issues read. Keep B11 [verification](GITHUB_INTEGRATION_ARCHITECTURE.md) independently scoped to metadata, issues, pull_requests, checks and statuses read. Validate separate token/installation mapping before enabling. No writes, organization grants or arbitrary code. Bind required checks and legacy status producers to exact SHA. Require complete author, base, linked issue, merge time and exact closer evidence, refresh within the approved 60-second window. Resolve incompatible grants before promotion.
3. Bind internal short-lived installation state to B04 owner, session, tenant and expected GitHub owner. Independently verify GitHub administration. POST /api/v1/repositories/installations via participant authority. Installation possession alone grants nothing. Test public issue refresh, pagination, closure, private conversion, revocation, transfer quarantine and stale refresh races. Preserve history and hold writes on ambiguous authority.
4. Route only POST /api/v1/hooks/github to isolated verifier. Validate installation, installation_repositories, repository and issues event delivery with GitHub. Check raw signature before parsing per [GitHub guidance](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries). Delivery ID is no proof. Deduplicate with durable digest, reject conflicting content, encrypt minimum routing with versioned AES-GCM, unique nonce per key and bound context. Clear terminal ciphertext while retaining replay evidence. Exercise redelivery, missing events, quota/backoff, expired tokens and reconciliation. No public payment hook.
5. Independently provision disabled staff under audited owner controls. Prefer existing enterprise identity with phishing-resistant MFA behind a dedicated assertion bridge if available. Otherwise operate a reviewed isolated gateway with its own enrollment, revocation and rotation. A proxy login alone cannot supply B03/B12 proof. Require pinned verifier, issuer/audience, challenge, session, short freshness, operator status and purpose. Bind each financial decision to independent actor, exact action, target, validator, body and command key. Reject replay and participant cookies. Sign outside browser and application. Controlled test signers are excluded.
6. Require separate sign-off for every external connection. Synthetic B16 results and repository Actions do not prove provider provisioning. Save sanitized grant, delivery, rotation and denial evidence per environment.

## Secret and trust inventory

Local/test use separate synthetic or disposable inputs. S and P mean separately authorized staging and production. Use protected OS storage for local inputs and workload-scoped secret references for deployed services. No shared environment dumps, browser secrets or checked-in keys. Every enabled input requires nonempty, correctly typed, environment-bound material, explicit owner and revocation test before readiness. Names reflect current roles or proposed prerequisites.

|Purpose and scope|Consumer and provisioner|Storage and startup check|Rotation, revocation and risk|
|---|---|---|---|
|DB password, all|App pool, DB admin|Runtime secret, least privilege and verified endpoint|Roll pool then revoke login, tenant disclosure|
|Migration password, all|Owner job, DB admin|One-job injection, reject app secret coexistence|Expire after job, DDL compromise|
|OAuth client ID/secret, enabled S/P|Identity adapter, provider admin|Vault, registered callback and empty scope|Replace and revoke grant, impersonation|
|App ID, private key and short installation token, S/P|Mirror or verifier, App owner|Separate secret mounts, verify key pairing and grants|Roll App key, remove old and revoke tokens, repo disclosure|
|Hook signing secret, S/P|Raw verifier, App owner|Independent key set, check active version|Bounded overlap then reject old, forged events|
|Routing encryption keys, enabled environments|DeliveryVault, key custodian|Versioned external keys, decrypt canary and verify nonce policy|New writer key, retire after backlog and restore horizon, routing disclosure|
|Gateway signing key and public pin, S/P|Private gateway and independent backend verifier, staff security|Signer-only custody, validate pin, issuer and audience|Coordinated rollover or stop issuance, revoke affected sessions, privilege escalation|
|TLS keys, all|Local server or approved ingress, certificate owner|Restricted file or managed termination, match SAN, expiry and key|Renew, revoke and replace, interception|
|Identity and operator proofs, session and CSRF material, all|Separate authority services, security owner|Independent server keys where required, reject shared keys, never persist raw session tokens in logs|Rekey and invalidate sessions, cross-realm compromise|
|Company cursor key, all|Tenant adapter, backend owner|Dedicated key, validate signed context|Rotate and reject old cursors, disclosure|
|Simulation payment, observation and payout proofs, enabled only|Separate simulator roles, test custodian|Isolated keys, reject real endpoints and cross-purpose reuse|Rotate independently, freeze uncertain receipts, false confirmation|
|Recovery encryption, persistent S/P|Backup agent and independent custodian|Separate recovery vault, verify restore access|Rewrap retained sets then revoke, loss or disclosure|
|Delivery credentials, S/P|Approved release job, platform owner|Short-lived workload identity restricted by ref and environment|Revoke trust and roll deployment, supply-chain takeover|

## Financial and operational governance

Preserve B08 sponsor revalidation, exact minor units, durable intents, authenticated simulated confirmation, activation exclusivity, holds and issue quarantine. Preserve balanced immutable postings, B12 dispute acknowledgement, independent adjudication, separate settlement authorization and simulated payout. Unknown outcomes require reconciliation. No new refund, correction, release or withdrawal authority. Reject live mode, real credentials, external money egress and public payment callbacks at startup and ingress. Verify negative configuration and zero external effects. Label simulation in every environment.

Any future live service requires separate owner authorization and qualified jurisdiction, licensing, provider terms, merchant/marketplace eligibility, identity, fraud, sanctions, tax, custody, dispute, refund and reconciliation reviews. Require operational staffing, independent approvals, monitoring and incident rehearsal. No provider selected or legal conclusion reached.

Proposed owners: engineering maintains data map, consent and publication suppression, session revocation, retention enforcement and restore reconciliation. Privacy and counsel approve purpose, notices, deletion/anonymization, audit and replay retention, legal holds, provider transfers and incident deadlines before user data. Preserve obligations on account closure. Security reviews privileged access quarterly and on departure, maintains a private vulnerability channel and escalation drill. Release owner inventories licenses, notices and provider terms, assigns on-call and publishes approved user terms, simulation disclosures and support contacts. Unassigned roles or absent independent reviews block promotion.

## Decisions that still need operational evidence

D13 approves explicit policies, not a blanket data lifetime. D04 covers backup copies only. Before persistent data, assign an owner, jurisdiction, purpose, retention trigger, maximum age, erasure or anonymization procedure, legal holds, restoration suppression and review date for profiles and account sessions, recruitment contacts, published work, provider receipts, telemetry, audit records and financial evidence separately. Fourteen days of operational logs remains a proposal. Obtain qualified review of residence and cross-border processing, minor users where applicable, privacy requests, breach notifications, employment-related disclosure, financial record obligations and tax rules in each served jurisdiction. Do not infer compliance. Revoke access on departure, use time-limited privileged access and independently review incident records.

D15 permits detection, safe containment, reporting and referral only. Isolated exercises may test refusal. A deployment that needs manual financial adjustments, release of quarantined obligations or unsafe replay remains blocked for those operations. Keep affected writes held and preserve evidence pending a separately authorized remedy. Public workflows promising appeals, mandatory dispute resolution or professional evidence changes require a lawful, approved process before exposure. Withhold the affected service or block launch if the obligation cannot be isolated. Existing authorized corrections retain their original scope. No new operator authority or assumption of implemented remedies. No external gateway selection, sandbox application, funding, purchase or live configuration is approved.

## CP10 open evidence register

All entries remain open. The identifiers follow the [verification plan](B17_VERIFICATION_PLAN.md). The earliest state shown and all later states are withheld without the evidence. Role names identify responsibilities. Named independent reviewers and custodians must still be assigned. Existing checklists and [safeguards](B17_RELEASE_SAFEGUARDS.md) remain binding.

|Gate|Responsible role|Acceptance and required evidence|Withhold|
|---|---|---|---|
|V03|Security custodian|Prove secret separation, rotate versions and retain redacted stale-key denials|A|
|V04|Platform lead|Demonstrate isolated clean startup, drain, replacement and rollback with digests|A|
|V09|Security reviewer|Complete threat and current advisory review with denial evidence and no material open risk|A|
|V10|On-call lead|Inject lag, database outage and signature errors and retain sanitized alarm and recovery records|A|
|V12|Reliability lead|Interrupt tiers and workers and reconcile access, durable effects and balances after recovery|A|
|V14/V20|Design and accessibility QA|Complete route, theme, contrast, motion and keyboard comparison with reviewed exceptions and B16 matrix|A|
|V15/V21|CI maintainer|Pass hosted B17 checks from a clean checkout on the exact revision. Retain build, test, graph, checksum and inventory logs|A|
|V16/V17|Incident lead and second operator|Record consent, privilege and retention exercises. Sign clean-install and rollback walkthrough|A|
|V18|Independent engineering reviewer|Sign exact-tree assessment of obligations, provenance and residual risks|A|
|V23|Release manager|Verify signed artifact digests and independent build provenance. Retain approval, private deployment and rollback rehearsal logs|B|
|V24|Database custodian|Demonstrate production-equivalent recovery under independent key custody against approved objectives with grant, withdrawal and ledger reconciliation|B|
|V25|Identity operator|Provision trusted production gateway and prove phishing-resistant MFA, freshness, replay denial and separation of duties with sanitized results|B|
|V26|Provider owner|Run isolated GitHub sandbox installation, selected access, transfer, revocation, webhook and PR evidence checks|B|
|V27|Performance owner|Provide representative route and device histograms meeting D09, including p75 INP at most 200 ms|B|
|V28|Independent security, accessibility, privacy, operations and legal reviewers|Sign scoped assessments, retention and incident controls, jurisdictional permissions and finding closures|B|
|V29|Repository administrator|Show enforced reviews, protected checks and denial of unauthorized promotion|B|
|V30|On-call lead|Prove private probes and paging with acknowledgment and incident timeline|B|
|V33|Platform QA|Measure staging revocation within 60 seconds, foreground cost and denial behaviour with independent accounts|B|
|V31|Accessibility lead|Record physical Android and iOS touch and zoom results plus NVDA and VoiceOver task, speech and gesture results|C|
|V32|Browser QA|Sign supported stable-channel matrix with discrepancies and resolutions|C|
|V34|Capacity owner|Demonstrate production-scale peak load, failover and post-failure integrity with measured limits|C|
|V35|Business owner and counsel|Approve user terms, support, public claims, licensing, jurisdiction and business obligations with signed notices|C|
|V36|Release authority|Sign final evidence manifest and explicit launch decision for the exact digest|C|

V22 prohibits real transfers at every state. V37 retains escalation-only limits. Neither gate grants discretionary remediation powers.
