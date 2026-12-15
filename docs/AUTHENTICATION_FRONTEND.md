# Authentication frontend · F05

## Scope

The frontend demonstrates identity without proving it. Use fictional names and biographies. There are no password fields, OAuth redirects, verification emails, recovery links, security tokens, analytics or personal document uploads. All demonstrations use the current browser. This is unsuitable for sensitive data.

| Route | Behaviour |
| --- | --- |
| /auth/sign-in | GitHub preview, Ada and Lin fixtures, local registration entry and a development-only restricted scenario |
| /auth/sign-up | Fictional display name and username, then onboarding. A single studio slot prevents replacing an existing profile. |
| /auth/connect-github | Disconnected, connected, failed and cancelled states. A signed-out connection explicitly starts Ada. |
| /auth/recovery | Request, instructions, expired and retry previews without messaging or password changes |
| /auth/verify | Profile, demo status, illustrative email state, GitHub preview, repository, company and financial checks |
| /onboarding | Resume incomplete setup. Completed sessions see the completion screen. |
| /onboarding/complete | Completed accounts only. An incomplete session receives a continuation action. |
| /workspace | F01 application shell with workspace selection and preference previews |

Sign in is available in the public header and mobile navigation. The existing Get started action still opens public discovery. Session-aware header and workspace menus share one component. Sign out removes the session key, clears the guest scenario and replaces the location with sign in. Bookmarks, drafts and demo profiles survive. Browser history restoration and session storage events reload the page to re-evaluate the identity.

## Navigation and errors

Safe returns use a narrow allowlist of root, workspace, marketplace (optionally a recognized category), studio and canonical opportunity paths. Unknown destinations, nested auth routes, repeated return parameters, protocol-relative URLs and encoded path tricks fall back to /workspace. Complex marketplace filters are intentionally excluded from the return parameter. Existing direct marketplace links retain normal F03 parsing. Completion offers an explicit return link. Auth screens never navigate to arbitrary profile URLs.

A session can be loading, signed out, incomplete, active, expired, restricted or unreadable. The development workspace can simulate expiration. There is no security timeout. A malformed session can be reset separately from stored profiles. Storage disabled or exhausted can prevent starting or saving a demo. Unknown routes use Next's missing-page handling. The route group supplies a retry boundary.

## Presentation and review

Frame and Hero use shared branding and theme controls with a finite SVG branch reveal. Role cards and chips use pressed state. Stage changes focus the heading, errors are announced and motion respects the operating system preference. Check keyboard navigation, focus return, screen readers, zoom and touch behaviour manually before release.

Run the dev server and then `.\scripts\web.ps1 test:identity`. Chrome and axe run locally. PNG captures use frontend/coverage/f05-*. Set the process variable RECORD to 1 for optional Chrome screencast frames. The MP4 previews are encoded separately with FFmpeg. No artifact is part of the source tree.

Browser-local identity and authorization checks are not production security boundaries. The production build still offers fictional profiles. It hides development scenarios and rejects simulated claim mutations. Profile links render as text and reject control characters, malformed authorities, credentials, queries and fragments.

Automated checks cover Chrome with GPU disabled and selected axe scans. Other engines, real mobile devices, assistive technology, complete WCAG conformance and production performance under load remain unverified.

See [onboarding](ONBOARDING_WORKFLOW.md) and [identity boundaries](IDENTITY_AND_ACCESS_ARCHITECTURE.md).

## F06 navigation

The return allowlist includes canonical Hunter pages and constrained attempt paths. A signed-out direct visit uses the existing sign-in gate. Other active roles return to role selection. See [Hunter access](HUNTER_DASHBOARD.md).
