# GeekNode

> AI-powered UX behaviour simulator. Drop in a product brief, get four scenario flows (best / expected / worst / new) with predicted drop-off, friction, and conversion — before a single line of product code is written.

**Live (private preview):** https://geek-node-geeknode.vercel.app — password-gated.

## What it is

GeekNode is a design-time tool for UX/Product designers. You write a one-paragraph brief, optionally upload reference files (PDFs, screenshots), pick regions and personas, and the app calls Claude to generate four divergent user-flow scenarios as branching graphs. You can iteratively refine via chat and export the result as a PDF.

## Monorepo layout

| Path | Package | Purpose |
|---|---|---|
| `apps/geeknode/` | `@geeknode/app` | Vite 6 + React 19 product app |
| `packages/geeklego-ui/` | `@geeklego/ui` | Vendored design system (component library + tokens) |
| `api/` | — | Vercel Edge Functions (`/api/analyze`, `/api/chat`, `/api/simulate`, `/api/health`) |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Browser (apps/geeknode/src)                                │
│  • TanStack Router (file-based)                             │
│  • Zustand stores                                           │
│  • @xyflow/react for graphs                                 │
│  • lib/api/client.ts → authedFetch (x-gn-password header)   │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS, same origin
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Vercel Edge Functions (/api at repo root)                  │
│  • requireAuth() gate on every cost-bearing handler         │
│  • /api/analyze   → Claude (brief → project name + types)   │
│  • /api/simulate  → Claude (brief → 4 scenario graphs)      │
│  • /api/chat      → Claude SSE stream (refinement chat)     │
│  • /api/health    → unauthed liveness check                 │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
                Anthropic API (claude-sonnet-4-5)
```

The Anthropic SDK is **server-side only**. The browser never sees the API key. All AI calls go through Edge Functions that read `ANTHROPIC_API_KEY` from the Vercel environment.

## Requirements

- Node >= 20 (use `.nvmrc`)
- pnpm >= 9 (pinned to `9.15.0`)
- A Vercel account (for `vercel dev` and deployment)
- An Anthropic API key with prepaid credit

## Local setup

```bash
pnpm install
cp .env.example .env
# Edit .env and set:
#   ANTHROPIC_API_KEY=sk-ant-...
#   ANTHROPIC_MODEL=claude-sonnet-4-5   # default
#   SITE_PASSWORD=<your-shared-access-password>
```

### Two ways to run locally

**A. UI-only (mocks, no real Claude calls)**
```bash
pnpm dev          # http://localhost:5173
```
Faster startup. The API client falls back to legacy mocks silently when `/api/*` is unreachable.

**B. Full stack with Edge Functions**
```bash
vercel dev        # http://localhost:3000
```
Runs the SPA *and* the Edge Functions. Use this for any work that touches `/api/**` or the password gate. Hot-reloads on save.

> Use `.env`, **not** `.env.local`. The Vercel CLI overwrites `.env.local` on every `vercel pull`.

## Scripts (from repo root)

```bash
pnpm dev         # SPA dev server (Vite, no API)
pnpm build       # Build @geeklego/ui, then @geeknode/app
pnpm typecheck   # Type-check the app
pnpm lint        # ESLint on the app
pnpm storybook   # Storybook for @geeklego/ui
pnpm test        # Story-based tests in @geeklego/ui
```

## Deployment

Production deploys are gated on Vercel and triggered by pushes to `main` (auto) or manually:

```bash
vercel --prod
```

### Required Vercel environment variables

Configure at https://vercel.com/raksha-s-projects-6b05a2e1/geek-node-geeknode/settings/environment-variables — all three should be set for **Production + Preview**, not Development:

| Var | What | How to rotate |
|---|---|---|
| `ANTHROPIC_API_KEY` | Anthropic key with prepaid credit | Create new key in Anthropic console → update here → redeploy |
| `ANTHROPIC_MODEL` | Model id (default `claude-sonnet-4-5`) | Edit + redeploy |
| `SITE_PASSWORD` | Shared password for the access gate | Edit + redeploy. Anyone using the old password gets a 401 on next API call and is bounced to `/login`. |

After changing any env var, **redeploy** — Vercel only reads env on a new deploy. Either push a commit, or click "Redeploy" on the latest deployment in the dashboard.

## Access control

The site is publicly reachable but the cost surface (any handler that calls Claude) is gated by `SITE_PASSWORD`:

- `/login` route: tiny form, password stored in `localStorage`.
- `lib/api/auth.ts`: every API call goes through `authedFetch()`, which adds `x-gn-password` and clears + redirects on `401`.
- `api/_shared/auth.ts`: `requireAuth()` runs at the top of `/api/analyze`, `/api/chat`, `/api/simulate`. Constant-time compare against `process.env.SITE_PASSWORD`. Fails closed if the env var is unset (503).
- Per-IP rate limit on `/api/simulate`: 30 calls/hour as a hygiene backstop.
- `robots.txt` and `<meta name="robots" content="noindex,nofollow">` keep the URL out of search engines.

**Backstop you must keep enabled:** an [Anthropic spending cap](https://console.anthropic.com/settings/limits). The password gate stops casual abuse; the spending cap is what bounds worst-case loss if the password leaks.

## Docs

- [`SIMIC_BUILD_BRIEF.md`](SIMIC_BUILD_BRIEF.md) — canonical build brief (phases 0→11)
- [`DECISIONS.md`](DECISIONS.md) — locked architecture decisions and forced moves
- [`BLOCKERS.md`](BLOCKERS.md) — current blockers (if any)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — dev workflow, code standards, PR rules
- [`docs/runbook-for-designers.md`](docs/runbook-for-designers.md) — non-dev guide to using and updating the site
- [`CLAUDE.md`](CLAUDE.md) — project rules for Claude Code
- [`packages/geeklego-ui/CLAUDE.md`](packages/geeklego-ui/CLAUDE.md) — design-system component rules
