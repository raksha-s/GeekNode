# Contributing to GeekNode

This is a personal project owned by [@raksha-s](https://github.com/raksha-s). Contributions are not currently solicited, but this file documents the workflow so future-Raksha (or any collaborator she invites) can move quickly.

## Quick start

```bash
git clone https://github.com/raksha-s/GeekNode.git
cd GeekNode
pnpm install
cp .env.example .env       # fill in ANTHROPIC_API_KEY + SITE_PASSWORD
vercel dev                 # full stack incl. /api/*
```

## Branching

- `main` is the deployed branch. Every push to `main` triggers a Vercel production deploy.
- Work in topic branches (`feat/`, `fix/`, `chore/`, `docs/`) and open PRs back to `main`.
- Keep PRs small and reviewable — one logical change per PR.

## Commit style

Conventional Commits, no scope policing:

```
feat(workspace): add re-simulate keyboard shortcut
fix(api): handle empty refinements array
chore(deps): bump @anthropic-ai/sdk to 0.69
```

Co-author Claude when relevant:

```
Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
```

## Code standards

These are non-negotiable — see [`CLAUDE.md`](CLAUDE.md) for the full list.

- **Tokens, not magic numbers.** All spacing/colour/typography comes from CSS variables (`--space-*`, `--text-*`, `--radius-*`, etc). No hardcoded `16px`, `#facc15`, `0.875rem`.
- **No `clsx` / `cva` / `cn()`** — Tailwind class strings only.
- **No inline styles.** Use Tailwind or token-driven CSS.
- **No `any` in product code.** TypeScript strict.
- **Anthropic SDK is server-only.** Never import it from `apps/geeknode/src`. All calls go through `/api/**`.
- **Logical CSS properties** — `ps-*`/`pe-*` not `pl-*`/`pr-*`.
- **Semantic HTML5** — `nav`, `section`, `article`, `button`, not divs everywhere.
- **Every interactive element** needs a label, visible focus, and keyboard support.
- **Sanitise hrefs.** `sanitizeHref()` from `@geeklego/ui/utils/security` wraps every user/AI-supplied link.
- **5-file component pattern** in `apps/geeknode/src/components/`: `.tsx`, `.types.ts`, `.stories.tsx`, `README.md`, `mock-data.json`.

## Adding a dependency

1. Log it in [`DECISIONS.md`](DECISIONS.md) under "Dependency adds" with a one-line reason **before** running `pnpm add`.
2. For deps used by Edge Functions in `/api/**`, add them to the **root** `package.json` (not `apps/geeknode/package.json`) — Vercel's Edge bundler can't resolve cross-workspace.
3. For everything else (UI, hooks, build tools), add to `apps/geeknode/package.json`.

## Pre-commit checklist

```bash
pnpm typecheck    # passes
pnpm lint         # zero warnings
pnpm build        # succeeds
```

For UI changes, also:

- Test in a real browser (the embedded preview can hide rasterisation/canvas issues).
- Run `axe-core` in dev (already wired up in `main.tsx`); ensure 0 serious + critical violations on the page you touched.
- For graph or PDF work, manually verify in Chrome — `html-to-image` and `jspdf` interact unpredictably with Vite HMR's iframe.

## Pull request rules

- `main` is protected; PRs require at least one approving review.
- Don't merge if CI is red.
- Squash-merge unless the branch has meaningful intermediate history worth preserving.
- Bundle scrub before any deploy: `pnpm build && grep -rE "sk-ant-[a-zA-Z0-9_-]+" apps/geeknode/dist/` should return nothing.

## Releasing

There's no separate release step — every push to `main` ships. To roll back:

1. Vercel dashboard → Deployments → find the last good deploy → "Promote to Production".
2. `git revert <bad-sha>` and push, so the code stops matching the rolled-back deploy.

## Where things live

- **Brief**: `SIMIC_BUILD_BRIEF.md`
- **Decisions / forced moves**: `DECISIONS.md`
- **Active blockers**: `BLOCKERS.md`
- **Designer runbook**: `docs/runbook-for-designers.md`
- **Skills (Claude Code)**: `.claude/skills/`
- **Vendored design system**: `packages/geeklego-ui/`
- **Edge Functions**: `api/`
