# Security prerequisites for real integration

|Server owner|Required rule and acceptance evidence|
|---|---|
|Identity|Bind immutable provider IDs to authenticated users, rotate and revoke secure sessions, protect state changes against CSRF, rate-limit and test stale or suspended access. Separate operator identity, MFA freshness and least privilege.|
|Authorization|Deny by default on every read, command, notification destination and export. Re-evaluate account, tenant, repository, ownership, consent and conflict checks. Exercise wrong-owner and revoked grants directly.|
|Workflow|Enforce [versioned business rules](BUSINESS_RULES.md) in transactions. Bind specification and repository evidence to attempts. Serialize active bounty uniqueness, capacity, queue order and 24-hour offer expiry using authoritative time. Keep review, winner and settlement independent.|
|Finance|Use integer currency amounts and immutable fee versions. Validate signed provider events, enforce idempotency and one settlement per bounty, reconcile pending and unknown outcomes before retries. Append compensations, preserve refund stages and test concurrent duplicate delivery. Require legal and payment approval.|
|Privacy|Minimize account fields and recipient projections. Separate publication and recruiter consent, invalidate derived views on revocation, define export retention and deletion. Never infer professional reputation from training.|
|Platform|Reject client-issued authority, validate schemas and origins, prevent replay, protect secrets, encrypt transport and stored sensitive data, test migration and restore. Maintain independent tamper-evident audit with redaction and incident response.|

These are future gates. No backend, credential exchange or real transfer was implemented.
