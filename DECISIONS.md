# DECISIONS.md

Locked architectural decisions and forced moves for GeekNode. Append new rows; never silently overwrite. Each entry has a date, decision, and rationale.

## Phase 0 — Project identity

| # | Decision | Rationale |
|---|---|---|
| D1 | Product name: **GeekNode** (was "SIMIC" in brief) | Raksha's choice, 2026-04-21 |
| D2 | Hosting: **Vercel** | Edge Functions give us safe server-side Claude calls + first-class Vite support |
| D3 | Repo: `raksha-s/GeekNode` (public GitHub) | Raksha owns the remote |
| D4 | `@geeklego/ui` consumption: **Option B — vendored as local workspace package** at `packages/geeklego-ui/` | Keeps GeekNode a single standalone repo, lets us patch the package.json without touching the upstream monorepo |

## Phase 1 — Forced moves from the brief

The brief specified a certain stack; the vendored `@geeklego/ui` package forces deviations. Each "F-row" is a required move, not a preference.

| # | Brief said | Reality | Reason |
|---|---|---|---|
| F1 | Vite 5 | **Vite 6.3** | `@geeklego/ui` peer deps require Vite 6; downgrading would break its Storybook/Vitest setup |
| F2 | Raw `:root { --var: ... }` CSS variables | **Tailwind v4 `@theme` directive** in a GeekNode theme overlay | `@geeklego/ui` uses `@theme` natively; mixing raw `:root` vars would bypass its tokens |
| F3 | Fonts via global CSS | **Bodoni Moda + General Sans added as new primitives** in `geeknode-theme.css`, overlaid on top of `@geeklego/ui/styles` | Keeps the vendored package untouched while giving GeekNode its own display/sans voice |
| F4 | Edge Functions under `apps/geeknode/api/**` | **Edge Functions under `/api/**` at repo root** | Vercel auto-detects Edge Functions only from `/api/` at the deployment root (where `vercel.json` lives). Subfolder `api/` is invisible to the platform without Root-Directory gymnastics that break the pnpm workspace. Trade-off: repo layout now splits "client at `apps/geeknode/src`" from "server at `/api`" — acceptable because the boundary is clearer, not worse. |
| F5 | Strict `noUnusedLocals` + `noUnusedParameters` on app code | **Off in `apps/geeknode/tsconfig.json`; ESLint's `@typescript-eslint/no-unused-vars` handles app-code hygiene instead** | `@geeklego/ui`'s own `tsconfig.json` intentionally omits these flags (its types/components are checked by Storybook + Vite, not `tsc --noEmit`). When our app imports from `@geeklego/ui`, tsc walks into those sources and flags pre-existing unused type/import declarations in vendored files we shouldn't casually edit. ESLint already enforces the same rule on *our* code with `argsIgnorePattern: "^_"`, so no real coverage is lost. |
| F6 | Storybook 8 in the GeekNode app | **Storybook 10** (`^10.2.19`) | `@geeklego/ui` ships on Storybook 10 with `@storybook/react-vite@^10`, `@storybook/addon-a11y@^10`, `@storybook/addon-docs@^10`, `@storybook/addon-vitest@^10`. Pinning the consuming app to Storybook 8 forces two parallel addon ecosystems and re-introduces peer-dep conflicts (the same class of pain that produced F1). Match `@geeklego/ui` at v10. |

## Phase 1 — Real architecture choices

| # | Decision | Rationale |
|---|---|---|
| Z1 | GeekNode product components follow the **5-file pattern** (Option Z): `.tsx`, `.types.ts`, `.stories.tsx`, `README.md`, `mock-data.json` | Consistency with `@geeklego/ui`. Raksha chose this over the simpler 3-file flat atomic pattern (Option Y) |
| Z2 | **Theme overlay pattern:** `apps/geeknode/src/design-system/geeknode-theme.css` imports `@geeklego/ui/styles` first, then declares its own primitives and re-declares semantic tokens to override | Never edit vendored package; clean layering matches the `geeklego-site` pattern |
| Z3 | Anthropic SDK is **server-side only** via Vercel Edge Functions at `/api/**/*.ts` (repo root, see F4) | API key must never reach the browser; Edge runtime is fast + cheap |
| Z4 | Icons: **lucide-react exclusively** | Already in `@geeklego/ui`; one icon library avoids drift |

## Dependency adds

All dependency additions must be logged here with a one-line reason before installation. Format:

| Date | Package | Where | Reason |
|---|---|---|---|
| 2026-04-21 | `@anthropic-ai/sdk` | `apps/geeknode` | Server-side Claude calls from Edge Functions |
| 2026-04-21 | `@xyflow/react` | `apps/geeknode` | Graph canvas for the simulation view |
| 2026-04-21 | `zustand`, `immer` | `apps/geeknode` | App state + dirty tracking |
| 2026-04-21 | `@tanstack/react-router` | `apps/geeknode` | File-based routing |
| 2026-04-21 | `react-hook-form`, `zod`, `@hookform/resolvers` | `apps/geeknode` | Forms + schema validation |
| 2026-04-21 | `framer-motion` | `apps/geeknode` | Motion (used sparingly) |
| 2026-04-21 | `react-dropzone` | `apps/geeknode` | File upload UX |
| 2026-04-21 | `pdfjs-dist` | `apps/geeknode` | Parsing uploaded PDFs |
| 2026-04-21 | `html-to-image` | `apps/geeknode` | Export graph as image |
| 2026-04-21 | `react-resizable-panels` | `apps/geeknode` | Split-pane layout |
| 2026-04-22 | `globals` | `apps/geeknode` (devDep) | Required by the flat `eslint.config.js` scaffolded in Phase 1 but never installed as a direct dep. Fix for `ERR_MODULE_NOT_FOUND` when running `pnpm lint`. |
| 2026-04-22 | `storybook`, `@storybook/react-vite`, `@storybook/addon-a11y`, `@storybook/addon-docs` | `apps/geeknode` (devDeps) | Phase 3 — Storybook infrastructure for atom + molecule stories. Pinned to v10 to match `@geeklego/ui` (see F6). Vitest browser-mode integration deferred until we need it. |
