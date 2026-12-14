# Development status · 2026-12-14

## F00 complete

All listed F00 acceptance criteria passed. Git was initialized in an empty workspace. The repository structure, installed frontend, strict compiler settings, aliases, manual shadcn setup, centralized branding and tokens, temporary shell, initial domain types, mock service, environment example, instructions and eight reference documents are in place. No product workflows, backend, database or infrastructure services were initialized.

## Verification

Windows PowerShell with Git 2.51.0.windows.1, bundled Node 24.22.1 and pnpm 11.25.0.

| Check | Observed result |
| --- | --- |
| Dependency install and pnpm peers check | Passed, no peer issues |
| pnpm format and format:check | Passed, including a repeat check after dev startup |
| pnpm lint | Passed with zero warnings allowed |
| pnpm typecheck | Route generation and strict tsc passed |
| pnpm build | Next 16.5.1 generated static home and default missing-page routes |
| pnpm test | One production HTTP smoke test passed, zero failures |
| pnpm dev | HTTP 200 at http://127.0.0.1:3000/ with the configured headline |
| Git | Environment files ignored, example visible, initial local snapshot reviewed |

## Final F00 audit

- Reviewed feature boundaries, the preview fixture, domain models and reserved directories. Retained the framework-generated frontend instructions and documented placeholders.
- Offline frozen installation with --ignore-scripts passed. All 262 package resolutions carry SHA-512 integrity values. pnpm reported no peer issues or modified store packages. Installed manifests showed no install hooks and the production build required no manual dependency steps on this Windows host.
- Repeated formatting, zero-warning lint, strict type checking, production build and HTTP smoke test passed (1/1). An invalid TSX probe triggered React Hooks, TypeScript, Next.js and targeted JSX accessibility diagnostics. Full browser accessibility testing remains open.
- Verified launcher version output, PATH and location restoration. Simulated missing Node and pnpm files each produced a recovery message and exit code 1. See README for runtime portability.
- Checked ignore behaviour for credentials, caches, build outputs, environment files and dependencies. Reviewed the initial staged paths and scanned staged text for credential patterns.

## Limitations and pending work

No outstanding F00 blockers. Node and pnpm were absent from PATH. Use the README helper while the local Codex runtime remains available. The HTTP checks did not exercise browser visuals or accessibility. Next dev generated frontend/AGENTS.md in addition to the permanent root rules. The service uses local development metadata only. No real integrations or money movement are enabled.

Next is F01, premium design system and application layout, pending explicit authorization. See docs/API_CONTRACTS.md for unresolved integration decisions and docs/ARCHITECTURE.md for external launch blockers.
