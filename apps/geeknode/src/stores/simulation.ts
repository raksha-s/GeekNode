import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioTag } from "@/stores/projects";

/**
 * SimulationStore — per-project simulation state.
 *
 * Keyed by projectId. Each project owns four scenarios (best / expected /
 * worst / new). The active scenario, dirty flag, and lastRunAt all persist.
 *
 * In Phase 7c the scenarios are populated by `buildScenarios` from a single
 * mock-data base. In Phase 8 they'll come back from the Anthropic edge
 * function with real per-scenario {nodes, edges, insights}.
 */

export interface ScenarioGraph {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/** Per-scenario insight payload from /api/simulate. */
export interface SimulationScenarioInsight {
  topFriction: string[];
  topDropoff: string[];
  conversion: number;
}

/**
 * Cumulative model-generated insights persisted alongside the scenario
 * graphs. Shape mirrors the non-graph fields of `/api/simulate`'s
 * response so RightPanel can render them directly without re-deriving
 * from the graph. Undefined until the simulate response resolves; the
 * insights view falls back to the local `buildCumulativeInsights`
 * heuristics in `buildInsights.ts` when this is missing.
 */
export interface SimulationCumulative {
  successRate: number;
  /** Tag → percent of users that experienced that scenario. */
  distribution: Record<ScenarioTag, number>;
  summary: string;
  perScenario: Record<ScenarioTag, SimulationScenarioInsight>;
  recommendations: string[];
}

export interface ProjectSimulation {
  scenarios: Record<ScenarioTag, ScenarioGraph>;
  activeScenario: ScenarioTag;
  isDirty: boolean;
  /** ISO timestamp of the last completed simulation run. */
  lastRunAt: string;
  /** Phase 8 — model-generated cumulative results from /api/simulate. */
  cumulative?: SimulationCumulative;
}

interface SimulationState {
  byProject: Record<string, ProjectSimulation>;

  /**
   * Seed a project's simulation entry if it doesn't already exist. Called
   * lazily on workspace mount. No-op if the entry already exists.
   */
  ensureProject: (projectId: string, scenarios: Record<ScenarioTag, ScenarioGraph>) => void;

  /** Switch which scenario is rendered. Read-only — does NOT flip dirty. */
  setActiveScenario: (projectId: string, scenario: ScenarioTag) => void;

  /**
   * Mark the simulation as outdated. Called by 7d (chat/file change) and
   * 7e (config change). Idempotent.
   */
  markDirty: (projectId: string) => void;

  /**
   * Mark the simulation as fresh again and bump lastRunAt. Optionally
   * replace one or more scenarios with new graph data, and optionally
   * stash the model-generated cumulative payload from /api/simulate.
   * Passing `cumulative: null` clears any prior payload (used when a
   * resimulate falls back to the local stub path).
   */
  resimulate: (
    projectId: string,
    nextScenarios?: Partial<Record<ScenarioTag, ScenarioGraph>>,
    cumulative?: SimulationCumulative | null
  ) => void;

  /**
   * Replace one or more scenario graphs without touching `isDirty` or
   * `lastRunAt`. Used for in-place enrichment passes like retro-stamping
   * `data.users` on existing projects that pre-date the user-count pill.
   */
  replaceScenarios: (
    projectId: string,
    nextScenarios: Partial<Record<ScenarioTag, ScenarioGraph>>
  ) => void;

  /** Drop a project's simulation when the project is hard-deleted. */
  remove: (projectId: string) => void;
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    immer((set) => ({
      byProject: {},

      ensureProject: (projectId, scenarios) =>
        set((s) => {
          if (s.byProject[projectId]) return;
          s.byProject[projectId] = {
            scenarios,
            activeScenario: "expected",
            isDirty: false,
            lastRunAt: new Date().toISOString(),
          };
        }),

      setActiveScenario: (projectId, scenario) =>
        set((s) => {
          const sim = s.byProject[projectId];
          if (!sim) return;
          sim.activeScenario = scenario;
        }),

      markDirty: (projectId) =>
        set((s) => {
          const sim = s.byProject[projectId];
          if (!sim || sim.isDirty) return;
          sim.isDirty = true;
        }),

      resimulate: (projectId, nextScenarios, cumulative) =>
        set((s) => {
          const sim = s.byProject[projectId];
          if (!sim) return;
          if (nextScenarios) {
            for (const [tag, graph] of Object.entries(nextScenarios) as [
              ScenarioTag,
              ScenarioGraph,
            ][]) {
              sim.scenarios[tag] = graph;
            }
          }
          if (cumulative === null) {
            sim.cumulative = undefined;
          } else if (cumulative) {
            sim.cumulative = cumulative;
          }
          sim.isDirty = false;
          sim.lastRunAt = new Date().toISOString();
        }),

      replaceScenarios: (projectId, nextScenarios) =>
        set((s) => {
          const sim = s.byProject[projectId];
          if (!sim) return;
          for (const [tag, graph] of Object.entries(nextScenarios) as [
            ScenarioTag,
            ScenarioGraph,
          ][]) {
            sim.scenarios[tag] = graph;
          }
        }),

      remove: (projectId) =>
        set((s) => {
          delete s.byProject[projectId];
        }),
    })),
    {
      name: "geeknode.simulation.v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

/** Selector — returns the simulation entry for a project, or undefined. */
export const selectProjectSimulation = (
  s: SimulationState,
  projectId: string
): ProjectSimulation | undefined => s.byProject[projectId];
