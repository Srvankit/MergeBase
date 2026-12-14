# MergeBase engineering rules

## PERMANENT AGENT INSTRUCTIONS

These instructions apply throughout the repository. See docs/BUSINESS_RULES.md for mandatory invariants and DEVELOPMENT_STATUS.md for the active milestone.

- Read AGENTS.md and relevant project documentation before implementation.
- Inspect existing code before modifying it.
- Preserve approved architecture and business rules.
- Follow feature-oriented modular architecture.
- Use strict TypeScript and meaningful domain types.
- Separate presentation, business logic and data access.
- Never scatter mock data throughout UI components.
- Access application data through typed service contracts.
- Centralize branding, configuration and design tokens.
- Avoid duplicated components and unnecessary abstractions.
- Prefer server components where appropriate.
- Use client components only when interactivity requires them.
- Maintain accessibility and responsive behaviour.
- Never hardcode credentials or secrets.
- Never expose sensitive environment variables to the browser.
- Never represent mock payments, authentication or GitHub verification as real.
- Never silently change approved product requirements.
- Never introduce unrelated features or dependencies.
- Avoid incomplete implementations disguised as working functionality.
- Use consistent loading, error, empty and success states.
- Document significant architecture decisions.
- Update DEVELOPMENT_STATUS.md after every milestone.
- Run relevant lint, type-check, test and build commands.
- Report failures, blockers and limitations accurately.
- Never enable real-money transactions without explicit authorization.
- Never perform destructive filesystem or Git operations without authorization.
- Never commit secrets.
- Never push code to remote repositories without authorization.
- Never proceed beyond the currently assigned milestone without explicit instruction.
