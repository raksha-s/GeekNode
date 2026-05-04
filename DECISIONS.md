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
| F7 | `react-resizable-panels` latest (4.x) | **`react-resizable-panels@^2.1.9`** | Brought in for the workspace 3-panel split (Phase 7a). 2.1.7 crashes on React 19's `useId` (known issue, fixed in 2.1.8+). 4.x is a complete API rewrite that removes `PanelGroup` / `PanelResizeHandle` / `order` — would force a wholesale rewrite of `ProjectWorkspace.tsx`. `^2.1.9` is the only line that's React-19-stable AND keeps the documented compositional API. Revisit only if 4.x ships a back-compat shim. |
| F8 | (attempted) Swap Anthropic → Google Gemini for free-tier inference | **Reverted to Anthropic** | Phase 8 attempted swap because Raksha hit Anthropic's $0-balance wall. Gemini 2.0 Flash *does* have a free tier — but only on Google projects without billing attached. Raksha's Google account has billing on all projects, so her free-tier quota came back as `limit: 0` (RESOURCE_EXHAUSTED). Both vendors thus required payment for her account. She chose to add prepaid Anthropic credit (≈$5, no auto-reload) and reverted to Claude. Code change: re-pinned `_shared/anthropic.ts` to `@anthropic-ai/sdk`, kept `@google/genai` installed but unused (cheap to remove later if confirmed unneeded). Default model raised to `claude-sonnet-4-5` (cheaper than Opus, plenty for this use case). |
| F9 | `runtime: "edge"` on all `/api/**` handlers + Web-Standard `(req: Request) => Response` | **Node serverless `(req: VercelRequest, res: VercelResponse)` + `maxDuration: 60`** | Phase 11 deploy verification — `/api/simulate` returned 504 in production. Sonnet generating 4 scenario graphs at `max_tokens: 8192` against a forced JSON tool routinely exceeded the 25s Edge timeout on Hobby. First attempt was to keep Web-Standard handlers and just swap the runtime config — but Vercel CLI 52's Node runtime doesn't auto-detect Web-Standard handlers; every invocation crashed with `req.headers.get is not a function`. Brief Haiku band-aid (kept Edge, switched default model) still timed out — even Haiku at 8192 tokens exceeded 25s. Final fix: full conversion to `(req, res)` shape using `@vercel/node` types, with helpers (`jsonResponse`, `errorResponse`, `readJson`, `requireAuth`, `checkRateLimit`) refactored to take `VercelResponse` and return `boolean` / `void` instead of `Response`. Sonnet restored as default; 60s budget gives ~2× safety margin. Edge runtime gave us nothing here anyway — every request hits Anthropic, so latency was network-bound on the model call, never on function spin-up. |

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
| 2026-04-29 | `@google/genai` | `apps/geeknode` | Phase 8 — replaces `@anthropic-ai/sdk` for the edge functions (see F8). Lives in `apps/geeknode` deps so `/api/**` resolves it via the workspace tsconfig path mapping. |
| 2026-05-02 | `dagre`, `@types/dagre` | `apps/geeknode` | Phase 8 polish — auto-layout for API-generated scenario graphs. Claude returns sensible coords but ~200px x-increments collide with ~200px node card widths (visible overlap in branches). Dagre runs in `normaliseScenarios()` to compute deterministic LR positions; model-supplied coords are discarded. Tiny library (~30KB), no runtime deps. |
| 2026-05-02 | **REMOVED** `@google/genai` | `apps/geeknode` | F8 was reverted on 2026-04-29 (kept the dep installed but unused). Confirmed zero references across `api/**`, `apps/geeknode/src/**`, and shared types — safely removed from `package.json`. Anthropic SDK remains the sole inference path. |
| 2026-04-24 | `@tanstack/router-plugin`, `@tanstack/router-devtools` | `apps/geeknode` (devDeps) | Phase 4 — file-based routing requires the Vite plugin for `routeTree.gen.ts` generation; devtools used behind a dev-only flag. |
| 2026-05-02 | `jspdf` | `apps/geeknode` | Phase 9 — Raksha asked for PDF export instead of PNG. `jspdf` (~150KB gz) wraps a captured graph page + dedicated insights report page into one downloadable PDF. Used together with the existing `html-to-image` for raster capture. |
| 2026-05-03 | `@axe-core/react` | `apps/geeknode` (devDep) | Phase 10 — runtime a11y auditor. Loaded only in dev (`import.meta.env.DEV`); reports serious+critical violations to the browser console while iterating. Zero impact on production bundle. |
| 2026-05-03 | `@anthropic-ai/sdk`, `zod` | **root** (hoisted) | Phase 11 — Vercel Edge Functions live at `/api/**` (root, per F4) but their deps were only declared in `apps/geeknode/package.json`. Vercel's Edge bundler couldn't resolve them across the workspace boundary (`deploy_failed: referencing unsupported modules`). Hoisted to root `package.json` as runtime dependencies so the Edge bundler resolves them locally. App still resolves the same versions through the workspace. |
