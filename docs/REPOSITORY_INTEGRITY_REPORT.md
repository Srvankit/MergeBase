# F16 repository integrity · 18 December 2026

Initial porcelain v2 on feature/f16-engineering-security-audit was empty at 425a0cbf07f5a717ede0a73ef58bae33a94de8e8, +0/-0 upstream. Local and tracking develop matched. Local main remains at 4032b89, behind origin/main by 47. Tracking main (0ed336e) has 18 extra commits relative to HEAD, zero exclusive to HEAD and identical tree content. These are local tracking observations without fetching.

PR #16 (930a942) matches 57a5742 exactly. PR #17 and #18 follow it. The develop merges 84c8026, d07dd90, 8e111df and 425a0cb carry Company, Notifications, Integration and Visual respectively. HEAD matches 157e98d across the entire tree. Each of the [16 non-merge milestones](CUMULATIVE_MILESTONE_VERIFICATION.md) passed git merge-base --is-ancestor against HEAD. No deletion in the HEAD path history scan. Later changes extend the same workflow provider, identity scopes and shared shell. The F12–14 contracts, notification fixture and integration replay are present and exercised.

backup/f15-recovery still points to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. Comparing it to HEAD gives only README, CHANGELOG, DEVELOPMENT_STATUS and the F15 report (+44/-10). Full fsck with dangling output suppressed found no errors. No merge, sequencer, rebase or cherry-pick state. No initial untracked files or ignored paths within src, tests or docs. A broad ignored scan encountered Windows long paths under the excluded pnpm store. Store contents are outside the source verification. No branch operations performed.

## F16 local checkpoint

Product-owner accepted and finalized locally within the frontend simulation scope. The 19-file change set retains all F00–F15 ancestors and leaves frontend/src, package manifests, lockfile and backup/f15-recovery unchanged.
