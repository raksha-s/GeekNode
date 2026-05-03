import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, Download, Settings2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Toast } from "@geeklego/ui";
import { GraphCanvas } from "@/components/organisms/GraphCanvas/GraphCanvas";
import baseMockData from "@/components/organisms/GraphCanvas/mock-data.json";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioGraphPayload, ScenarioTag } from "@api/_shared/types";
import type { ScenarioGraph } from "@/stores/simulation";
import { useProjectsStore } from "@/stores/projects";
import { useWorkspaceLayoutStore } from "@/stores/workspaceLayout";
import { useSimulationStore } from "@/stores/simulation";
import { useWorkspaceContextStore } from "@/stores/workspaceContext";
import {
  DEFAULT_PROJECT_CONFIG,
  useProjectConfigStore,
} from "@/stores/projectConfig";
import { ScenarioStats } from "./ScenarioStats";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { buildScenarios } from "./buildScenarios";
import { layoutScenarioGraph } from "./layoutGraph";
import { attachUserCounts } from "./attachUserCounts";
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
  // Stamp per-node user counts. Positions on the seed are hand-tuned, so
  // skip Dagre here and only run attachUserCounts.
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const out = {} as Record<ScenarioTag, ScenarioGraph>;
  for (const tag of tags) {
    const g = scenarios[tag];
    out[tag] = {
      nodes: attachUserCounts(g.nodes, g.edges, totalUsers),
      edges: g.edges,
    };
  }
  return out;
}

/**
 * Coerce the wire-format scenario payloads from /api/simulate into the
 * strict xyflow types the store expects. The API leaves `node.type`
 * optional so the model isn't forced to repeat a constant; we fill it
 * in here so the canvas's `nodeTypes` mapping resolves cleanly.
 *
 * Two enrichment passes run at this boundary:
 *   1. `layoutScenarioGraph` — Dagre LR layout (model coords are noisy).
 *   2. `attachUserCounts` — stamp `data.users` so each node card can
 *      show how many of `totalUsers` reach it.
 */
function normaliseScenarios(
  scenarios: Record<ScenarioTag, ScenarioGraphPayload>,
  totalUsers: number
): Record<ScenarioTag, ScenarioGraph> {
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const out = {} as Record<ScenarioTag, ScenarioGraph>;
  for (const tag of tags) {
    const g = scenarios[tag];
    const rawNodes = g.nodes.map((n) => ({ ...n, type: "flow" as const })) as FlowNode[];
    const edges = g.edges as FlowEdge[];
    const withCounts = attachUserCounts(rawNodes, edges, totalUsers);
    out[tag] = {
      nodes: layoutScenarioGraph(withCounts, edges),
      edges,
    };
  }
  return out;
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
  const navigate = useNavigate();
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

  /* ─── Retro-stamp user counts on projects created before the pill ─
   * Existing localStorage projects predate `data.users`. Run the
   * enrichment once on mount when any scenario lacks counts so users
   * see populated pills without forcing a re-simulate. */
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
      next[tag] = {
        nodes: attachUserCounts(g.nodes, g.edges, totalUsers),
        edges: g.edges,
      };
    }
    if (Object.keys(next).length > 0) replaceScenarios(projectId, next);
  }, [projectId, sim, totalUsers, replaceScenarios]);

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
  const onBack = useCallback(() => navigate({ to: "/" }), [navigate]);

  const onResimulate = useCallback(() => {
    if (isResimulating) return;
    setIsResimulating(true);

    const brief = ctxEntry?.context?.trim() ?? "";
    const refinements = (ctxEntry?.messages ?? [])
      .filter((m) => m.role === "user")
      .map((m) => m.content);

    // Without a brief there's nothing to simulate — keep the local stub
    // path so the dev-only ⌥+D dirty toggle still has a "fresh" outcome.
    if (!brief) {
      window.setTimeout(() => {
        resimulate(projectId);
        setIsResimulating(false);
        setResimToast("success");
      }, RESIM_DURATION_MS);
      return;
    }

    simulateProject({ projectId, brief, refinements, totalUsers })
      .then((res) => {
        resimulate(projectId, normaliseScenarios(res.scenarios, totalUsers), {
          successRate: res.successRate,
          distribution: res.distribution,
          summary: res.summary,
          perScenario: res.insights.perScenario,
          recommendations: res.insights.recommendations,
        });
        setResimToast("success");
      })
      .catch(() => {
        setResimToast("error");
      })
      .finally(() => {
        setIsResimulating(false);
      });
  }, [isResimulating, projectId, ctxEntry, resimulate, totalUsers]);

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
      {/* ── Workspace header ─────────────────────────────────────── */}
      <header className="gn-shadow-topbar relative z-10 flex shrink-0 items-center gap-[var(--space-4)] border-b border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-6)] py-[var(--space-3)]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to dashboard"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>

        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs uppercase tracking-widest text-[var(--site-fg-muted)]">
            Project
          </span>
          <h1 className="truncate text-lg font-medium leading-tight text-[var(--site-fg)]">
            {project?.name ?? "Untitled simulation"}
          </h1>
        </div>

        {/* Export CTA — primary, downloads active scenario JSON */}
        <button
          type="button"
          onClick={onExport}
          disabled={!sim}
          className="gn-btn-gradient inline-flex shrink-0 items-center gap-[var(--space-2)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium disabled:cursor-not-allowed"
        >
          <Download size={14} strokeWidth={1.75} aria-hidden="true" />
          Export
        </button>
      </header>

      {/* ── 3-panel split with floating panel cards over the canvas ── */}
      <main className="relative flex min-h-0 flex-1 p-[var(--space-3)]">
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
            <div className="gn-floating-panel flex min-h-0 flex-1 flex-col">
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
            className="flex min-w-0 flex-col"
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
                    <ScenarioStats
                      sim={sim}
                      totalUsers={totalUsers}
                      active={sim.activeScenario}
                    />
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
                className="flex min-w-0 flex-col"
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
