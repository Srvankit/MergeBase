# Frontend ownership

The root layout sets metadata and theme support. The homepage owns the public Shell with its optional auth slot. Application accepts caller-selected navigation, account actions, commands and notifications. Role configuration is presentation only. Enforce authorization independently in future services.

Development routes call notFound outside development. The preview feature supplies typed sample reads and isolated interactive examples. Keep feature fixtures out of shared components. UI primitives use native controls and Radix through local shadcn-style wrappers. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for the component map and testing expectations.

App Router owns pages and metadata. Prefer server rendering. Add small client islands for interactions. Use @/ for src imports. The layout shell owns shared framing. Reserve components/ui for shadcn primitives and components/shared for reusable compositions. Keep business decisions in features.

The home page calls features/preview.getPreview. Its default dependency implements PreviewService with a fixture from mocks. Introduce an HTTP provider under services/providers and map wire fields in services/adapters when the API exists. Replace the feature default and test both providers against the same contract. No request library is needed for static data.

Use types/domain.ts for draft read models, config for branding and environment, styles/globals.css for tokens and lib for small cross-feature utilities. Reserve hooks for shared client behaviour, constants for stable shared values and public for static assets. Keep numerical policy in versioned configuration. Add loading, empty, error and success handling when a provider introduces those outcomes.

PREVIEW_LABEL is optional public display copy read on the server during static generation. Never use it for secrets. Rebuild after changing it. Keep private credentials out of client imports and NEXT_PUBLIC variables.
