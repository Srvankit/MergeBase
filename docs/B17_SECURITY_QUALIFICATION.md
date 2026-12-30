# B17 security and provider evidence map

Use [approved threat register](B17_RELEASE_ARCHITECTURE.md), [custody and provisioning checklist](B17_EXTERNAL_PREREQUISITES.md) and [deployment inputs](B17_DEPLOYMENT_GUIDE.md). All authentication, provider and financial actions in qualification use controlled fixtures. No production assurance or penetration testing claim.

|Surface|Reproducible controlled evidence|Unresolved gate|
|---|---|---|
|OAuth, session, CSRF|ProviderTest and IdentityIT expiryDenialMalformedAndUnknownOutcome, replayPermissionAndAccountIsolation and concurrent session tests, production Chrome callback and rotation|Register exact callback per environment and verify real provider redirect, denial, stale state and logout|
|MFA and staff|GatewayConfigTest and OperatorIT concurrentAuthenticationAndReplay, noCredentialEchoOrPrivilegeFromClaims, expiryAndRejectedActivity and transportAndAdministrationDenials|Independent issuer, real MFA enrollment and revocation, trusted network, decision bridge|
|Repository and webhook|IdentityIT installationAuthorityAndRollback, staleSynchronizationCannotReviveGrant, interruptedEvidence and transferBlocksReview, GitHubAppTest, trusted delivery receipts and duplicate conflict cases|Separate B05 and B11 grants, sandbox rate and replay evidence|
|Money and command recovery|SimulatedProviderTest, PayoutSimulationTest, IdentityIT contradictoryMovementUnderQuarantine, delayedConfirmationQuarantine, fundingAuthorization and fundingAuthorityLoss|No real activation. Require independent escalation and sign-off for held cases|
|Tenant, privacy and projections|IdentityIT notificationBulkReplayAndPrivacy and lifecycleBlocksReplayAndPublication, J10–14|Actual consent, retention and disclosure review|
|Transport and inputs|b16-boundary and b16-https check CSP-related boundary controls, allowed routes, secure cookies, denial and multiple headers. Historical smoke checks Next CSP. b17-release binds realm, trusted build and private upstream|External reverse proxy sanitization, per-principal limits, script policy review and real certificate chain|

Release guard rejects missing configuration before migration or runtime opens the database. Both tests and gateway pin parser use controlled keys. Valid syntax alone does not verify credential provenance. Enforce external custody and isolated deployment approval. Keep incoming decision headers untrusted. No generic browser-to-provider proxy. Do not let public ingress reach actuator or the simulator. Use bounded body sizes, operation allowlists, strict input validation and provider URL pinning. Independent review still required for abuse controls, dependency triage, XSS and SSRF protections.

## Findings

- B17-01 P1, deployment bootstrap. V0001 permits only historical names. Immutable SQL preserved. Owner approved a one-use isolated rename. Verify through V05 and retain separate deployed V24.
- B17-02 P1, configuration. Prior participant and staff origin checks and the JDBC composition admitted loopback only. Separate validated runtime paths, fixed peer and build origin checks added. Local TLS tests and ReleaseTest cover rejection. Actual deployment remains gated.
- B17-03 P2, implementation regression. Shared cross-domain origin helper caused ArchitectureTest cycle failure. Removed domain-to-foundation calls. Repeat passed without weakening the rule.
- B17-04 P2, implementation regression. Missing deployment domain surfaced a different exception from the neutral identity error. Restored ProviderTest behavior. Maven package passed 67 tests after correction.
- B17-05 P2, ambiguous request metadata. Reject duplicate Host and Cookie fields and strip untrusted forwarded metadata in deployed composition. Keep CP9 response cookie conflict rejection. Require upstream integration tests before promotion.

## B17-06 financial lock inversion

The WebKit 503 evidenced a concurrency defect during simulated dispatch. See the [transaction graph](B17_RELEASE_ARCHITECTURE.md#financial-transaction-lock-order). V0026 adds ordered shared account locks without adding authority. Current eligibility, active role, repository continuity, consent, dispute, quarantine, independent winner and settlement checks still apply. A failed worker dispatch is distinct from an unknown provider outcome. Never redispatch based solely on HTTP failure. Compare original command, audit and delivery evidence. A fresh test actor cannot resolve an earlier financial obligation.

The focused regression simulates failure inside the dispatch audit before I/O. PostgreSQL rolls back the dispatch update. The command receipt is retained, subsequent controlled dispatch returns gross 2756 once and the same key retrieves the same funding identity. Duplicate authenticated confirmation produces one activation and three balanced journals. The additional fixture query counts persisted dispatch audit rows, restricted to isolated test composition. Existing independent authority and negative financial tests remain mandatory.

## Final local V11 evidence

The V11 harness used local browser contexts, process-scoped configuration and existing trusted loopback HTTPS. Only timing and resource summaries and public visual comparisons are reported. Local captures stay outside the candidate. The Chrome secure cookie realm test passed again. Authentication, authorization, V0026 financial lock order and simulated processing are unchanged. Independent review remains required.
