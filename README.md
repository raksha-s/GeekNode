# GeekNode

> A design-time UX behaviour simulator. Describe a product flow, add reference screens, choose your audience, and get a branching user-journey graph with predicted drop-off, friction and conversion, before any product code is written.

![React 19](https://img.shields.io/badge/React-19-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6) ![Vite 6](https://img.shields.io/badge/Vite-6-646cff) ![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![Claude API](https://img.shields.io/badge/AI-Claude-d97757)

**Live demo (password-gated):** https://geek-node-geeknode.vercel.app

![GeekNode dashboard with four sample projects](docs/screenshots/dashboard.png)

## The problem

Designers usually learn where users struggle only after a flow has shipped. GeekNode gives an early, discussable hypothesis: where people might hesitate, hit friction or leave, across a best, expected, worst and new-user scenario.

## How it works

| Step | What you do |
|---|---|
| 1. Project details | Upload screens (PNG, JPG, WEBP, PDF), write a short brief, optionally add a Figma link |
| 2. Customization | Pick device, audience size, regions, personas and age groups |
| 3. Simulate | Claude generates four scenario graphs and cumulative insights |
| 4. Review and refine | Read the graph and insights, adjust settings, chat to refine, re-simulate |
| 5. Export | Download as Markdown, JSON or PDF |

| Project details | Customization |
|---|---|
| ![Wizard step 1](docs/screenshots/wizard-context.png) | ![Wizard step 2](docs/screenshots/wizard-config.png) |

## Features

- **Flow graph** with colour-coded success, friction, drop-off and hesitation nodes, edge percentages and per-step user counts
- **Insights panel** with success rate, outcome distribution, top friction and recommendations
- **Chat refinement** and re-simulation that builds on the previous run
- **Export** to Markdown, JSON and PDF
- **Light and dark themes**, keyboard shortcuts and dev-time accessibility audits (axe)

| Simulation settings | Export |
|---|---|
| ![Customize tab](docs/screenshots/customize.png) | ![Export dialog](docs/screenshots/export.png) |

<details>
<summary>Dark theme</summary>

![Workspace in dark theme](docs/screenshots/dark-mode.png)

</details>

## Sample projects

Four sample projects show the kinds of flows GeekNode is built for.

> **Note:** the numbers in these samples are hand-written illustrative data, not model output or user research. They exist so you can explore the interface without an API key.

### 1. FinTech Onboarding

Mobile · 5,000 simulated users · **Expected** scenario · 54% overall success

First-time investors go from app open to first deposit: sign up, OTP, personal details, ID scan and bank link.

![FinTech Onboarding flow graph](docs/screenshots/flow-fintech.png)

**Takeaway:** ID verification and bank linking lose the most people, so better document capture is the biggest opportunity.

<details>
<summary>Full workspace view</summary>

![FinTech Onboarding workspace with brief, graph and insights](docs/screenshots/sample-fintech.png)

</details>

### 2. Food Delivery Checkout

Mobile · 10,000 simulated users · **Best case** scenario · 71% overall success

A returning customer goes from a filled cart to a placed order with saved details.

![Food Delivery Checkout flow graph](docs/screenshots/flow-food.png)

**Takeaway:** Saved address and one-tap pay make checkout very short. In the other scenarios, late fees and failed coupons cause drop-off.

<details>
<summary>Full workspace view</summary>

![Food Delivery Checkout workspace with brief, graph and insights](docs/screenshots/sample-food.png)

</details>

### 3. Telehealth Booking

Desktop · 2,000 simulated users · **Worst case** scenario · 43% overall success

Older and accessibility users try to find a doctor, pick a slot and add insurance.

![Telehealth Booking flow graph](docs/screenshots/flow-health.png)

**Takeaway:** Overwhelming filters, tiny slot targets and rejected insurance stack up. Each is a concrete accessibility fix.

<details>
<summary>Full workspace view</summary>

![Telehealth Booking workspace with brief, graph and insights](docs/screenshots/sample-health.png)

</details>

### 4. SaaS Team Invite

Desktop · 1,500 simulated users · **New users** scenario · 62% overall success

A workspace owner starts from a template, tries a sample task and invites the team by link.

![SaaS Team Invite flow graph](docs/screenshots/flow-saas.png)

**Takeaway:** Showing value before asking for imports or invites keeps more owners active.

<details>
<summary>Full workspace view</summary>

![SaaS Team Invite workspace with brief, graph and insights](docs/screenshots/sample-saas.png)

</details>

### Load the samples yourself

1. Run `pnpm dev` and open http://localhost:5173
2. Open the browser DevTools console
3. Paste the contents of [`docs/samples/load-samples.js`](docs/samples/load-samples.js) and press Enter

This replaces any projects saved in that browser for the local site.

## Current limitations

- The workspace shows one scenario graph per project. All four are generated and summarised in Insights, but there is no on-screen switcher between graphs yet.
- Predictions are model-generated hypotheses. Validate them with real users before making decisions.
- PDF screens and uploaded thumbnails are kept for the current session only. Projects are stored in the browser.

## Monorepo layout

| Path | Package | Purpose |
|---|---|---|
| `apps/geeknode/` | `@geeknode/app` | Vite 6 + React 19 product app |
| `packages/geeklego-ui/` | `@geeklego/ui` | Vendored design system (component library + tokens) |
| `api/` | — | Vercel Functions (`/api/analyze`, `/api/chat`, `/api/simulate`, `/api/health`) |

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
│  Vercel Functions (/api at repo root)                       │
│  • requireAuth() gate on every cost-bearing handler         │
│  • /api/analyze   → Claude (brief → project name + types)   │
│  • /api/simulate  → Claude (brief → 4 scenario graphs)      │
│  • /api/chat      → Claude SSE stream (refinement chat)     │
│  • /api/health    → unauthed liveness check                 │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
                Anthropic API (claude-haiku-4-5 by default)
```

The Anthropic SDK is **server-side only**. The browser never sees the API key. All AI calls go through serverless functions that read `ANTHROPIC_API_KEY` from the Vercel environment.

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
#   ANTHROPIC_MODEL=claude-haiku-4-5    # code default
#   SITE_PASSWORD=<your-shared-access-password>
```

### Two ways to run locally

**A. UI-only (mocks, no real Claude calls)**
```bash
pnpm dev          # http://localhost:5173
```
Faster startup. The API client falls back to legacy mocks silently when `/api/*` is unreachable.

**B. Full stack with serverless functions**
```bash
vercel dev        # http://localhost:3000
```
Runs the SPA *and* the serverless functions. Use this for any work that touches `/api/**` or the password gate. Hot-reloads on save.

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
| `ANTHROPIC_MODEL` | Model id (code default `claude-haiku-4-5`) | Edit + redeploy |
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

## Security

For security vulnerability reporting and best practices, see [`SECURITY.md`](SECURITY.md). Key points:

- **Never commit credentials** to any branch (`.env` files are gitignored).
- **Anthropic SDK is server-side only** — all calls go through `/api/**` Edge Functions.
- **Report vulnerabilities privately** at rakshakaranth.s@gmail.com instead of opening public issues.

## Docs

- [`SIMIC_BUILD_BRIEF.md`](SIMIC_BUILD_BRIEF.md) — canonical build brief (phases 0→11)
- [`DECISIONS.md`](DECISIONS.md) — locked architecture decisions and forced moves
- [`BLOCKERS.md`](BLOCKERS.md) — current blockers (if any)
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — dev workflow, code standards, PR rules
- [`docs/runbook-for-designers.md`](docs/runbook-for-designers.md) — non-dev guide to using and updating the site
- [`CLAUDE.md`](CLAUDE.md) — project rules for Claude Code
- [`packages/geeklego-ui/CLAUDE.md`](packages/geeklego-ui/CLAUDE.md) — design-system component rules
