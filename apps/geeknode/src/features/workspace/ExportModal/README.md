# ExportModal

Phase 9 export surface. Replaces the Export button's inline JSON download with a 3-format chooser:

| Format | Output |
|---|---|
| **TXT** | Structured plain-text summary (project meta, success rate, summary, distribution, friction/dropoff, recommendations, nodes, edges). |
| **JSON** | `{ meta, brief, nodes, edges, insights, scenarios, cumulative }` — round-trippable payload. |
| **PDF** | Two-page report. Page 1: graph canvas (xyflow controls + minimap hidden, fitView called before capture). Page 2: a dedicated `<InsightsReport>` rendered off-screen at 1200px wide, containing all insight sections (success rate, summary, full distribution with bars + scenario definitions, where users struggle, recommendations). |

## Filename pattern

```
{project-slug}-{scenario}-{YYYYMMDD}.{ext}
```

The date is sourced from `sim.lastRunAt`, not `Date.now()`, so the filename matches the snapshot.

## DOM contract

The PDF path queries:

- `[data-export-target="graph"]` — the graph canvas wrapper (set by `ProjectWorkspace`)

The insights page is captured from a portal-mounted `<InsightsReport>` rendered off-screen during capture, then unmounted.

## Graph capture details

- **Hide controls / minimap** — body gets `.geeknode-exporting`, which hides every `[data-export-hide]` element via the rule appended to `geeknode-theme.css`. Both `<Controls>` and `<MiniMap>` carry that attribute.
- **Fit all nodes** — `ExportModal` dispatches `geeknode:fit-view` on `window`. `ExportFitViewBridge` (mounted inside `ReactFlowProvider` in `GraphCanvas`) listens and calls `fitView({ padding: 0.15, duration: 0 })`. Then we wait one rAF + 250ms for xyflow to commit before capturing.

## Insights page details

`InsightsReport` is a print-quality layout (separate file, same folder) that mirrors the on-screen Insights tab but at fixed 1200px width with no scroll. Includes header strip with project meta, success-rate hero, summary, full distribution bars, friction + drop-off cards, recommendations, and a generated-by footer.

## Theme

`html-to-image` uses live computed styles, so the active `[data-theme]` is captured automatically. The page's `--site-bg` is used as the snapshot background.

## Props

| Prop | Type | Notes |
|---|---|---|
| `isOpen` | `boolean` | Controlled by `ProjectWorkspace`. |
| `onClose` | `() => void` | Closes on backdrop, escape, cancel, and after every successful download. |
| `projectName` | `string` | Used in slug, modal header, and report header. |
| `projectId` | `string` | JSON `meta.projectId` for round-trip. |
| `sim` | `ProjectSimulation` | All scenarios + cumulative insights. |
| `totalUsers` | `number` | Sourced from `useProjectConfigStore`. |
| `briefContext?` | `string` | Surfaced in TXT and JSON. |

## Accessibility

- `role="radiogroup"` on the format chooser, `role="radio"` + `aria-checked` per option.
- Live `role="alert"` for export errors (e.g. capture timeout).
- `aria-busy` on the download button during PDF capture.
- Off-screen report carries `aria-hidden="true"` so it never reaches AT.
- Modal traps focus + closes on Escape (inherited from `@geeklego/ui` Modal).
