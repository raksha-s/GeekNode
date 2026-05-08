# CLAUDE.md — GeekNode

This file provides guidance to Claude Code when working in this repository.

## What this is

GeekNode is a design-time user behavior simulator for UI/UX designers. Raksha is the designer-owner and this is her first ship. Build with atomic-design rigor, token discipline, and accessibility baked in.

The canonical execution brief is `SIMIC_BUILD_BRIEF.md` at the repo root. Phases run **0 → 11 in order**, each gated by its acceptance checklist. Do not skip ahead.

## Monorepo structure

| Path | Package | Purpose |
|---|---|---|
| `apps/geeknode/` | `@geeknode/app` | Vite 6 + React 19 product app |
| `packages/geeklego-ui/` | `@geeklego/ui` | Vendored design system (components + tokens) |
| `api/` | — | Vercel Edge Functions (server-side only) |

---

## Stack locks (do not deviate without logging to DECISIONS.md)

- **Vite 6** (not Vite 5 — forced by `@geeklego/ui` peer deps, see F1)
- React 19 + TypeScript 5.7 strict
- Tailwind CSS v4 with `@theme` directive + `@custom-variant dark`
- TanStack Router (file-based), Zustand + Immer, React Hook Form + Zod
- @xyflow/react for the graph canvas
- lucide-react — exclusive icon library
- Anthropic SDK — **server-side only** via Node serverless Edge Functions at `api/**` (repo root, see F4/F9). Never import from the client. Never prefix keys with `VITE_`.

---

## Development commands

**From repo root:**

```bash
# UI-only dev (Vite, no API, mocks fallback)
pnpm dev                 # http://localhost:5173

# Full stack (SPA + Edge Functions, hot-reload)
vercel dev               # http://localhost:3000

# Build + typecheck
pnpm build               # @geeklego/ui then @geeknode/app
pnpm typecheck           # TypeScript check (app only)

# Linting & formatting
pnpm lint                # ESLint (app only)

# Component library (Storybook + Vitest)
pnpm storybook           # http://localhost:6006 (@geeklego/ui atoms/molecules)
pnpm test                # Story-based tests (@geeklego/ui)

# Deployment (Vercel)
vercel --prod            # Manual prod deploy (auto-triggers on main push)
```

**Local dev gotchas:**

- `.env` file is required for `vercel dev` (Vercel CLI overwrites `.env.local`)
- Set `ANTHROPIC_API_KEY` and `SITE_PASSWORD` in `.env` for full-stack testing
- `pnpm dev` falls back to legacy mocks if `/api/*` is unreachable — fast iteration but not real Claude calls

---

## Folder structure

### `apps/geeknode/src/`

```
components/
  atoms/          # L1: Button, Input, Label, Icon, Badge, etc.
  molecules/      # L2: FormField, Card, NavItem, etc.
  organisms/      # L3: Header, Sidebar, Modal, GraphCanvas, etc.

features/
  dashboard/      # Home/project list screen
  new-project/    # 3-step wizard (context → config → running)
  workspace/      # Main canvas (left panel, graph, right panel)

lib/
  api/            # Client wrappers (analyzeBrief, simulateBrief, chatStream)
  auth.ts         # authedFetch (password gate + 401 redirect)
  hooks/          # Custom hooks (useRouter, useAsync, etc.)

routes/
  __root.tsx      # Root layout (PageLayout wrapping)
  index.tsx       # /
  workspace.$id/  # /workspace/:id

stores/
  wizard.ts       # Form state (Zustand + Immer)
  workspace.ts    # Canvas state (selected nodes, panels, etc.)

services/
  ai/             # Request/response shaping for Claude calls
  pdf/            # PDF export logic

design-system/
  colors.css      # Semantic color tokens (from geeknode-theme.css)
  fonts.css       # Font families (Bodoni Moda, General Sans)
  geeknode-theme.css  # Theme overlay (overrides @geeklego/ui/styles)
```

**Component file pattern (5-file, Option Z):**
```
MyComponent/
  MyComponent.tsx          # Named export, memo(forwardRef(...))
  MyComponent.types.ts     # Props interface + internal types
  MyComponent.stories.tsx  # Storybook (atoms/molecules only)
  README.md                # Brief usage guide
  mock-data.json           # Test fixtures
```

### `api/`

```
api/
  _shared/
    anthropic.ts      # SDK init + model selection
    auth.ts           # requireAuth(), checkRateLimit()
    schemas.ts        # Zod for request/response validation
    types.ts          # Type-only exports for client (no runtime)
  
  analyze.ts          # POST /api/analyze — brief → project name + types
  chat.ts             # POST /api/chat — streaming chat refinement (SSE)
  simulate.ts         # POST /api/simulate — brief → 4 scenario graphs (JSON tool)
  health.ts           # GET /api/health — unauthed liveness check
  tsconfig.json       # Workspace path aliases (resolves @api/*, @geeknode/*)
```

---

## Design system rules

- All component work in `packages/geeklego/ui/` follows rules in `packages/geeklego-ui/CLAUDE.md`
- GeekNode product components use the **same 5-file pattern**
- **Never hardcode tokens.** All spacing, color, radius, typography come from CSS variables
- **Theme overlay pattern:** GeekNode's palette (cloud-dancer, nordic-breeze, duranta-yellow, light-violet, intergalactic, tetsu-kon-blue) lives in `apps/geeknode/src/design-system/geeknode-theme.css` and is imported **after** `@geeklego/ui/styles`
- Graph node semantics use dedicated primitives: `--node-success`, `--node-friction`, `--node-dropoff`, `--node-hesitation`

---

## Code standards

- Semantic HTML5 (nav, section, article, button — not div-soup)
- Every interactive element: `aria-label`/visible label, visible focus, keyboard support
- Mobile-first responsive: base styles, then `md:` / `lg:`
- Named exports only. No default exports
- `memo(forwardRef(...))` for atoms (L1) and molecules (L2)
- Logical CSS properties (`ps-*`/`pe-*`, not `pl-*`/`pr-*`)
- `sanitizeHref()` (from `@geeklego/ui/utils/security`) wrapping every user/AI-supplied href
- No `clsx`, `cva`, `cn()` — Tailwind className strings only
- No inline styles, no magic numbers
- No `any` in product code
- No dependency adds without logging to DECISIONS.md first

---

## Common patterns

### API calls (client → Edge Function → Claude)

All API calls go through `apps/geeknode/src/lib/api/client.ts`:

```typescript
// Type-only imports (stripped at build, no bundle bloat)
import type { SimulateRequest, SimulateResponse } from "@api/_shared/types";
import { simulateBrief } from "./api/client";

// Call the wrapper
const response = await simulateBrief({ brief: "...", files: [] });
```

The wrapper automatically:
- Adds `x-gn-password` header (from `localStorage`)
- Throws `ApiError` on non-2xx responses
- Falls back to legacy mocks if `/api/*` is unreachable (dev-only safety)
- Clears password + redirects to `/login` on `401`

**Server-side (Edge Functions):** Every handler imports `requireAuth()` from `api/_shared/auth.ts` at the top:

```typescript
export default async (req: VercelRequest, res: VercelResponse) => {
  if (!requireAuth(req, res)) return; // Checks password, responds 401 if invalid
  // ... proceed with Claude call
};
```

### State management (Zustand + Immer)

App state lives in `stores/`:

```typescript
// stores/wizard.ts
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

interface WizardState {
  context: string;
  config: ConfigShape;
  setContext: (ctx: string) => void;
}

export const useWizardStore = create<WizardState>()(
  immer((set) => ({
    context: "",
    config: { /* ... */ },
    setContext: (ctx) => set((state) => { state.context = ctx; }),
  }))
);
```

Usage in components:
```typescript
const { context, setContext } = useWizardStore();
```

### Routing (TanStack Router, file-based)

```
routes/
  __root.tsx           # Wraps all pages in PageLayout
  index.tsx            # /
  workspace.$id.tsx    # /workspace/:id
```

Link to workspace:
```typescript
import { Link } from "@tanstack/react-router";
<Link to="/workspace/$id" params={{ id: projectId }}>
  Open
</Link>
```

### Forms (React Hook Form + Zod)

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";

const schema = z.object({ projectName: z.string().min(1) });

export function ProjectForm() {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(async (data) => {
      // POST to API
    })}>
      <input {...register("projectName")} />
      {formState.errors.projectName && <span>{formState.errors.projectName.message}</span>}
    </form>
  );
}
```

### Graph canvas (@xyflow/react)

The workspace uses `FlowNode` + `FlowEdge` components. Layout is computed by `layoutGraph()` using Dagre for deterministic LR positioning.

```typescript
import { layoutGraph } from "../layoutGraph";

// Claude returns scenario graph; normalize coords
const positioned = layoutGraph(scenarioFromApi);
// Pass to <GraphCanvas>
```

---

## Testing & debugging

### Debugging API calls

1. **Console network tab** — Check `/api/*` requests in DevTools Network tab
2. **Server logs** — Run `vercel dev` to see Edge Function logs in terminal
3. **Fallback behavior** — If API is unreachable, client uses legacy mocks (silent fallback, check console for warnings)

### Runtime accessibility audits (dev-only)

`@axe-core/react` is loaded when `import.meta.env.DEV` is true. Serious/critical violations appear in the browser console. Zero impact on production bundle.

### Component tests

Story-based tests live in `@geeklego/ui`:
```bash
pnpm test                # Vitest browser mode
```

Product components (`@geeknode/app`) don't have unit tests yet; focus is on visual/a11y via Storybook.

---

## Auth & security

- **Password gate:** `/login` stores password in `localStorage` → added as `x-gn-password` header on every API call (via `authedFetch`)
- **Server-side check:** `requireAuth()` does constant-time compare against `process.env.SITE_PASSWORD`
- **Rate limit:** `/api/simulate` limited to 30 calls/hour per IP (hygiene backstop)
- **Spending cap:** Manually set at https://console.anthropic.com/settings/limits (critical, bounds worst-case loss if password leaks)
- **SEO prevention:** `robots.txt` + `<meta name="robots" content="noindex,nofollow">` keep the URL out of search engines

---

## Deployment

Production deploys to Vercel (auto-triggered on main push). Required environment variables at https://vercel.com/raksha-s-projects-6b05a2e1/geek-node-geeknode/settings/environment-variables:

| Var | What | How to rotate |
|---|---|---|
| `ANTHROPIC_API_KEY` | Anthropic key with prepaid credit | Create new key in Anthropic console → update → redeploy |
| `ANTHROPIC_MODEL` | Model id (default `claude-sonnet-4-5`) | Edit + redeploy |
| `SITE_PASSWORD` | Shared password for the access gate | Edit + redeploy (old password holders get 401 on next API call, bounced to `/login`) |

**After changing any env var, redeploy** — Vercel only reads env on new deploy. Either push a commit or click "Redeploy" on the latest deployment in the dashboard.

---

## Skills

Under `.claude/skills/` (invoke with `/skill <name>`):

- Inherited from `@geeklego/ui`: `component-builder`, `doc-generator`, `figma-sync`, `i18n`, `screenshot-workflow`, `security`, `state-handling`
- GeekNode-specific: `geeknode-ui-critic`, `geeknode-token-guard`, `geeknode-graph-canvas`, `geeknode-pixel-perfect`

Each skill has `SKILL.md` + `EVAL.md`.

---

## References

- `SIMIC_BUILD_BRIEF.md` — master build brief (phases 0→11)
- `DECISIONS.md` — locked architecture decisions & forced moves (F1–F9, Z1–Z4)
- `BLOCKERS.md` — current blockers, owner, next action
- `CONTRIBUTING.md` — dev workflow, code standards, PR rules
- `packages/geeklego-ui/CLAUDE.md` — design-system component rules
- `packages/geeklego-ui/DESIGN_SYSTEM.md` — authoritative visual spec

---

## When Raksha shares a design

1. Describe what you see first
2. Ask ≤2 clarifying questions
3. Generate code with a11y issues flagged inline as comments
4. Note assumptions at the end
