import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  MiniMap,
  useReactFlow,
  useStore,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import { Sparkles } from "lucide-react";
import { FlowNode } from "./FlowNode";
import type { FlowEdge, FlowNode as FlowNodeT, GraphCanvasProps } from "./GraphCanvas.types";

/**
 * FigDotGrid — FigJam-style dot grid that pans with the canvas but does NOT
 * scale with zoom. Subscribes to React Flow's viewport translate (x, y) and
 * applies it to background-position so dots track panning. The dot size and
 * gap stay fixed in screen pixels, so they remain visible at any zoom level.
 */
const FigDotGrid = memo(function FigDotGrid() {
  const tx = useStore((s) => s.transform[0]);
  const ty = useStore((s) => s.transform[1]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage:
          "radial-gradient(circle, var(--site-border) 1.1px, transparent 1.3px)",
        backgroundSize: "20px 20px",
        backgroundPosition: `${tx}px ${ty}px`,
      }}
    />
  );
});

// MUST be module-scope constants — inline objects cause full re-renders
const NODE_TYPES: NodeTypes = { flow: FlowNode };
const EDGE_TYPES: EdgeTypes = {};

/**
 * ExportFitViewBridge — bridges PDF export with React Flow's viewport API.
 * Mounted inside <ReactFlowProvider>, listens for a `geeknode:fit-view` event
 * dispatched by ExportModal before capture and calls `fitView()` so all nodes
 * fit within the canvas frame regardless of pan/zoom state.
 */
const ExportFitViewBridge = memo(function ExportFitViewBridge() {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const onFit = () => {
      // Padding leaves whitespace so nodes don't kiss the frame edge.
      fitView({ padding: 0.15, duration: 0 });
    };
    window.addEventListener("geeknode:fit-view", onFit);
    return () => window.removeEventListener("geeknode:fit-view", onFit);
  }, [fitView]);
  return null;
});
ExportFitViewBridge.displayName = "ExportFitViewBridge";

const PRO_OPTIONS = { hideAttribution: true } as const;

/**
 * GraphCanvas — React Flow wrapper for the simulation view.
 *
 * Navigation (Figma-like):
 *   - Two-finger trackpad scroll  → pan
 *   - ⌘/Ctrl + scroll             → zoom
 *   - Pinch                       → zoom
 *   - Drag empty canvas           → pan
 *   - Drag node                   → reposition (snap-to-grid 8px)
 *   - +/- controls (bottom-right) → zoom in/out / fit-view
 *
 * a11y: canvas exposes role="application" + aria-label; every node is
 * keyboard-focusable; selected nodes get a 2px primary outline.
 */
export const GraphCanvas = memo(function GraphCanvas({
  nodes,
  edges,
  outdated = false,
  loading = false,
  className,
  ariaLabel = "User flow graph",
}: GraphCanvasProps) {
  /* ─── Roving tabindex ────────────────────────────────────────────
   * Tab into the canvas lands on the first node (seq=0). Arrow keys
   * (Left/Right/Up/Down + Home/End) move focus between nodes without
   * cycling the rest of the page tab order. Each FlowNode reads
   * `_seq` + `_focused` from data and sets tabIndex accordingly.
   * ────────────────────────────────────────────────────────────── */
  const [focusedSeq, setFocusedSeq] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const focusNodeAt = useCallback(
    (nextSeq: number) => {
      const clamped = Math.max(0, Math.min(nodes.length - 1, nextSeq));
      setFocusedSeq(clamped);
      // Defer focus to next paint so the new tabIndex=0 is in place.
      window.requestAnimationFrame(() => {
        const el = wrapperRef.current?.querySelector(
          `[data-node-seq="${clamped}"]`
        ) as HTMLElement | null;
        el?.focus({ preventScroll: false });
      });
    },
    [nodes.length]
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target?.matches?.("[data-node-seq]")) return;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
          e.preventDefault();
          focusNodeAt(focusedSeq + 1);
          break;
        case "ArrowLeft":
        case "ArrowUp":
          e.preventDefault();
          focusNodeAt(focusedSeq - 1);
          break;
        case "Home":
          e.preventDefault();
          focusNodeAt(0);
          break;
        case "End":
          e.preventDefault();
          focusNodeAt(nodes.length - 1);
          break;
      }
    },
    [focusedSeq, focusNodeAt, nodes.length]
  );

  const positionedNodes: FlowNodeT[] = useMemo(
    () =>
      nodes.map((n, i) => ({
        ...n,
        data: { ...n.data, _seq: i, _focused: i === focusedSeq },
      })),
    [nodes, focusedSeq]
  );

  // Map weight → strokeWidth and variant → strokeDasharray on edges.
  const styledEdges: FlowEdge[] = useMemo(
    () =>
      edges.map((e) => {
        const weight = Math.min(4, Math.max(1, e.data?.weight ?? 1.5));
        const dash = e.data?.variant === "dashed" ? "6 4" : undefined;
        return {
          ...e,
          type: "smoothstep",
          animated: false,
          style: {
            stroke: "var(--site-fg-muted)",
            strokeWidth: weight,
            strokeDasharray: dash,
            ...e.style,
          },
          labelBgStyle: {
            fill: "var(--site-surface)",
            stroke: "var(--site-border)",
            strokeWidth: 1,
          },
          labelBgPadding: [6, 4] as [number, number],
          labelBgBorderRadius: 4,
          labelStyle: {
            fill: "var(--site-fg)",
            fontSize: 11,
            fontWeight: 500,
          },
        };
      }),
    [edges]
  );

  return (
    <div
      ref={wrapperRef}
      role="application"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={[
        "relative h-full w-full overflow-hidden bg-[var(--site-bg)]",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      {loading ? (
        <div
          aria-live="assertive"
          aria-busy="true"
          className="pointer-events-auto absolute inset-0 z-20 flex flex-col items-center justify-center gap-[var(--space-3)] bg-[color-mix(in_oklab,_var(--site-bg)_85%,_transparent)] backdrop-blur-[2px]"
        >
          <span
            aria-hidden="true"
            className="grid h-12 w-12 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-action-primary)_12%,_transparent)] text-[var(--color-action-primary)]"
          >
            <Sparkles size={22} strokeWidth={1.5} className="animate-pulse" />
          </span>
          <p className="font-display text-base text-[var(--site-fg)]">
            Re-running the simulation…
          </p>
          <p className="text-xs text-[var(--site-fg-muted)]">
            Re-mapping intent and replaying scenarios.
          </p>
        </div>
      ) : null}

      {outdated && !loading ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute start-1/2 top-[var(--space-4)] z-10 -translate-x-1/2 select-none rounded-[var(--radius-full)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-4)] py-[var(--space-2)] text-xs font-medium text-[var(--site-fg)] shadow-[var(--shadow-md)]"
        >
          <span className="inline-flex items-center gap-[var(--space-2)]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-full)] bg-[var(--node-color-friction)]"
            />
            Outdated · re-simulate to refresh
          </span>
        </div>
      ) : null}
      <ReactFlowProvider>
        <FigDotGrid />
        <ReactFlow
          /* When outdated, dim the canvas slightly to communicate staleness. */
          style={outdated && !loading ? { opacity: 0.55 } : undefined}
          nodes={positionedNodes}
          edges={styledEdges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          /* ── Figma-style navigation ── */
          panOnScroll
          panOnDrag
          zoomOnScroll={false}
          zoomOnPinch
          zoomOnDoubleClick={false}
          zoomActivationKeyCode={["Meta", "Control"]}
          panActivationKeyCode={null}
          minZoom={0.2}
          maxZoom={2}
          /* ── viewport ── */
          fitView
          fitViewOptions={{ padding: 0.2, minZoom: 0.4, maxZoom: 1.2 }}
          /* ── grid snap ── */
          snapToGrid
          snapGrid={[8, 8]}
          /* ── selection ── */
          nodesDraggable
          nodesConnectable={false}
          elementsSelectable
          /* ── misc ── */
          proOptions={PRO_OPTIONS}
          deleteKeyCode={null}
          multiSelectionKeyCode={["Meta", "Shift"]}
        >
          <ExportFitViewBridge />
          <Controls
            data-export-hide=""
            position="bottom-right"
            showInteractive={false}
            className="!rounded-[var(--radius-md)] !border !border-[var(--site-border)] !bg-[var(--site-surface)] !shadow-[var(--shadow-md)]"
          />
          <MiniMap
            data-export-hide=""
            position="top-right"
            pannable
            zoomable
            maskColor="color-mix(in oklab, var(--site-bg) 70%, transparent)"
            className="!rounded-[var(--radius-md)] !border !border-[var(--site-border)] !bg-[var(--site-surface)]"
            nodeColor={(n) => {
              const kind = (n.data as { kind?: string } | undefined)?.kind;
              switch (kind) {
                case "success":    return "var(--node-color-success)";
                case "friction":   return "var(--node-color-friction)";
                case "dropoff":    return "var(--node-color-dropoff)";
                case "hesitation": return "var(--node-color-hesitation)";
                default:           return "var(--site-fg-muted)";
              }
            }}
          />
        </ReactFlow>
      </ReactFlowProvider>

      {/* Screen-reader summary — never visible, but enumerated for AT users. */}
      <ul className="sr-only" aria-label="Graph node summary">
        {nodes.map((n) => {
          const out = edges.filter((e) => e.source === n.id);
          return (
            <li key={n.id}>
              {n.data.kind} node: {n.data.label}.
              {n.data.sublabel ? ` ${n.data.sublabel}.` : ""}
              {out.length
                ? ` Connects to ${out
                    .map((e) => {
                      const target = nodes.find((x) => x.id === e.target);
                      return target ? `${target.data.label}${e.label ? ` (${e.label})` : ""}` : "";
                    })
                    .filter(Boolean)
                    .join(", ")}.`
                : " Terminal node."}
            </li>
          );
        })}
      </ul>
    </div>
  );
});
GraphCanvas.displayName = "GraphCanvas";
