# Settings Centre · F13

| Route | Function |
| --- | --- |
| /workspace/settings | Current account, unread link and settings directory |
| /workspace/settings/account | Name, handle, headline, biography, technical interests, selected workspace and existing weekly preview |
| /workspace/settings/profile | Current profile and links to existing editing surfaces |
| /workspace/settings/appearance | Device theme and scoped marketplace layout |
| /workspace/settings/accessibility | Reduce workspace CSS motion |
| /workspace/settings/notifications | Optional and operational inbox categories |
| /workspace/settings/communication | Channel, digest and quiet-hour preferences |
| /workspace/settings/privacy | Independent Hunter publication and recruiter controls |
| /workspace/settings/connections | Simulated GitHub association |
| /workspace/settings/security | Current simulation status and recovery path |
| /workspace/settings/sessions | Current local session and sign-out |
| /workspace/settings/data | Read-only profile export and deletion information |

The shared Application navigation, account menu, command palette, theme picker and notification bell remain canonical. Loading, missing-section, unauthorized and storage-error views avoid revealing profile data before session resolution. The account form validates F05 fields and confirms edits. Privacy saves use ProfileService.owner and save, including stale revision protection. Editing is restricted to the active Hunter. The existing /workspace/hunter/profile/privacy and /workspace/hunter/interests routes remain available.

Changed form values trigger protection for intercepted links and browser unload where supported. This does not guarantee interception of every browser history or scripted transition. Dialogs use the existing Radix primitives. Responsive cards, native inputs, keyboard focus, text indicators and reduced-motion styles support desktop and mobile use. Automated scans cannot establish complete WCAG conformance or assistive-technology compatibility.

See [synchronization](ACCOUNT_PREFERENCES_AND_SYNCHRONIZATION.md) and [previews](COMMUNICATION_AND_DATA_CONTROL_PREVIEWS.md).