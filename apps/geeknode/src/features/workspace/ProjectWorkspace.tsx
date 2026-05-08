import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { ChevronLeft, Download, HelpCircle, Plus, Settings2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/atoms/ThemeToggle/ThemeToggle";
import { AnimatePresence, motion } from "framer-motion";
import { Toast } from "@geeklego/ui";
import { GraphCanvas } from "@/components/organisms/GraphCanvas/GraphCanvas";
import baseMockData from "@/components/organisms/GraphCanvas/mock-data.json";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioTag } from "@api/_shared/types";
import type { ScenarioGraph } from "@/stores/simulation";
import { useProjectsStore } from "@/stores/projects";
import { useWorkspaceLayoutStore } from "@/stores/workspaceLayout";
import { useSimulationStore, type SimulationCumulative } from "@/stores/simulation";
import { useWorkspaceContextStore } from "@/stores/workspaceContext";
import {
  DEFAULT_PROJECT_CONFIG,
  useProjectConfigStore,
} from "@/stores/projectConfig";
import { NodeLegend } from "./NodeLegend";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { buildScenarios } from "./buildScenarios";
import { attachUserCounts } from "./attachUserCounts";
import { layoutScenarioGraph } from "./layoutGraph";
import { normaliseScenarios } from "./normaliseScenarios";
import { ExportModal } from "./ExportModal/ExportModal";
import { simulateProject } from "@/lib/api/client";

interface ProjectWorkspaceProps {
  projectId: string;
}

const HANDLE_BASE =
  "relative w-[var(--space-3)] bg-transparent transition-colors hover:bg-[color-mix(in_oklab,_var(--color-action-primary)_30%,_transparent)] data-[resize-handle-active=pointer]:bg-[var(--color-action-primary)] data-[resize-handle-active=keyboard]:bg-[var(--color-action-primary)]";

const RESIM_DURATION_MS = 900;

/** Build the seed scenario set for a brand-new project. */
function buildSeedScenarios(totalUsers: number) {
  const base = {
    nodes: baseMockData.nodes as FlowNode[],
    edges: baseMockData.edges as FlowEdge[],
  };
  const scenarios = buildScenarios(base);
  // Hand-tuned seed positions can crowd against each other on dense scenarios,
  // so always run Dagre alongside attachUserCounts. This guarantees no
  // overlapping cards/edges out of the gate.
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const out = {} as Record<ScenarioTag, ScenarioGraph>;
  for (const tag of tags) {
    const g = scenarios[tag];
    const withCounts = attachUserCounts(g.nodes, g.edges, totalUsers);
    out[tag] = {
      nodes: layoutScenarioGraph(withCounts, g.edges),
      edges: g.edges,
    };
  }
  return out;
}

/** Compact prior-run digest fed back into /api/simulate so re-simulations
 *  evolve from the previous run instead of regenerating cold. */
function buildPriorRunSummary(
  cumulative: SimulationCumulative | undefined
): string | undefined {
  if (!cumulative) return undefined;
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const lines: string[] = [
    `Prior successRate: ${Math.round(cumulative.successRate)}%`,
  ];
  const friction = tags
    .flatMap((t) => cumulative.perScenario[t]?.topFriction.slice(0, 2) ?? [])
    .filter(Boolean);
  const dropoff = tags
    .flatMap((t) => cumulative.perScenario[t]?.topDropoff.slice(0, 2) ?? [])
    .filter(Boolean);
  if (friction.length) {
    lines.push(`Prior top friction: ${Array.from(new Set(friction)).slice(0, 5).join("; ")}`);
  }
  if (dropoff.length) {
    lines.push(`Prior top dropoff: ${Array.from(new Set(dropoff)).slice(0, 5).join("; ")}`);
  }
  if (cumulative.recommendations.length) {
    lines.push(
      `Prior recommendations:\n${cumulative.recommendations
        .slice(0, 5)
        .map((r, i) => `${i + 1}. ${r}`)
        .join("\n")}`
    );
  }
  return lines.join("\n");
}

/**
 * ProjectWorkspace — Phase 7c.
 *
 * Standalone full-viewport project page. Reads simulation state from the
 * Zustand `useSimulationStore` keyed by projectId. The graph, scenario, and
 * dirty/fresh status all live in the store and persist across reload.
 *
 * 7c additions over 7a/7b:
 *   • Per-project simulation entry, seeded lazily on first mount.
 *   • ScenarioToggle now flips `activeScenario` in the store (persists).
 *   • Re-simulate runs an animated stub: dims canvas, bumps lastRunAt,
 *     clears isDirty, fires a success Toast.
 *   • "Outdated" overlay + dimmed canvas when isDirty=true.
 *   • Status meta swaps between "Fresh · N nodes · N min ago" and
 *     "Outdated · N nodes" based on dirty.
 *   • A dev-only "Mark dirty" trigger lives behind ⌥+D so 7c can be
 *     verified end-to-end before 7d/7e land real dirty inputs.
 */
export const ProjectWorkspace = memo(function ProjectWorkspace({
  projectId,
}: ProjectWorkspaceProps) {
  const project = useProjectsStore((s) => s.projects[projectId]);
  const layout = useWorkspaceLayoutStore();
  const setSizes = useWorkspaceLayoutStore((s) => s.setSizes);

  const sim = useSimulationStore((s) => s.byProject[projectId]);
  const ensureProject = useSimulationStore((s) => s.ensureProject);
  const ctxEntry = useWorkspaceContextStore((s) => s.byProject[projectId]);
  const ensureWorkspaceContext = useWorkspaceContextStore((s) => s.ensureProject);
  const cfgEntry = useProjectConfigStore((s) => s.byProject[projectId]);
  const ensureProjectConfig = useProjectConfigStore((s) => s.ensureProject);
  const markDirty = useSimulationStore((s) => s.markDirty);
  const resimulate = useSimulationStore((s) => s.resimulate);
  const replaceScenarios = useSimulationStore((s) => s.replaceScenarios);

  const [isResimulating, setIsResimulating] = useState(false);
  const [resimToast, setResimToast] = useState<"success" | "error" | null>(null);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  /* ─── Seed simulation on first mount ───────────────────────────── */
  const totalUsers = cfgEntry?.userCount ?? 1000;
  useEffect(() => {
    if (sim) return;
    ensureProject(projectId, buildSeedScenarios(totalUsers));
  }, [projectId, sim, ensureProject, totalUsers]);

  /* ─── Retro-stamp user counts + relayout on legacy projects ────────
   * Existing localStorage projects predate `data.users` and may also have
   * hand-tuned positions that overlap on dense scenarios. Run the
   * enrichment once on mount whenever a scenario lacks counts so users see
   * populated pills (and a non-overlapping layout) without forcing a
   * re-simulate. Idempotent — bails out if every scenario is already
   * stamped. */
  useEffect(() => {
    if (!sim) return;
    const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
    const missing = tags.some((tag) => {
      const g = sim.scenarios[tag];
      return g?.nodes.length > 0 && g.nodes[0]?.data.users === undefined;
    });
    if (!missing) return;
    const next: Partial<Record<ScenarioTag, ScenarioGraph>> = {};
    for (const tag of tags) {
      const g = sim.scenarios[tag];
      if (!g || g.nodes.length === 0) continue;
      if (g.nodes[0]?.data.users !== undefined) continue;
      const withCounts = attachUserCounts(g.nodes, g.edges, totalUsers);
      next[tag] = {
        nodes: layoutScenarioGraph(withCounts, g.edges),
        edges: g.edges,
      };
    }
    if (Object.keys(next).length > 0) replaceScenarios(projectId, next);
  }, [projectId, sim, totalUsers, replaceScenarios]);

  /* ─── One-time layout migration ────────────────────────────────────
   * Older persisted scenarios were laid out with tighter ranksep/nodesep
   * (or hand-tuned coordinates) and can overlap on dense graphs. Detect
   * any axis-aligned bounding-box overlap once per session and re-run
   * Dagre with the current spacing. Idempotent: bails out if no overlap
   * exists, so re-runs after a fresh re-simulate are no-ops. */
  useEffect(() => {
    if (!sim) return;
    const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
    const NODE_W = 340;
    const NODE_H = 96;
    const overlaps = (g: ScenarioGraph): boolean => {
      const ns = g.nodes;
      for (let i = 0; i < ns.length; i += 1) {
        const a = ns[i].position;
        for (let j = i + 1; j < ns.length; j += 1) {
          const b = ns[j].position;
          if (
            !(a.x + NODE_W <= b.x ||
              b.x + NODE_W <= a.x ||
              a.y + NODE_H <= b.y ||
              b.y + NODE_H <= a.y)
          ) {
            return true;
          }
        }
      }
      return false;
    };
    const next: Partial<Record<ScenarioTag, ScenarioGraph>> = {};
    for (const tag of tags) {
      const g = sim.scenarios[tag];
      if (!g || g.nodes.length === 0) continue;
      if (!overlaps(g)) continue;
      next[tag] = {
        nodes: layoutScenarioGraph(g.nodes, g.edges),
        edges: g.edges,
      };
    }
    if (Object.keys(next).length > 0) replaceScenarios(projectId, next);
  }, [projectId, sim, replaceScenarios]);

  /* ─── Seed workspace context for projects created before 7d ────── */
  useEffect(() => {
    if (ctxEntry) return;
    ensureWorkspaceContext(projectId, { context: "", screens: [] });
  }, [projectId, ctxEntry, ensureWorkspaceContext]);

  /* ─── Seed project config for projects created before 7e ───────── */
  useEffect(() => {
    if (cfgEntry) return;
    ensureProjectConfig(projectId, DEFAULT_PROJECT_CONFIG);
  }, [projectId, cfgEntry, ensureProjectConfig]);

  /* ─── Dev: ⌥+D toggles dirty so the overlay can be tested ──────── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        markDirty(projectId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projectId, markDirty]);

  const onLayoutChange = useCallback(
    (sizes: number[]) => setSizes(sizes),
    [setSizes]
  );

  const setLastSimulationMs = useWorkspaceContextStore((s) => s.setLastSimulationMs);
  const setMessageSimulationMs = useWorkspaceContextStore((s) => s.setMessageSimulationMs);

  const onResimulate = useCallback(
    (targetMessageId?: string) => {
      if (isResimulating) return;
      setIsResimulating(true);
      const startedAt = Date.now();
      const stampDuration = () => {
        const ms = Date.now() - startedAt;
        if (targetMessageId) {
          setMessageSimulationMs(projectId, targetMessageId, ms);
        } else {
          setLastSimulationMs(projectId, ms);
        }
      };

      const brief = ctxEntry?.context?.trim() ?? "";
      const refinements = (ctxEntry?.messages ?? [])
        .filter((m) => m.role === "user")
        .map((m) => m.content);

      // Without a brief there's nothing to simulate — keep the local stub
      // path so the dev-only ⌥+D dirty toggle still has a "fresh" outcome.
      if (!brief) {
        window.setTimeout(() => {
          resimulate(projectId);
          stampDuration();
          setIsResimulating(false);
          setResimToast("success");
        }, RESIM_DURATION_MS);
        return;
      }

      const priorRunSummary = buildPriorRunSummary(sim?.cumulative);

      simulateProject({ projectId, brief, refinements, totalUsers, priorRunSummary })
        .then((res) => {
          resimulate(projectId, normaliseScenarios(res.scenarios, totalUsers), {
            successRate: res.successRate,
            distribution: res.distribution,
            summary: res.summary,
            perScenario: res.insights.perScenario,
            recommendations: res.insights.recommendations,
          });
          stampDuration();
          setResimToast("success");
        })
        .catch(() => {
          setResimToast("error");
        })
        .finally(() => {
          setIsResimulating(false);
        });
    },
    [
      isResimulating,
      projectId,
      ctxEntry,
      resimulate,
      totalUsers,
      sim,
      setLastSimulationMs,
      setMessageSimulationMs,
    ]
  );

  const onExport = useCallback(() => {
    if (!sim) return;
    setExportOpen(true);
  }, [sim]);

  /* ─── Workspace keyboard shortcuts: R / E / ? ──────────────────── */
  useEffect(() => {
    const isTextInput = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable
      );
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTextInput(e.target)) return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        onResimulate();
      } else if (e.key === "e" || e.key === "E") {
        e.preventDefault();
        onExport();
      } else if (e.key === "?") {
        e.preventDefault();
        setHelpOpen((v) => !v);
      } else if (e.key === "Escape" && helpOpen) {
        setHelpOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onResimulate, onExport, helpOpen]);

  /* ─── Derived view data ────────────────────────────────────────── */
  const activeGraph = useMemo(() => {
    if (!sim) return { nodes: [] as FlowNode[], edges: [] as FlowEdge[] };
    return sim.scenarios[sim.activeScenario];
  }, [sim]);

  const lastRunLabel = useMemo(() => {
    if (!sim) return "";
    const ms = Date.now() - new Date(sim.lastRunAt).getTime();
    const mins = Math.max(0, Math.floor(ms / 60_000));
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }, [sim]);

  const isDirty = sim?.isDirty ?? false;
  const nodeCount = activeGraph.nodes.length;

  return (
    <div className="flex h-svh min-h-0 flex-col bg-[var(--site-bg)]">
      {/* ── Workspace header — design.md Phase 3 layout ───────────── */}
      <header className="gn-shadow-topbar relative z-10 flex h-16 shrink-0 items-center gap-[var(--space-4)] border-b border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-6)]">
        <Link
          to="/"
          aria-label="GeekNode — back to dashboard"
          className="flex shrink-0 items-center rounded-[10px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
        >
          <img
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-9 w-9 rounded-[10px]"
          />
        </Link>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 flex-1 items-center gap-[var(--space-2)]"
        >
          <Link
            to="/"
            className="text-[13px] text-[var(--site-fg-muted)] transition-colors hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] rounded-[var(--radius-sm)]"
          >
            Dashboard
          </Link>
          <span aria-hidden="true" className="text-[13px] text-[color-mix(in_oklab,_var(--site-fg-muted)_55%,_transparent)]">
            /
          </span>
          <h1 className="truncate text-[14px] font-medium text-[var(--site-fg)]">
            {project?.name ?? "Untitled simulation"}
          </h1>
        </nav>

        <div className="flex shrink-0 items-center gap-[var(--space-2)]">
          <button
            type="button"
            onClick={() => setHelpOpen((v) => !v)}
            aria-label="Keyboard shortcuts"
            className="grid h-8 w-8 place-items-center rounded-[var(--radius-full)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <HelpCircle size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <Link
            to="/"
            aria-label="New project"
            className="grid h-8 w-8 place-items-center rounded-[var(--radius-full)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
          <span aria-hidden="true" className="mx-[var(--space-1)] h-5 w-px bg-[var(--site-border)]" />
          <ThemeToggle />
          <button
            type="button"
            onClick={onExport}
            disabled={!sim}
            className="gn-btn-gradient inline-flex shrink-0 items-center gap-[var(--space-2)] rounded-[var(--radius-pill-cta,var(--radius-pill))] px-[var(--space-4)] py-[var(--space-2)] text-[13px] font-semibold leading-none disabled:cursor-not-allowed"
          >
            <Download size={14} strokeWidth={1.75} aria-hidden="true" />
            Export
          </button>
        </div>
      </header>

      {/* ── 3-panel split — left is a flush sidebar, right floats ── */}
      <main className="relative flex min-h-0 flex-1">
        <PanelGroup
          direction="horizontal"
          onLayout={onLayoutChange}
          autoSaveId="geeknode.workspace.panels"
          className="flex-1"
        >
          {/* LEFT — floating panel */}
          <Panel
            id="left"
            order={1}
            defaultSize={layout.leftSize}
            minSize={16}
            maxSize={40}
            className="flex min-w-0 flex-col"
          >
            <div className="flex min-h-0 flex-1 flex-col border-e border-[var(--site-border)] bg-[var(--site-surface)] shadow-[1px_0_0_rgba(0,0,0,0.02),4px_0_12px_rgba(0,0,0,0.04)]">
              <LeftPanel
                projectId={projectId}
                onResimulate={onResimulate}
                isResimulating={isResimulating}
                isDirty={isDirty}
              />
            </div>
          </Panel>

          <PanelResizeHandle className={HANDLE_BASE} aria-label="Resize left panel" />

          {/* CENTER — canvas (no floating chrome — the canvas IS the surface) */}
          <Panel
            id="center"
            order={2}
            defaultSize={layout.centerSize}
            minSize={30}
            className="flex min-w-0 flex-col py-[var(--space-3)]"
          >
            <div
              data-export-target="graph"
              className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-xl)] bg-[var(--site-bg)]"
            >
              <div className="min-h-0 flex-1">
                <GraphCanvas
                  nodes={activeGraph.nodes}
                  edges={activeGraph.edges}
                  outdated={isDirty}
                  loading={isResimulating}
                />
              </div>
              {/* Floating outcome-distribution stats anchored to the canvas bottom. */}
              {sim ? (
                <div
                  data-export-hide=""
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-[var(--space-2)] px-[var(--space-4)] pb-[var(--space-4)]"
                >
                  <div className="pointer-events-auto">
                    <NodeLegend />
                  </div>
                </div>
              ) : null}
            </div>
          </Panel>

          {!rightCollapsed && sim ? (
            <>
              <PanelResizeHandle className={HANDLE_BASE} aria-label="Resize right panel" />

              {/* RIGHT — floating config + insights tabs */}
              <Panel
                id="right"
                order={3}
                defaultSize={layout.rightSize}
                minSize={16}
                maxSize={40}
                className="flex min-w-0 flex-col py-[var(--space-3)] pe-[var(--space-3)]"
              >
                <div
                  data-export-target="insights"
                  className="gn-floating-panel flex min-h-0 flex-1 flex-col"
                >
                  <RightPanel
                    projectId={projectId}
                    onResimulate={onResimulate}
                    isResimulating={isResimulating}
                    sim={sim}
                    totalUsers={totalUsers}
                    onCollapse={() => setRightCollapsed(true)}
                    footer={
                      <div className="flex items-center justify-between gap-[var(--space-3)]">
                        <span
                          className="inline-flex items-center gap-[var(--space-2)] text-xs text-[var(--site-fg-muted)]"
                          aria-label={
                            isDirty
                              ? `Graph status: Outdated, ${nodeCount} nodes`
                              : `Graph status: Fresh, ${nodeCount} nodes, last run ${lastRunLabel}`
                          }
                        >
                          <span
                            aria-hidden="true"
                            className={[
                              "h-1.5 w-1.5 rounded-[var(--radius-full)]",
                              isDirty
                                ? "bg-[var(--node-color-friction)]"
                                : "bg-[var(--node-color-success)]",
                            ].join(" ")}
                          />
                          {isDirty
                            ? `Outdated · ${nodeCount} nodes`
                            : `Fresh · ${nodeCount} nodes · ${lastRunLabel}`}
                        </span>
                      </div>
                    }
                  />
                </div>
              </Panel>
            </>
          ) : null}
        </PanelGroup>

        {rightCollapsed ? (
          <button
            type="button"
            onClick={() => setRightCollapsed(false)}
            aria-label="Expand insights and configuration panel"
            className="gn-shadow-topbar absolute end-[var(--space-3)] top-[var(--space-3)] z-10 inline-flex items-center gap-[var(--space-2)] rounded-[var(--radius-pill)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-2)] text-xs font-medium text-[var(--site-fg)] transition-colors hover:bg-[var(--site-bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <ChevronLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            <Settings2 size={14} strokeWidth={1.75} aria-hidden="true" />
            Insights and configuration
          </button>
        ) : null}
      </main>

      {sim ? (
        <ExportModal
          isOpen={exportOpen}
          onClose={() => setExportOpen(false)}
          projectName={project?.name ?? "Untitled simulation"}
          projectId={projectId}
          sim={sim}
          totalUsers={totalUsers}
          briefContext={ctxEntry?.context ?? ""}
          refinements={(ctxEntry?.messages ?? [])
            .filter((m) => m.role === "user")
            .map((m) => m.content)}
        />
      ) : null}

      <AnimatePresence>
      {helpOpen ? (
        <motion.div
          key="shortcuts"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          role="dialog"
          aria-label="Keyboard shortcuts"
          aria-modal="false"
          className="fixed bottom-[var(--space-6)] start-[var(--space-6)] z-50 w-[min(320px,calc(100vw-var(--space-8)))] rounded-[var(--radius-lg)] border border-[var(--site-border)] bg-[var(--site-surface)] p-[var(--space-4)] shadow-[var(--shadow-lg)]"
        >
          <div className="mb-[var(--space-3)] flex items-center justify-between">
            <h2 className="text-[var(--text-sm)] font-medium text-[var(--site-fg)]">
              Keyboard shortcuts
            </h2>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close shortcuts"
              className="text-[var(--text-xs)] text-[var(--site-fg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] rounded-[var(--radius-sm)]"
            >
              Esc
            </button>
          </div>
          <dl className="flex flex-col gap-[var(--space-2)] text-[var(--text-sm)]">
            <div className="flex items-center justify-between gap-[var(--space-3)]">
              <dt className="text-[var(--site-fg-muted)]">Re-simulate</dt>
              <dd>
                <kbd className="rounded-[var(--radius-sm)] border border-[var(--site-border)] bg-[var(--site-bg-muted)] px-[var(--space-2)] py-[2px] font-mono text-[var(--text-xs)] text-[var(--site-fg)]">
                  R
                </kbd>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-[var(--space-3)]">
              <dt className="text-[var(--site-fg-muted)]">Export</dt>
              <dd>
                <kbd className="rounded-[var(--radius-sm)] border border-[var(--site-border)] bg-[var(--site-bg-muted)] px-[var(--space-2)] py-[2px] font-mono text-[var(--text-xs)] text-[var(--site-fg)]">
                  E
                </kbd>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-[var(--space-3)]">
              <dt className="text-[var(--site-fg-muted)]">Toggle this help</dt>
              <dd>
                <kbd className="rounded-[var(--radius-sm)] border border-[var(--site-border)] bg-[var(--site-bg-muted)] px-[var(--space-2)] py-[2px] font-mono text-[var(--text-xs)] text-[var(--site-fg)]">
                  ?
                </kbd>
              </dd>
            </div>
          </dl>
        </motion.div>
      ) : null}
      </AnimatePresence>

      {resimToast ? (
        <div className="fixed bottom-[var(--space-6)] end-[var(--space-6)] z-50 w-[min(360px,calc(100vw-var(--space-8)))]">
          <Toast
            variant={resimToast === "success" ? "success" : "error"}
            appearance="subtle"
            title={
              resimToast === "success"
                ? "Simulation refreshed"
                : "Couldn't refresh simulation"
            }
            description={
              resimToast === "success"
                ? `Updated ${nodeCount} nodes across ${Object.keys(sim?.scenarios ?? {}).length} scenarios.`
                : "The simulation service didn't respond. Showing the previous run; try again in a moment."
            }
            duration={resimToast === "success" ? 3000 : 6000}
            dismissible
            onDismiss={() => setResimToast(null)}
          />
        </div>
      ) : null}
    </div>
  );
});
ProjectWorkspace.displayName = "ProjectWorkspace";
