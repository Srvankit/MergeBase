# MergeBase frontend threat model

Protect account and repository identities, drafts, submissions, consent, private histories, recruiter visibility, journals and administrative decisions. Actors include guests, participants switching roles, reviewers, recruiters, operators, other tabs, local device users and third-party code. Data crosses URL, document, storage, typed provider and export boundaries. The browser currently controls every one of these.

|Risk and entry|Observed safeguard|Residual exposure and required authority|
|---|---|---|
|Impersonation via account selection or stale session|identity capture, expiry and status checks|A local user controls time and storage. Server must authenticate and revoke sessions.|
|Cross-account reads via IDs or inbox links|owner scopes and fresh recipient projections|Local data remains inspectable. Filter every read and export on server.|
|Cross-company or repository commands|membership, grant and current role checks|Mock directories can be altered. Resolve live membership and immutable repository IDs per operation.|
|Operator escalation|separate challenge, grant and development gate|No genuine MFA. Isolate privileged sessions and require step-up with independent audit.|
|Funding manipulation and duplicate commands|minor units, workflow replay, explicit SET-901 guard|Concurrent clients can diverge. Require atomic uniqueness, trusted receipts and reconciliation.|
|Damaged records or reordered events|version and replay checks, protected writes on damaged workflow|Valid-looking forged records can pass. Validate provenance and migrate transactionally.|
|Markup injection, malicious returns and framing|text rendering, safeReturn lists, link validation and F16 headers|Script sources unrestricted by this CSP. Validate rich content, enforce reviewed origins and test script policy before deployment.|
|Recruitment disclosure or leaked snapshots|explicit opt-ins and current visibility checks|Exports survive withdrawal. Recheck access, minimize fields and govern retention.|
|Package compromise or embedded credentials|lockfile, peer check, advisory and signature-pattern scans|Unknown issues and opaque secrets may escape. Recheck in CI and keep secrets server-only.|

See [findings](SECURITY_FINDINGS_REGISTER.md) for severity. These scenarios describe design risk, without assuming a live payment provider or remote adversary was tested.
