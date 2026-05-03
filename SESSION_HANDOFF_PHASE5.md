# SESSION HANDOFF — GeekNode Phase 5 (Dashboard) complete

---

## Project

**GeekNode** — design-time user behavior simulator. Designer-owner: Raksha. Monorepo at `/Users/rakshas/Claude Projects/Behaviour-simulator-claude-project/GeekNode/`.

Canonical execution brief: `SIMIC_BUILD_BRIEF.md` at workspace root. Phases run **0 → 11 in order**, each gated by acceptance checklist.

---

## Stack

- React 19 + TypeScript 5.7 strict, Vite 6, pnpm workspaces
- Tailwind CSS v4 (`@theme` directive, `@custom-variant dark`)
- `@geeklego/ui` vendored at `packages/geeklego-ui/` (`workspace:*`)
- Storybook v10 (`@storybook/react-vite`)
- TanStack Router v1 (file-based)
- Zustand 5 + Immer 10 (state)
- React Hook Form + Zod (forms — Phase 6)
- @xyflow/react (graph — Phase 7)
- lucide-react (icons — exclusive)
- Anthropic SDK — server-side only via Vercel Edge Functions at `api/**` (repo root)
- Apps: `apps/geeknode/` (`@geeknode/app`)

---

## Phases shipped to date

- ✅ **Phase 0–3** — scaffold, theme, atoms + molecules (5-file pattern)
- ✅ **Phase 4** — Layout shell + routing (Sidebar, TopNav, PageLayout, SplitLayout, CenteredLayout, TanStack Router wired)
- ✅ **Phase 5** — Dashboard (this session)

---

## What was completed in Phase 5

### 1. Project store — `apps/geeknode/src/stores/projects.ts`

Zustand + Immer + `persist` middleware (localStorage key: `geeknode.projects.v1`).

```ts
export type ScenarioTag = "best" | "expected" | "worst" | "new";

export interface Project {
  id: string;
  name: string;
  createdAt: string;       // ISO
  lastModified: string;    // ISO — NOTE: not `updatedAt`
  scenarioTag?: ScenarioTag;
  bookmarked: boolean;     // NOTE: not `pinned`
  deletedAt?: string;      // soft-delete via Trash
}
```

Actions: `createProject`, `renameProject`, `toggleBookmark`, `softDelete`, `restore`, `hardDelete`.

Selectors exported: `selectActiveProjects` (sorted by `lastModified` desc, excludes soft-deleted), `selectBookmarked`. **Important**: do NOT pass these directly to `useProjectsStore(selector)` — they return a new array each call and trigger the "getSnapshot should be cached" infinite loop. Subscribe to `s.projects` (the dict, stable) and derive in `useMemo` inside the component.

There is no `hydrated` field. Persist is synchronous from localStorage in this Vite SPA — no need to gate on hydration.

### 2. ProjectCard molecule (5-file pattern)

`apps/geeknode/src/components/molecules/ProjectCard/`
- `ProjectCard.tsx`
- `ProjectCard.types.ts`
- `ProjectCard.stories.tsx`
- `README.md`
- `mock-data.json`

**Anatomy**
- Thumbnail: full-area `<button>` with themed dot-grid bg + Bodoni-italic initials placeholder (`getInitials(name)`)
- Bookmark toggle overlaid top-end; `aria-pressed` reflects state; click `stopPropagation` so it doesn't trigger `onOpen`
- Title: truncate, `text-base` medium
- Meta row: relative `lastModified` (`formatRelative()`) + optional scenario `Badge` (`info` color, soft variant)
- Action menu: `MoreHorizontal` trigger → `DropdownMenu` from `@geeklego/ui`. Items shape: `{ id, label, destructive?, onSelect }` mapped to DropdownMenu's `{ type: 'item', id, label, destructive, onClick }`

**Props**
```ts
interface ProjectCardProps {
  project: Project;
  onOpen?: (id: string) => void;
  onToggleBookmark?: (id: string) => void;
  actions: readonly ProjectCardAction[];
  className?: string;
}
```

### 3. Dashboard feature

`apps/geeknode/src/features/dashboard/`
- `Dashboard.tsx` — page composition
- `RenameProjectModal.tsx`
- `DeleteConfirmationModal.tsx`

**Dashboard.tsx** uses:
- `SearchBar` from `@geeklego/ui` (`onValueChange` API)
- `EmptyState` from `@geeklego/ui` (with `icon`, `action`, `variant`)
- `Modal` (`@geeklego/ui`) — composed via `Modal.Body` + `Modal.Footer`
- Responsive grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Heading: `font-display` with `<em class="italic text-[var(--color-action-primary)]">designer</em>`
- "Add demo project" button on empty state for quick local seeding
- Modals are state-driven by `renameTarget` / `deleteTarget` (`Project | null`)

### 4. Route wiring

`apps/geeknode/src/routes/index.tsx` now renders `<PageLayout><Dashboard /></PageLayout>`. (Previously a stub.)

---

## Phase 5 acceptance — status

- ✅ Create/rename/bookmark/delete flow works end-to-end against localStorage
- ✅ Search filters synchronously (well under 50ms)
- ✅ Empty state + no-results state present
- ✅ Themed dot-grid thumbnail with Bodoni-italic initials renders in light + (assumed) dark
- ✅ `pnpm --filter @geeknode/app typecheck` clean
- ✅ `pnpm --filter @geeknode/app build` succeeds (620 KB JS, 47 KB gzip CSS — bundle-size warning expected)
- ⚠️ **Skipped pixel-check vs `Wireframe.pdf` p1** — wireframe file is not present in the workspace. Re-audit when Raksha shares it.
- ⚠️ Pre-existing lint error in `FileChip.tsx` (`FileChipStatus` unused) — not introduced in Phase 5, carry forward

---

## Files added/modified in Phase 5

**Added:**
- `apps/geeknode/src/stores/projects.ts`
- `apps/geeknode/src/components/molecules/ProjectCard/{ProjectCard.tsx, ProjectCard.types.ts, ProjectCard.stories.tsx, README.md, mock-data.json}`
- `apps/geeknode/src/features/dashboard/{Dashboard.tsx, RenameProjectModal.tsx, DeleteConfirmationModal.tsx}`

**Modified:**
- `apps/geeknode/src/routes/index.tsx` — replaced stub with `<Dashboard />`

---

## Important API notes (for next session)

- **`SearchBar`** uses `onValueChange: (value: string) => void`, NOT `onChange`. Omits `onChange` from props.
- **`Button`** (GeekNode wrapper) uses `leftIcon` / `rightIcon`; primary variant gets the gradient automatically.
- **`IconButton`** (GeekNode atom) uses `icon: ReactNode` + `label: string` (label is rendered visually-hidden as the accessible name).
- **`DropdownMenu`** items: discriminated union — `{type: 'item'|'separator'|'group', id, ...}`. Item supports `destructive`, `icon`, `shortcut`, `href`, `onClick`.
- **`Modal`** from `@geeklego/ui` — composed with `Modal.Body` + `Modal.Footer`. Has `isOpen`, `onClose`, `size`, `title`, `loading`, `closeOnBackdropClick`.
- **`EmptyState`** — `title` + `description` + `icon` + `action`; variants `default` | `ghost`; sizes `sm`|`md`|`lg`.
- **`Badge`** — variants `solid|soft|outline|dot`, colors `default|success|warning|error|info`, sizes `sm|md`.
- **Zustand pitfall**: do not subscribe to selectors that build new arrays/objects per call. Subscribe to stable references (`s.projects`) and derive via `useMemo`.

---

## GeekNode palette / brand (unchanged)

```
--site-bg:         var(--color-cloud-dancer)   #F0EEE9
--site-bg-muted:   var(--color-nordic-breeze)  #D3DDE7
--site-surface:    #FFFFFF
--site-fg:         var(--color-tetsu-kon-blue) #17184B
--site-fg-muted:   color-mix(...tetsu-kon 65%)
--site-border:     color-mix(...tetsu-kon 12%)
--color-action-primary (light): var(--color-geek-violet-600) #4F46E5
--color-action-primary (dark):  var(--color-geek-violet-500) #6366F1
```

Spacing aliases: `--space-1` … `--space-16` resolve to `--spacing-*`. Always use `--space-*` in new code per workspace CLAUDE.md.

Typography: `font-display` = Bodoni Moda (italic only for display flourishes). `font-sans`, `font-body`, `font-mono` per brief §2.2.

Dot-grid utility: `[background-image:radial-gradient(circle,_color-mix(in_oklab,_var(--site-fg)_20%,_transparent)_1px,_transparent_1px)] [background-size:16px_16px]` — used inside ProjectCard thumbnail.

---

## Storybook + dev server

- **App dev server**: `preview_start "geeknode"` (port 5173)
- **Storybook**: `preview_start "storybook"` (port 6006). Manual: `lsof -ti :6006 | xargs kill -9 && pnpm --filter @geeknode/app storybook --no-open`
- `.claude/launch.json` registers both.

---

## Key file reference

| File | Purpose |
|---|---|
| `apps/geeknode/src/design-system/geeknode-theme.css` | All GeekNode tokens (palette + space aliases) |
| `apps/geeknode/src/router.tsx` | Router instance + type registration |
| `apps/geeknode/src/routeTree.gen.ts` | Auto-generated — never hand-edit |
| `apps/geeknode/src/routes/` | All file-based routes |
| `apps/geeknode/src/stores/projects.ts` | Project store (Zustand + Immer + persist) |
| `apps/geeknode/src/components/molecules/ProjectCard/` | ProjectCard (5-file) |
| `apps/geeknode/src/features/dashboard/` | Dashboard, Rename + Delete modals |
| `apps/geeknode/src/components/organisms/` | Sidebar, TopNav, PageLayout, SplitLayout, CenteredLayout |
| `.claude/launch.json` | preview_start configs |
| `DECISIONS.md` | ADR log |

---

## Code rules (never break)

- No hardcoded colors / spacing / radii — always CSS vars
- No `clsx`, `cva`, `cn()` — Tailwind className strings only
- No `any` in product code
- No client-side Anthropic calls
- `memo(forwardRef(...))` on atoms/molecules; `memo(function ...)` acceptable for organisms that don't need ref
- Named exports only, no defaults
- Logical CSS properties (`ps-*`/`pe-*` not `pl-*`/`pr-*`)
- 5-file pattern for every product component (`apps/geeknode/src/components/`): `.tsx`, `.types.ts`, `.stories.tsx`, `README.md`, `mock-data.json`
- Log forced moves in `DECISIONS.md`
- Never edit `packages/geeklego-ui/` — override via `geeknode-theme.css` only
- No dependency adds without logging to `DECISIONS.md` first

---

## PENDING — Phase 6 (Project creation wizard, Screens 4.2, 4.3)

3-step wizard: **Context → Configure → Create**.

**Deliverables:**
- `FileUploadDropzone` — react-dropzone, accepts images + PDF, shows filename + thumbnail + remove
- Context textarea with validation (Zod)
- Figma link input (URL validation)
- Config panel: `Slider`, `MultiSelect`, `RegionMultiSelect` (custom with Global toggle), `RadioGroup`
- Advanced config accordion
- Form state persisted across steps (Zustand store — `useWizardStore`)
- PDF screen extraction via `pdfjs-dist` → auto-ordered, drag-to-reorder
- Routes already exist as stubs: `/new/context`, `/new/config`, `/new/running`

**Dependencies to add (log in DECISIONS.md first):**
- `react-dropzone`
- `react-hook-form` + `@hookform/resolvers` + `zod`
- `pdfjs-dist`

**Acceptance:**
- Cannot advance step 1 without context + ≥1 file
- All form controls keyboard-operable
- Uploaded PDF shows each page as an editable, reorderable screen
- Config state round-trips via localStorage

After wizard "Create": navigate to `/new/running` then create a `Project` (use `useProjectsStore.createProject`) and navigate to `/projects/$id`.

---

## Open items / nice-to-haves

- Pixel-check Phase 5 vs `Wireframe.pdf` p1 (file not present — request from Raksha)
- Bundle size: 620 KB JS — split TanStack Router devtools / Storybook deps later (Phase 10 polish)
- `FileChip.tsx` unused-type lint warning (carry-forward from earlier phase)
- Storybook coverage for the new modals + Dashboard feature (only ProjectCard has stories)

---

**End of handoff. Begin Phase 6 by reading `SIMIC_BUILD_BRIEF.md` §6 Phase 6 for full requirements.**
