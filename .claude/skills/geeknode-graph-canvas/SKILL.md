---
name: geeknode-graph-canvas
description: Rules for building and modifying the GraphCanvas organism — GeekNode's @xyflow/react-based simulation view. Covers node types, edge semantics, layout algorithm, interaction patterns, and accessibility. Invoke when the user asks to "build the graph", "add a node type", "update graph styling", or when working on anything under components/organisms/GraphCanvas.
---

# geeknode-graph-canvas

The GraphCanvas is the core of GeekNode — it renders the user-flow simulation as a directed graph with behavioural annotations.

## When to invoke
- Creating `components/organisms/GraphCanvas/**`
- Adding or modifying a node type (success, friction, dropoff, hesitation, step)
- Changing layout algorithm, edge routing, or zoom/pan behaviour
- Any a11y work on the canvas (keyboard nav, screen reader summary)

## Stack lock
- **@xyflow/react** (React Flow) is the only canvas library allowed
- Layout: `dagre` (imported via `@dagrejs/dagre`) for top-down / left-right auto-layout
- Export: `html-to-image` for PNG/SVG export
- No manual SVG — all node rendering goes through React Flow's node registry

## Node types

| Type | Semantic | Color token | Shape | When |
|---|---|---|---|---|
| `step` | neutral screen/step | `--site-fg` | rounded rect | default per flow step |
| `success` | user completed goal | `--node-color-success` | rounded rect + check icon | terminal success state |
| `friction` | user slowed / confused | `--node-color-friction` | rounded rect + alert-triangle | slow zones |
| `dropoff` | user abandoned | `--node-color-dropoff` | rounded rect + x-circle | abandonment |
| `hesitation` | user paused ≥ 3s | `--node-color-hesitation` | rounded rect + clock | measurable pauses |

Each node type is a separate file under `components/organisms/GraphCanvas/nodes/` — same 5-file pattern.

## Edge semantics
- Solid edge — expected path
- Dashed edge — alternate / branching path
- Thickness — relative traffic weight (min 1px, max 4px, driven by `weight: number` on edge data)
- Label — optional event name or probability (`"85%"`, `"on click"`)

## Layout rules
- Default orientation: left-to-right (`dagre.rankdir = "LR"`)
- User can toggle top-down (`"TB"`) via a toolbar control
- Node spacing: `--spacing-layout-sm` between ranks, `--spacing-layout-xs` between siblings
- Auto-fit viewport on mount; preserve zoom on re-render

## Interaction
- Click node → opens Inspector panel (separate organism) with node details
- Hover node → highlights incoming + outgoing edges
- Drag node → snaps to grid (8px); persists position in Zustand store
- Space + drag → pan; scroll → zoom (standard React Flow defaults)
- `Cmd/Ctrl + E` → export PNG; `Cmd/Ctrl + Shift + E` → export SVG

## Accessibility (CRITICAL)
- Canvas has `role="application"` with `aria-label="User flow graph"`
- Every node is keyboard-focusable via Tab
- Arrow keys navigate to connected nodes (via `useRovingTabindex` from `@geeklego/ui/utils/keyboard`)
- Enter on focused node opens Inspector
- A `<VisuallyHidden>` summary list below the canvas enumerates every node + its connections for screen readers
- Color is NEVER the sole carrier — every node type has a distinct icon
- Minimum contrast 4.5:1 for node labels against node background

## Performance
- Memoize every custom node component with `memo(forwardRef(...))` (atom rules still apply)
- Use `nodeTypes` and `edgeTypes` as module-scope constants (never inline — causes full re-render)
- Debounce position updates to the store at 16ms
- `perf-contain-content` on the canvas wrapper

## Export
- PNG: `html-to-image.toPng(canvasRef.current, { backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--site-bg') })`
- SVG: `html-to-image.toSvg(...)` with same background resolution
- Filename: `geeknode-<flow-slug>-<YYYYMMDD>.png`

## Reference
- `SIMIC_BUILD_BRIEF.md` §graph-node-semantics, §phase 6 (simulation view)
- `apps/geeknode/src/design-system/geeknode-theme.css` — `--node-color-*` tokens
- `packages/geeklego-ui/components/utils/keyboard/` — roving tabindex hook
