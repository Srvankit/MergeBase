# Learner workspace

Complete onboarding with Learner and Hunter selected. Use /workspace to activate Learner and open the dashboard. The header, compact account menu, commands, responsive sidebar and theme picker reuse Application.

All routes below are relative to /workspace/learner.

| Suffix | Function |
| --- | --- |
| / | Overview, next steps, readiness and learning history |
| /continue | Resume the first incomplete step in the suggested path |
| /paths and /paths/open | Catalogue and enrollment |
| /modules/open-1 and /lessons/open-1-1 | Module and reader |
| /practice and /practice/practice-2 | Exercises, participation and private responses |
| /assessments and /assessments/open-1 | Attempt history and module check |
| /results/[attemptRef] | Account-scoped completed attempt |
| /progress | UTC activity, required steps, outcomes and attempt history |
| /skills and /readiness | Topic connections and evidence gaps |
| /achievements | Provisional learning collection |
| /saved | Saved paths, modules, lessons and shared practice bookmarks |

Public reading never creates progress. An active, onboarded account with the workspace grant and Learner role must authorize learning commands. The service captures the session and compares the stored revision before mutations. Role changes preserve account ownership and invalidate old commands. Inactive, restricted and expired accounts cannot mutate learning. A Hunter can view their own summary and choose publication under /workspace/hunter/profile/privacy.

The local key is mergebase.learning.v1.<immutable account id>. Each event contains a subject, immutable sequence reference, content edition, UTC instant and typed action. Ordered replay checks account, order, time, version, identifiers and payloads. Unsupported editions remain visible as archived entries and do not count. Invalid records block updates and public learning projection. Recover the original browser data and reload. No automatic deletion or migration occurs. A two-million-character input guard bounds local log size. Quota failure, clock rollback or stale state may require recovery. The local compare-before-write check is not an atomic multi-tab transaction.

Learning bookmarks are reversible actions. Practice uses the same account library as F03. The provider never imports guest saves. No public assessment answers, practice content or private drafts are included in sharing.
## Final access and persistence checks

The return allowlist accepts internal learning routes and rejects unsafe schemes, encoded redirects and unsupported routes. After sign-in or onboarding an active Learner grant and matching subject are checked before resuming a private result. Unsupported returns fall back to /workspace. A direct request to another account's result receives the unavailable state. A restricted or expired session cannot enter the workspace.

Replay validates prior state and the proposed log. The provider compares the current value before writing and rechecks the stored revision and session afterward. A detected replacement requires reload. This avoids reporting a stale successful view but cannot roll back a race or provide a transactional lock. No duplicate reconstruction of the just-validated state is needed to return the updated view.
