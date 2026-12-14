# Accepted F00 decisions

## Package boundary

Keep the lockfile and scripts under frontend. A root workspace manager adds little until another JavaScript package exists. This leaves the future Java build independent and requires running pnpm from frontend.

## Data boundary

Use a single injected read service instead of embedding fixtures in React or maintaining a mock HTTP server. This keeps local development lightweight. A later REST provider must handle validation and network failures. Domain types document shape only.

## Rendering and styling

Use static server components and system fonts to avoid runtime JavaScript for interactions and external font downloads. The installed system determines exact font metrics. Initialize shadcn manually with components.json, aliases, cn and Tailwind variables. Defer component generation and a full semantic palette to F01.

## Quality tools

Use ESLint 10 with direct Next core web vitals, React Hooks and TypeScript rules. The preset pulled three plugins with incompatible peer ranges and ESLint 9 was deprecated. Core syntax selectors check React attribute names, image alternatives, document language and click handlers on div and span elements. These checks require explicit attributes and cannot assess rendered semantics or keyboard behaviour. Revisit full JSX accessibility and import plugin coverage when compatible.

Use the Node test runner and loopback HTTP instead of a browser automation dependency. This verifies compiled HTML but leaves visual layout, keyboard behaviour and browser compatibility for later review.
