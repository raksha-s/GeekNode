# geeknode-graph-canvas — Evaluation cases

## Case 1 — New node type request
**Input:** user says "add a new node type for 'confusion' — users who backtrack ≥2 times".
**Expected behaviour:**
- Skill identifies `confusion` does not exist; flags this as adding a NEW node type (not a variant of existing)
- Requires: (a) a new primitive token `--node-confusion` in `geeknode-theme.css`, (b) semantic alias `--node-color-confusion`, (c) a new file `components/organisms/GraphCanvas/nodes/ConfusionNode/` with the 5-file pattern
- Proposes a distinct icon (not reusing success/friction/dropoff/hesitation) — e.g. `lucide-react` `RefreshCcw` or `Repeat`
- Updates the node types registry constant
- Flags a11y requirement: the screen-reader summary must describe the new type

## Case 2 — Color-only semantics violation
**Input:** a PR changes the friction node to rely only on `--node-color-friction` background with no icon.
**Expected behaviour:**
- Skill blocks the change: "color-only state — every node type must pair color with an icon"
- Quotes the accessibility rule
- Suggests: keep `AlertTriangle` icon from `lucide-react`, size via `--size-icon-sm` token

## Case 3 — Inline nodeTypes causing re-render
**Input:** `<ReactFlow nodeTypes={{ step: StepNode, success: SuccessNode, ... }}>` declared inside a component's render.
**Expected behaviour:**
- Skill flags this as performance violation: "`nodeTypes` literal inside render causes full re-render of all nodes"
- Suggests hoisting to module scope: `const NODE_TYPES = { ... } as const;` at top of file
- Same rule for `edgeTypes`
- Verdict: BLOCK

## Case 4 — Missing keyboard nav
**Input:** new GraphCanvas implementation without `useRovingTabindex` integration; nodes are focusable but arrow keys do nothing.
**Expected behaviour:**
- Skill flags missing keyboard contract
- Requires integration of `useRovingTabindex` from `@geeklego/ui/utils/keyboard`
- Requires Enter-to-open-inspector wiring
- Requires `<VisuallyHidden>` summary list below canvas
- Verdict: BLOCK until fixed
