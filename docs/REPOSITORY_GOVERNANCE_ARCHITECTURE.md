# Repository governance · F08

## Sources and permission model

MaintainerService reads Governance, stores an account-specific analytics preference and forwards confirmed decisions to WorkflowService. The provider checks the captured identity and workflow storage before submitting. F05 derives the maintainer scope from completed active session, selected role and workspace grant. F04 rechecks active scope and write access. A separate provider-controlled assignment is essential. The mock grants both consent and review on its listed repositories only.

Ada has repo-101 through repo-105 and repo-108. Lin has repo-107. Studio has none. Fixed IDs map to catalog full names because the public projection omits GitHub IDs. No arbitrary URL, role, connection, bookmark or funding grants authority. Replace the name join with immutable, independently verified repository IDs in production. A multi-role author cannot provide independent review. An assigned funder with a conflict requires independent resolution. The simulation offers no delegation or override.

ManagedRepository, ManagedIssue and Review are projections over the catalog, F04 terms and participation log. F08 adds submitted Proposal snapshots and Decision records. Public issue discovery remains separate from the private inventory. Seven annotated catalog seats demonstrate evidence without adding capacity or claiming F06 archive ownership. Two Pending examples illustrate sponsor proposals. They cannot be used to fund another identity's draft.

## Consent

A development Funder can submit complete v1 terms at wizard step six on an eligible Required or Pending source without an existing request. The request snapshots the owner, issue and terms. The assigned independent reviewer can confirm Granted or Denied with a reason. Granted terms can be revoked before obligations exist. Pending, unknown and confirmed funding restrict withdrawal. Existing funded listings retain obligations and offer no destructive withdrawal. Funding checks the exact approved snapshot and owner independently. Legacy F04 discovery scenarios remain available. Resubmission, delegation, appeals and exceptional withdrawal effects are unresolved.

## Persistence and adapters

The existing mergebase.workflows.v1 log stores propose and decision events. Local replay derives session-independent scenario records and revalidates transitions. Consent and contribution updates roll back on failed writes. Dashboard preferences use mergebase.maintainer.v1.{fixture}. Reload other tabs after changes. Local storage and fixed clocks offer neither secure authorization nor transactional isolation. Use fictional feedback only.

A REST implementation needs authenticated sessions, resource-level access checks, immutable provider and revision IDs, conditional writes, server timestamps, idempotency, durable history and pagination. Technical evidence requires verified provider events. Future GitHub integration needs least-privilege installation permissions, validated webhook signatures, replay defenses and revocation handling. The preview neither installs an app nor collects credentials.

## Trust and reliability

Preserve unknown, unverified and verified catalog labels. T0 public discovery, T1 maintainer verification, T2 bounty enablement and T3 trusted partner are explanatory previews. No automatic mapping, promotion or score is assigned. The dashboard lists responsiveness, review quality, completion reliability, disputes and activity. It applies no new weights or sample thresholds. Reliability remains unrated pending evidence and F10.

## Finalization checks

Direct and service-level access use the same authorized repository projection. Lin has one repository and Studio has zero even after connection. Authorization fixtures are immutable. Public catalog snapshots are protected from mutation and retain stable identities for marketplace indexing. Decisions require the original captured role, session and unchanged workflow log. Switching away and back invalidates an open confirmation. Browser-local checks remain vulnerable to storage tampering and concurrent writers.

Changing deliverables, criteria, testing, documentation, exclusions, competition or solution after submitted consent blocks activation. The exact-match guard is conservative while the material-change and resubmission rules remain open. Active funds and unresolved funding attempts block revocation. No cancellation, refund or settlement reversal is inferred.

## F09 administration

Administrative review records preserve the permission directory and T0–T3 prerequisites. Catalog trust, repository assignment, verification and enablement remain independent. See [access](ADMINISTRATIVE_ACCESS_ARCHITECTURE.md).
