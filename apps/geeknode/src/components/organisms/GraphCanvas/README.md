# GraphCanvas

The core simulation view — renders a user flow as a directed graph using
`@xyflow/react`. Five node kinds (`step`, `success`, `friction`, `dropoff`,
`hesitation`) per the `geeknode-graph-canvas` skill.

## Usage

```tsx
import { GraphCanvas } from "@/components/organisms/GraphCanvas/GraphCanvas";
import mockData from "@/components/organisms/GraphCanvas/mock-data.json";

<GraphCanvas nodes={mockData.nodes} edges={mockData.edges} />
```

## Navigation (Figma-style)

| Gesture | Action |
|---|---|
| Two-finger trackpad scroll | Pan |
| ⌘ / Ctrl + scroll | Zoom |
| Pinch | Zoom |
| Drag empty canvas | Pan |
| Drag node | Reposition (snap-to-grid 8px) |
| +/− buttons (bottom-right) | Zoom in/out, fit view |
| Mini-map (top-right) | Pannable, zoomable overview |

## Accessibility

- Canvas wrapper has `role="application"` and an `aria-label`.
- Every node is keyboard-focusable; focus ring uses `--color-action-primary`.
- Selected nodes show a 2px primary outline.
- A `<VisuallyHidden>` summary list below the canvas enumerates every node and
  its outgoing edges for screen-reader users.
- Color is never the sole carrier — every kind has a distinct icon.

## Tokens

All colors come from `--node-color-*` and `--site-*` tokens. No hex.

## Layout

Positions are absolute and pre-laid-out by the caller. A future commit will add
`@dagrejs/dagre` for automatic LR/TB layout when nodes/edges arrive from the AI.
