# Adaptive onboarding · F05

## Ordered requirements

The provider validates progress on save and restore. The current stage comes from the stored profile. URL parameters do not select a stage. The sequence contains eight shared stages and one per selected role. Completion is a separate route.

1. Choose objectives. The role picker highlights matches using a static mapping.
2. Select one or more role interests. The first becomes the initial workspace preference.
3. Connect, cancel, disconnect or skip the fictional GitHub preview.
4. Set up a fictional profile and select experience and contribution interests.
5. Choose 1–12 self-reported skills. Search groups reuse all existing marketplace technologies. Suggestions use other skills in selected groups.
6. Answer the selected role questions in canonical order.
7. Choose the preferred workspace, theme, marketplace view and optional visibility, discovery and notification previews.
8. Review the summary and revisit any stage before finishing.

## Role adaptations

| Role | Preferences and guidance |
| --- | --- |
| Hunter | Difficulty and learning style, competition, claim limits and acceptance rules |
| Funder | Funding goal, project category, individual or organization and funding pattern. Consent and confirmed funding remain mandatory. |
| Maintainer | Management focus, category and review style. Connection cannot approve a repository. |
| Learner | Learning goal and practice focus. Practice remains unpaid and unscored. |
| Company | Fictional organization, discovery goals and hiring interests. Discovery remains opt-in. |

Shared skills, interests and experience are collected once. Roles only tailor the preview. They do not change reputation, ownership, verification, claim limits or financial authority. The workspace shows the first goal and builds a query from the active role, first supported marketplace technology and optional Hunter difficulty. Unsupported skills are retained on the profile.

## Implementation choices

A valid demo display name has 2–50 characters. A username begins with a lowercase letter and permits lowercase letters, digits and hyphens over 3–24 characters. The optional headline, biography and HTTPS link are limited to 80, 240 and 180 characters. Links cannot contain credentials, whitespace, queries or fragments and are rendered as text. Company names use 2–60 characters. These are UI demonstration choices pending product review.

The twelve-skill cap, one local registration slot per browser and field limits are provisional frontend choices. They do not establish permanent business rules.

Changes debounce for 320 ms. Pending saves are discarded on account transition, expiry or logout. Navigation saves immediately. Invalid profiles are rejected. Refresh can lose an unfinished edit during the debounce window. The service resumes at the earliest missing prerequisite when possible. Malformed profiles fall back to a clean fixture. Review acknowledgement is required before a normal session reaches completion. Completing setup grants no new capabilities.

Earnings are private. Notification, profile visibility and recruitment discovery toggles default off, store preferences only and cause no external activity. Theme is device-wide through next-themes. Layout and bookmarks use the scoped F03 adapter. Role changes preserve the immutable user ID. Full settings, dashboards, learning and recruitment remain future work.

## F06 workspace entry

Completing setup with Hunter active exposes the dashboard through /workspace. Technology, difficulty and interests influence discovery only. New registrations start with empty work and earnings. Switching roles does not add any capability.

## F07 Funder dashboard

Select Funder during setup or activate it in the workspace when enabled. Open Funder dashboard leads to /workspace/funder. Changing roles invalidates the previous board's service context.

## F11 learning and practice

Learner objectives and practice focus now inform path suggestions. Selecting Learner enables the dedicated dashboard after setup and role activation. The same account can switch to Hunter to manage learning disclosure.
