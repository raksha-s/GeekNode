# CLAUDE.md — GeekNode

This file is the **project-local** guide for Claude Code working in this repo. It supersedes the broader workspace `CLAUDE.md` for anything inside `GeekNode/`.

## What this is

GeekNode is a design-time user behavior simulator for UI/UX designers. Raksha is the designer-owner and this is her first ship. Build with atomic-design rigor, token discipline, and accessibility baked in.

The canonical execution brief is `SIMIC_BUILD_BRIEF.md` at the repo root. Phases run **0 → 11 in order**, each gated by its acceptance checklist. Do not skip ahead.

## Monorepo

- `apps/geeknode/` — Vite 6 + React 19 + TS product app (`@geeknode/app`)
- `packages/geeklego-ui/` — vendored design system (`@geeklego/ui`), consumed via `workspace:*`

## Stack locks (do not deviate without logging a forced move in DECISIONS.md)

- **Vite 6** (not Vite 5 — forced by `@geeklego/ui` peer deps)
- React 19 + TypeScript 5.7 strict
- Tailwind CSS v4 with `@theme` directive + `@custom-variant dark`
- TanStack Router (file-based), Zustand + Immer, React Hook Form + Zod
- @xyflow/react for the graph canvas
- lucide-react — exclusive icon library
- Anthropic SDK — **server-side only** via Vercel Edge Functions at `api/**` (repo root, required by Vercel auto-detection — see DECISIONS.md F4). Never import from the client. Never prefix the key with `VITE_`.

## Design system rules

- All component work in `packages/geeklego-ui/` follows the 5-file pattern and rules in `packages/geeklego-ui/CLAUDE.md`. Do not edit vendored files casually — prefer extending.
- GeekNode product components in `apps/geeknode/src/components/` use the **same** 5-file pattern (Option Z, locked in DECISIONS.md): `.tsx`, `.types.ts`, `.stories.tsx`, `README.md`, `mock-data.json`.
- **Never hardcode tokens.** All spacing, color, radius, typography comes from CSS variables declared in `@geeklego/ui` or GeekNode's theme overlay.
- **Theme overlay pattern:** GeekNode's palette (cloud-dancer, nordic-breeze, duranta-yellow, light-violet, intergalactic, tetsu-kon-blue) lives in `apps/geeknode/src/design-system/geeknode-theme.css` and is imported **after** `@geeklego/ui/styles` so it overrides semantic tokens. Do not fork vendored tokens.
- Graph node semantics use dedicated primitives: `--node-success`, `--node-friction`, `--node-dropoff`, `--node-hesitation`.

## Code standards

- Semantic HTML5 (nav, section, article, button — not divs-for-everything)
- Every interactive element: `aria-label`/visible label, visible focus, keyboard support
- Mobile-first responsive: base styles, then `md:` / `lg:`
- Named exports only. No default exports.
- `memo(forwardRef(...))` for atoms (L1) and molecules (L2)
- Logical CSS properties (`ps-*`/`pe-*`, not `pl-*`/`pr-*`)
- `sanitizeHref()` (from `@geeklego/ui/utils/security`) wrapping every user/AI-supplied href

## Skills

Under `.claude/skills/`:

- Inherited from `@geeklego/ui`: `component-builder`, `doc-generator`, `figma-sync`, `i18n`, `screenshot-workflow`, `security`, `state-handling`
- GeekNode-specific (brief §3): `geeknode-ui-critic`, `geeknode-token-guard`, `geeknode-graph-canvas`, `geeknode-pixel-perfect`

Invoke with `/skill <name>` when the task matches. Each skill has `SKILL.md` + `EVAL.md`.

## Hard constraints

- No `clsx`, `cva`, `cn()` — Tailwind className strings only
- No inline styles, no magic numbers
- No `any` in product code
- No client-side Anthropic calls
- No dependency adds without logging to DECISIONS.md first

## Where to find things

- `SIMIC_BUILD_BRIEF.md` — master brief
- `DECISIONS.md` — locked choices + forced moves (F1, F2, F3…)
- `BLOCKERS.md` — current blockers, owner, next action
- `packages/geeklego-ui/CLAUDE.md` — component-library rules (read before any DS work)
- `packages/geeklego-ui/DESIGN_SYSTEM.md` — authoritative visual spec for the base system

## When Raksha shares a design

1. Describe what you see first
2. Ask ≤2 clarifying questions
3. Generate code with a11y issues flagged inline as comments
4. Note assumptions at the end
