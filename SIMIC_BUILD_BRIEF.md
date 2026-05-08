# SIMIC — Master Build Brief for Claude Code

> **This is a single-command brief.** Read this entire file, then execute phases 0 → 11 in order. Do **not** skip phases. Do **not** advance until a phase's acceptance checklist passes. If you are blocked, write the blocker into `BLOCKERS.md` at repo root and stop — do not improvise.

---

## 0. PROJECT IDENTITY

**Working name:** `simic` (from wireframe — "simulate" + "mimic"; 5 letters; ownable `.dev` / `.app` domains likely free).

**Alternative names** (pick one and confirm with the user before scaffolding):

| Name | Why | Type |
|---|---|---|
| **simic** *(recommended)* | Already in wireframe, short, invented, pronounceable | Invented word |
| **foresee** | Direct promise of the product | Common verb |
| **augur** | Latin, "to foretell"; distinctive | Heritage / literary |
| **prescient** | Matches "before users exist" positioning | Adjective |
| **mimir** | Norse god of knowledge; memorable | Mythic |

**Tagline:** *Simulate behavior before you ship.*

**One-liner:** A design-time user behavior simulator for UI/UX designers — upload a flow, predict how users will move through it, and see where they'll struggle, before writing a line of code.

**Who it's for:** Product and UX designers in the validation phase, between hi-fi design and dev handoff.

**What it is NOT:** A real-user analytics tool. No replay. No live sessions.

---

## 1. TECH STACK (LOCKED — do not substitute)

| Layer | Choice | Why |
|---|---|---|
| Build tool | **Vite 5** | Fast SPA, no SSR needed; simpler than Next.js for a designer's first ship |
| Framework | **React 19 + TypeScript (strict)** | Matches `@geeklego/ui` |
| Package manager | **pnpm 9.15.0** (pinned via `packageManager`) | Required by `@geeklego/ui` monorepo conventions |
| Router | **TanStack Router** | Type-safe, file-based, better DX than react-router for a first ship |
| Design system | **`@geeklego/ui`** (workspace dep) | **STRICT — no other UI lib, no raw Tailwind classes outside tokens** |
| Graph | **React Flow (`@xyflow/react`)** | Industry standard; matches canvas references |
| State | **Zustand** + **Immer** | Small, no boilerplate, perfect for dirty-state system |
| Forms | **React Hook Form + Zod** | Type-safe validation |
| Animations | **Framer Motion** (use sparingly) | Subtle page transitions, graph node pulse |
| File uploads | **react-dropzone** | Drag + drop for images/PDFs |
| PDF parsing | **pdfjs-dist** | Extract screens from uploaded PDFs |
| AI SDK | **`@anthropic-ai/sdk`** (default) + pluggable `openai` adapter | Matches product requirement §9 |
| Exports | **html-to-image** (PNG), native `Blob` (TXT/JSON) | Lightweight, no server needed |
| Icons | **`lucide-react`** | **See §3.4** — free, MIT, 1400+ icons, tree-shakeable, visually matches the minimal/grotesk direction |
| Persistence | **localStorage** (MVP) → **Supabase** (Phase 11, optional) | Ship-before-perfect |
| Storybook | **Storybook 8** | Every custom component must have a story |
| Testing | **Vitest** (unit + story tests via `@storybook/addon-vitest`) + **Playwright** (1 happy-path e2e) | Catches regressions without full TDD overhead |
| Deploy | **Vercel** (connected to GitHub) | 1-click deploys for SPAs; free tier is enough |
| CI | **GitHub Actions** | Typecheck + lint + build on PR |

**Node version:** `>=20.0.0` (pinned in `.nvmrc` and `package.json` `engines`).

---

## 2. DESIGN FOUNDATION (MANDATORY TOKENS)

### 2.1 Color tokens (from the provided palette)

Translate the palette screenshot into `@geeklego/ui` tokens. Semantic mapping:

```css
/* Raw palette */
--color-cloud-dancer: #F0EEE9;   /* surface / bg base (light) */
--color-nordic-breeze: #D3DDE7;  /* surface-2 / muted */
--color-duranta-yellow: #D8E63C; /* accent / callout */
--color-light-violet: #D6B4FC;   /* secondary accent / persona tag */
--color-intergalactic: #273287;  /* brand primary */
--color-tetsu-kon-blue: #17184B; /* foreground (dark) / bg base (dark) */

/* Semantic — LIGHT */
--bg: var(--color-cloud-dancer);
--bg-elevated: #FFFFFF;
--bg-muted: var(--color-nordic-breeze);
--fg: var(--color-tetsu-kon-blue);
--fg-muted: #5C5F7A;
--brand: var(--color-intergalactic);
--brand-fg: #FFFFFF;
--accent: var(--color-duranta-yellow);
--accent-soft: var(--color-light-violet);
--border: rgba(23, 24, 75, 0.08);
--border-strong: rgba(23, 24, 75, 0.16);

/* Semantic — DARK (mirror via [data-theme="dark"]) */
--bg: var(--color-tetsu-kon-blue);
--bg-elevated: #1E2057;
--bg-muted: #2A2E6C;
--fg: var(--color-cloud-dancer);
--fg-muted: #9EA2C9;
--brand: #7B8BFF;         /* lightened Intergalactic for AA contrast */
--accent: var(--color-duranta-yellow);
--accent-soft: var(--color-light-violet);
--border: rgba(240, 238, 233, 0.08);
--border-strong: rgba(240, 238, 233, 0.16);

/* Graph node semantics */
--node-success: #4ADE80;
--node-friction: #FB923C;
--node-dropoff: #EF4444;
--node-hesitation: #A78BFA;
--node-neutral: var(--brand);
```

**Rule:** No component may reference raw hex values. Every color goes through a semantic token.

### 2.2 Typography pairing

Per your brief ("Bodoni, grotesk, notion-like readable"):

```css
--font-display: "Bodoni Moda", "Bodoni 72", ui-serif, Georgia, serif;
/* Italic only for display flourishes — the "designer" word in wireframe */

--font-sans: "General Sans", "Inter", ui-sans-serif, system-ui, sans-serif;
/* Headers, UI labels, buttons */

--font-body: "Inter", ui-sans-serif, system-ui, sans-serif;
/* Notion-like readability for paragraphs, chat, helper text */

--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
/* Graph node values, code blocks, percentages */
```

Load via `@fontsource-variable/inter`, `@fontsource-variable/bodoni-moda`, and `@fontsource/general-sans` (or Fontshare CDN for General Sans if not on npm).

**Display rule:** Bodoni italic is used **only** for display flourishes (e.g. the *"designer"* word in "Hey there, *designer*"). Never for body, never for UI labels.

### 2.3 Spacing, radii, elevation

Honor `@geeklego/ui`'s existing token chain. Do not invent new values. If a value is missing, extend the token file — do not hardcode.

### 2.4 Dot-grid canvas (Google Stitch style)

The Simulation_Main center panel background:

```css
.dot-canvas {
  background-color: var(--bg);
  background-image: radial-gradient(
    circle,
    var(--dot-color) 1px,
    transparent 1px
  );
  background-size: 24px 24px;
  background-position: 0 0;
}

/* Light */
:root { --dot-color: rgba(23, 24, 75, 0.12); }
/* Dark */
[data-theme="dark"] { --dot-color: rgba(240, 238, 233, 0.10); }
```

Must pan/zoom with React Flow. Use React Flow's `<Background variant="dots" gap={24} size={1} />` and override color via CSS var for theming parity.

### 2.5 Theme switching

- `data-theme="light" | "dark"` on `<html>`.
- Persist to `localStorage`.
- Respect `prefers-color-scheme` on first visit.
- Expose a `useTheme()` hook in `src/lib/theme.ts`.

---

## 3. SKILLS TO INSTALL **BEFORE WRITING ANY APP CODE**

Claude Code: invoke the `skill-creator` skill and build these four project skills inside `.claude/skills/` at repo root. Each skill must include an eval with at least 3 test cases.

### 3.1 `simic-ui-critic`
**Purpose:** Self-review pass that runs before any component is marked done. Scores each screen for:
- Spacing consistency (every gap a token)
- Visual hierarchy (one primary, one secondary, rest tertiary)
- Alignment (optical alignment on icons + text baselines)
- Contrast (AA minimum, AAA for body)
- Empty/loading/error states present
- Keyboard nav path traceable

**Triggers:** any `*.tsx` file change in `src/components/**`.

### 3.2 `simic-token-guard`
**Purpose:** Reject any commit containing:
- Inline hex colors, rgb(), hsl() outside `design-system/*.css`
- Inline pixel values for spacing/radii/font-size
- Tailwind arbitrary values like `w-[237px]`
- Raw icons from anywhere but `lucide-react`

**Triggers:** pre-commit, pre-merge.

### 3.3 `simic-graph-canvas`
**Purpose:** Expert knowledge of React Flow for this product. Knows:
- Custom node registration pattern
- Edge label placement math
- Dot-grid background config
- Fit-view on load, pan+zoom constraints
- Node variants (Success/Friction/Drop-off/Hesitation) with accessible color + shape differentiation

**Triggers:** any file in `src/components/organisms/GraphCanvas/**` or `src/features/simulation/**`.

### 3.4 `simic-pixel-perfect`
**Purpose:** Converts the reference screenshots and wireframe into components without drifting into "generic AI UI." Enforces:
- Generous whitespace (never cramped)
- Type weights that respect hierarchy (not everything bold)
- Bodoni italic used only for display flourishes
- Subtle, not flashy, motion (Framer Motion `ease: "easeOut"`, `duration: 0.2–0.3s`)
- No emoji in UI (only in user-generated content if echoed)
- Minimum component target: looks publishable on Mobbin / Dribbble

**Triggers:** any new component file.

---

## 4. ICON LIBRARY — RECOMMENDATION

**Winner: `lucide-react`**

| Why | |
|---|---|
| License | ISC (permissive, free for commercial) |
| Size | ~1 KB per icon, tree-shaken by Vite |
| Coverage | 1400+ icons, community fork of Feather (clean stroke style, grotesk-compatible) |
| Install | `pnpm add lucide-react` |
| Usage | `import { Search, Bookmark, Clock } from "lucide-react"` |
| Styling | `<Search size={20} strokeWidth={1.5} className="text-[var(--fg-muted)]" />` |
| Customization | Stroke width, size, color via props |

**Fallback options (if a specific icon is missing):**
1. **Phosphor Icons** (`@phosphor-icons/react`) — more variants (duotone, fill), MIT
2. **Tabler Icons** (`@tabler/icons-react`) — 4500+, MIT
3. Inline SVG in `src/components/atoms/Icon/custom/*.svg` — only as last resort

**Rule:** One icon library per project. Lucide is primary. Extending requires a tracked exception in `DECISIONS.md`.

---

## 5. PRODUCT ENHANCEMENTS (Beyond MVP — optional but recommended)

These are stretch features I'd recommend layering **after** Phase 7 ships. They punch up usefulness without ballooning scope:

| # | Feature | Where it lives | Effort |
|---|---|---|---|
| E1 | **Heatmap overlay** — attention weights rendered over uploaded screen thumbnails | Simulation_Main, Insights tab | M |
| E2 | **Scenario compare** — split the graph canvas to show Best vs Worst side-by-side | Simulation_Main bottom bar | M |
| E3 | **Command palette (⌘K)** — jump between projects, switch scenario, run re-sim | Global | S |
| E4 | **Persona drill-down** — click a node, see which personas got stuck + why | GraphNode detail popover | S |
| E5 | **Accessibility lens** — toggle that re-runs the sim with motor/visual/cognitive impairment profiles | Config panel | M |
| E6 | **Design critique pre-pass** — Claude visually reviews uploaded screens before simulating, flags obvious UX issues | Simulation_Loading step 4 | S |
| E7 | **Node annotations** — designer-written notes anchored to nodes (not simulated; a scratchpad) | GraphCanvas | S |

**Scope guidance:** E3, E4, E7 are small and high-value — recommended inclusion in MVP+. E1, E2, E5, E6 are Phase 12 candidates.

---

## 6. PHASED EXECUTION

Each phase has: **Goal · Deliverables · Acceptance checklist**. Do not advance until the checklist passes. Run `pnpm typecheck && pnpm lint && pnpm build` at end of every phase.

### Phase 0 · Decide + Pre-flight (human-in-loop)
**Goal:** Lock decisions that can't be reversed cheaply later.
**Deliverables:**
- Confirm name (default: `simic`)
- Confirm deploy target (default: Vercel)
- User provides Anthropic API key (save to `.env.local`, never commit)
- User creates empty GitHub repo, provides URL
**Acceptance:**
- [ ] Name confirmed
- [ ] GitHub repo URL captured
- [ ] `ANTHROPIC_API_KEY` available locally
- [ ] Vercel account exists

### Phase 1 · Repo scaffold + skills + CI
**Goal:** An empty app that builds, types, lints, and deploys a "Hello simic" page.
**Deliverables:**
- `pnpm create vite@latest simic --template react-ts`
- Add `@geeklego/ui` as workspace dep (or npm dep if published)
- Create the 4 skills from §3 via `skill-creator`
- Write project-local `CLAUDE.md` that **supersedes** the workspace CLAUDE.md for this repo (state the design system rule, link this file)
- `.github/workflows/ci.yml` — typecheck + lint + build on PR
- `.gitignore` covers `.env*`, `dist/`, `node_modules/`, `.vercel/`
- `README.md` with project description + run instructions
- First commit, push to GitHub, connect Vercel
**Acceptance:**
- [ ] `pnpm dev` serves on localhost
- [ ] `pnpm build` succeeds
- [ ] Vercel preview URL is live
- [ ] CI passes on a test PR
- [ ] All 4 skills pass their evals

### Phase 2 · Token + theme system
**Goal:** Light/dark theme working end-to-end; all tokens wired.
**Deliverables:**
- `src/design-system/tokens.css` — colors, spacing, radii, type, shadows (from §2)
- `src/design-system/fonts.css` — Bodoni Moda, General Sans, Inter, JetBrains Mono
- `useTheme` hook + theme toggle atom
- Dot-grid utility class tested across light/dark
**Acceptance:**
- [ ] Theme toggle flips `<html data-theme>` and persists
- [ ] `simic-token-guard` passes on current codebase
- [ ] Dot-grid background renders correctly in both themes
- [ ] No raw hex outside `design-system/`

### Phase 3 · Atoms + Molecules (shared primitives)
**Goal:** All reusable small pieces exist, documented in Storybook.
**Deliverables (all from `@geeklego/ui` when possible, custom-wrapped only if needed):**
- Atoms: Button, Input, Textarea, Label, Badge, IconButton, Tooltip, Tag, Switch, Slider, RadioGroup, Checkbox, Icon (lucide wrapper)
- Molecules: FormField, Card, DropdownMenu, SearchBar, Accordion, StepperText, FileChip, Popover
- Each has a `.stories.tsx` with default + all variants + dark mode variant
**Acceptance:**
- [ ] Storybook runs; all components have stories
- [ ] All components keyboard-navigable
- [ ] All interactive elements have `aria-label` or `aria-labelledby`
- [ ] `simic-ui-critic` passes each story

### Phase 4 · Layouts + Navigation shell
**Goal:** PageLayout + Sidebar + TopNav shell works, empty routes render.
**Deliverables:**
- `PageLayout` organism (sidebar + main)
- `Sidebar` with: Projects, Bookmarked, Recent Activity, Trash
- `TopNav` with logo, search, profile, Create Project CTA
- `SplitLayout`, `CenteredLayout` organisms for wizard + loading
- TanStack Router file-based routes: `/`, `/projects/:id`, `/new/context`, `/new/config`, `/new/running`
**Acceptance:**
- [ ] All routes load without errors
- [ ] Sidebar active state works
- [ ] Mobile responsive: sidebar collapses to drawer at `< md`
- [ ] Keyboard: `Tab` order is logical across shell

### Phase 5 · Dashboard (Screen 4.1)
**Goal:** Dashboard from wireframe p1 is pixel-faithful + functional against localStorage.
**Deliverables:**
- `ProjectCard` custom component (thumbnail + title + last-modified + scenario tag + actions menu)
- Grid layout responsive (1 col mobile / 2 md / 3 lg)
- Search input filters client-side
- "Hey there, *designer*" heading with Bodoni italic on "designer"
- Empty state (no projects yet)
- Skeleton loading state
- RenameProjectModal + DeleteConfirmationModal (Screens 4.7, 4.8)
**Acceptance:**
- [ ] Matches wireframe spacing (audit against `Wireframe.pdf` p1)
- [ ] Create/rename/delete/pin flow works end-to-end against localStorage
- [ ] Search filters under 50ms
- [ ] `simic-pixel-perfect` passes

### Phase 6 · Project creation wizard (Screens 4.2, 4.3)
**Goal:** 3-step wizard: Context → Configure → Create.
**Deliverables:**
- `FileUploadDropzone` (react-dropzone; accepts images + PDF; shows filename + thumbnail + remove)
- Context textarea with validation
- Figma link input (URL validation)
- Config panel: Slider, MultiSelect, RegionMultiSelect (custom with Global toggle), RadioGroup
- Advanced config accordion
- Form state persisted across steps (Zustand)
- PDF screen extraction via `pdfjs-dist` → auto-ordered, drag-to-reorder
**Acceptance:**
- [ ] Cannot advance step 1 without context + 1 file
- [ ] All form controls keyboard-operable
- [ ] Uploaded PDF shows each page as an editable screen
- [ ] Config state round-trips via localStorage

### Phase 7 · Simulation workspace — the core (Screen 4.5)
**Goal:** The 3-panel resizable workspace works, graph renders real data, chat + config trigger dirty state.
**Deliverables:**
- Resizable panels (use `react-resizable-panels`)
- **Left panel:** Context header (editable), uploaded screens thumbnails, chat stream, input
- **Center panel:** React Flow canvas with dot-grid background, custom `GraphNode` variants (Success/Friction/Drop-off/Hesitation/Neutral), edge labels with `%`, edge tooltips for reason
- **Right panel:** Config panel mirroring Phase 6 config, sticky footer with Re-simulate CTA + "Changes not applied" helper
- **Bottom bar:** `ScenarioToggle` (segmented control: Best / Expected / Worst / New)
- **Insights drawer:** Key Issues / Root Causes / Recommendations (Card + List + Badge)
- **Loading screen:** Simulation_Loading with animated StepperText (Analyzing UI → Mapping intent → Simulating behavior)
- **Graph states:** Fresh / Outdated (overlay label) / Loading
- **Dirty state system:** any chat/config/file change flips `isDirty=true` in Zustand; graph gets "Outdated" overlay; Re-simulate CTA becomes primary
**Acceptance:**
- [ ] Graph renders with 20+ nodes smoothly (60fps pan/zoom)
- [ ] Dirty state triggers correctly on every input change
- [ ] Re-simulate clears dirty, swaps graph, updates insights
- [ ] Scenario toggle swaps graph data (4 scenarios)
- [ ] Chat history scrolls, auto-focuses latest
- [ ] Panel resize persists across reload

### Phase 8 · AI orchestration layer
**Goal:** Real simulations from Claude.
**Deliverables:**
- `src/services/ai/` — provider interface + Claude adapter + OpenAI adapter stub
- Prompt templates in `src/services/ai/prompts/`:
  - `parseDesign.ts` — describes uploaded screens, returns JSON of CTAs/inputs/nav
  - `simulate.ts` — takes config + screens + chat history, returns `{nodes, edges, insights}`
  - `refineFromChat.ts` — takes a user chat message, returns a structured change
- Server-side calls via Vercel Edge Functions (`/api/simulate`) — **never expose API key to client**
- Error handling: retry on 429, surface friendly error to user
- Request streaming where possible (for the "Mapping intent…" step feedback)
**Acceptance:**
- [ ] A full simulation from context upload to graph takes < 30s
- [ ] `ANTHROPIC_API_KEY` is never in client bundle (verify via `pnpm build && grep -r "sk-ant" dist/` returns 0)
- [ ] OpenAI adapter is a stub but plugs in without core changes
- [ ] Simulation outputs match the schema in §7 of the product brief

### Phase 9 · Export engine (Screen 4.6)
**Goal:** `ExportModal` works for all 3 formats.
**Deliverables:**
- Export as **TXT** — structured per §8 of product brief
- Export as **JSON** — `{nodes, edges, insights, meta}`
- Export as **PNG** — `html-to-image` on graph canvas + insights sidebar
- Filename: `{project-slug}-{scenario}-{YYYYMMDD}.{ext}`
**Acceptance:**
- [ ] All 3 exports download in a real browser
- [ ] PNG respects active theme
- [ ] JSON round-trips back into the app (import = restore project)

### Phase 10 · Polish pass
**Goal:** No "AI-generated UI" smell.
**Deliverables:**
- Manual spacing audit against wireframe + reference screenshots
- Motion pass (Framer Motion on modal enter, graph node appear, panel resize)
- Empty/loading/error states on every screen
- Keyboard shortcut map: `⌘/Ctrl+K` palette, `R` re-simulate, `E` export, `?` help
- Accessibility audit with `axe-core`; fix all serious+critical issues
- Copy pass: no generic "Click here," no emoji in UI labels
- Favicon + OpenGraph image
**Acceptance:**
- [ ] 0 axe serious+critical violations
- [ ] Lighthouse scores: Performance ≥ 90, Accessibility = 100, Best Practices ≥ 95
- [ ] `simic-ui-critic` passes all screens
- [ ] `simic-pixel-perfect` passes all screens

### Phase 11 · Deployment + handoff
**Goal:** simic.vercel.app (or custom domain) is live, documented, shareable.
**Deliverables:**
- Production deploy on Vercel with env vars set
- Custom domain wired (if user has one)
- README with: what it is, how to run locally, how to deploy, architecture diagram
- `CONTRIBUTING.md`
- GitHub repo: `main` protected, PRs required
- Analytics (Vercel Analytics, privacy-respecting)
- **Designer runbook** — `docs/runbook-for-designers.md` — step-by-step for non-devs (§8 below)
**Acceptance:**
- [ ] Public URL loads in under 2s
- [ ] User can log in, create a project, run a sim, export — end to end
- [ ] README renders correctly on GitHub
- [ ] Raksha can redeploy herself by pushing to `main`

---

## 7. FILE STRUCTURE

```
simic/
├── .claude/
│   └── skills/
│       ├── simic-ui-critic/
│       ├── simic-token-guard/
│       ├── simic-graph-canvas/
│       └── simic-pixel-perfect/
├── .github/workflows/ci.yml
├── CLAUDE.md                    # project-local, supersedes workspace
├── README.md
├── DECISIONS.md                 # ADR log
├── BLOCKERS.md                  # only if phases get stuck
├── docs/
│   └── runbook-for-designers.md
├── public/
├── src/
│   ├── api/                     # Vercel edge functions
│   │   └── simulate.ts
│   ├── components/
│   │   ├── atoms/
│   │   ├── molecules/
│   │   └── organisms/
│   │       ├── Sidebar/
│   │       ├── TopNav/
│   │       ├── GraphCanvas/
│   │       ├── ChatPanel/
│   │       ├── ConfigPanel/
│   │       └── InsightsDrawer/
│   ├── design-system/
│   │   ├── tokens.css
│   │   └── fonts.css
│   ├── features/
│   │   ├── dashboard/
│   │   ├── project-create/
│   │   └── simulation/
│   ├── lib/
│   │   ├── theme.ts
│   │   ├── storage.ts
│   │   └── shortcuts.ts
│   ├── services/
│   │   └── ai/
│   │       ├── provider.ts
│   │       ├── claude.ts
│   │       ├── openai.ts
│   │       └── prompts/
│   ├── stores/                  # Zustand
│   ├── routes/                  # TanStack Router
│   └── main.tsx
├── .env.example
├── .nvmrc
├── package.json
├── pnpm-lock.yaml
└── vite.config.ts
```

---

## 8. DESIGNER RUNBOOK (for Raksha — first-time shipper)

Include this as `docs/runbook-for-designers.md`. Claude Code should generate it with screenshots-of-what-to-do as placeholder references.

1. **Get an Anthropic API key** — console.anthropic.com → API Keys → Create Key → save to `.env.local` as `ANTHROPIC_API_KEY=sk-ant-...`
2. **Never share this key** — it's like a credit card for the API
3. **Create a GitHub repo** — github.com/new → name it `simic` → private initially is fine
4. **Install Node + pnpm** — nvm install 20 → `npm i -g pnpm@9.15.0`
5. **Clone + run** — `git clone <url>` → `cd simic` → `pnpm install` → `pnpm dev`
6. **Deploy** — vercel.com → Import Git Repository → select `simic` → add `ANTHROPIC_API_KEY` env var → Deploy
7. **To update the live site** — edit code → `git add . && git commit -m "..." && git push` → Vercel redeploys automatically
8. **To undo a mistake** — `git revert HEAD` then push
9. **If something breaks** — check Vercel → Deployments → Logs; or run `pnpm build` locally first

---

## 9. QUALITY BAR (DEFINITION OF DONE)

A feature is not done until:

- [ ] TypeScript strict passes
- [ ] Lint passes
- [ ] Storybook story exists for every custom component
- [ ] `simic-token-guard` passes
- [ ] `simic-ui-critic` passes
- [ ] Keyboard-navigable
- [ ] Works in light + dark
- [ ] Mobile layout reviewed at 375px width
- [ ] No `console.log`, no `any`, no `@ts-ignore` without a linked issue
- [ ] Commit message follows Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)

---

## 10. HARD CONSTRAINTS (from product requirement — do not violate)

- No auto-simulation — only manual `Re-simulate`
- No versioning system — chat stream is the only history
- No generic insights — every insight must anchor to a specific node/edge
- No black-box outputs — every node has a reason; every edge has a probability + reason
- No custom UI primitives outside `@geeklego/ui` — extend the library, don't sidestep it
- No inline styles, no magic numbers, no raw hex outside `design-system/`
- No icons outside `lucide-react` (see §4 for exception path)

---

## 11. RISK REGISTER

| Risk | Mitigation |
|---|---|
| `@geeklego/ui` missing a component we need | Extend the library as an internal package; log in `DECISIONS.md` |
| Claude API cost runs away during development | Cache sim results in localStorage; use `max_tokens` caps; add a `USAGE.md` tracker |
| React Flow performance tanks above 100 nodes | Virtualize with `onlyRenderVisibleElements`; lazy-load scenarios |
| First-time deploy env var issues | Phase 11 includes a smoke test that hits `/api/simulate` from production |
| Wireframe ambiguity blocks a screen | Log specific question in `BLOCKERS.md` and ask Raksha, don't improvise |

---

## 12. WHEN YOU FINISH

Post a final report at `/REPORT.md` containing:
1. What shipped vs what was deferred (link to §5 stretch features)
2. Known limitations
3. Next 5 recommended improvements (ordered by ROI)
4. Live URL
5. Time spent per phase
6. Any skills, prompts, or patterns worth reusing in future projects

---

## 13. IF YOU ARE BLOCKED

Do **not** improvise. Do **not** guess on:
- Design system choices (always `@geeklego/ui`)
- Copy voice (ask Raksha)
- Simulation logic quality — this is the #1 success factor per product brief §12
- API key / secrets handling

Write the blocker to `BLOCKERS.md` with: what you tried, what's unclear, what decision you need from Raksha. Stop and wait.

---

**End of brief. Begin with Phase 0.**
