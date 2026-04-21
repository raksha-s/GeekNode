# GeekNode

> AI-powered UX simulation tool that predicts user behavior from design files (Figma, images, PDFs) before development.

Design-time user behavior simulator. Upload a flow (Figma, screenshots, or wireframes), pick personas, and see where users hesitate, drift, or drop off — before a single line of product code is written.

## Monorepo layout

| Path | Package | Purpose |
|---|---|---|
| `apps/geeknode/` | `@geeknode/app` | Vite 6 + React 19 product app |
| `packages/geeklego-ui/` | `@geeklego/ui` | Vendored design system (component library + tokens) |

## Requirements

- Node >= 20 (use `.nvmrc`)
- pnpm >= 9 (pinned to `9.15.0` via `packageManager`)

## Setup

```bash
pnpm install
cp .env.example .env.local   # then paste your ANTHROPIC_API_KEY
pnpm dev                      # app at http://localhost:5173
```

## Scripts (run from repo root)

```bash
pnpm dev         # Start the GeekNode app
pnpm build       # Build @geeklego/ui, then @geeknode/app
pnpm typecheck   # Type-check the app
pnpm lint        # Lint the app
pnpm storybook   # Storybook for @geeklego/ui
pnpm test        # Story-based tests in @geeklego/ui
```

## Docs

- `SIMIC_BUILD_BRIEF.md` — canonical build brief (phases 0→11)
- `DECISIONS.md` — locked architecture decisions and forced moves
- `BLOCKERS.md` — current blockers (if any)
- `CLAUDE.md` — project rules for Claude Code
- `packages/geeklego-ui/CLAUDE.md` — design-system component rules
