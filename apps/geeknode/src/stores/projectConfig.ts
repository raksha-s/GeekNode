import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { WizardConfig } from "@/stores/wizard";

/**
 * ProjectConfigStore — per-project simulation configuration.
 *
 * Mirrors the wizard's `WizardConfig` shape so the right panel in the
 * workspace can let the user tweak the same settings post-run. Edits should
 * be paired with `useSimulationStore.markDirty(projectId)` by the caller —
 * the store itself is side-effect-free.
 */

interface ProjectConfigState {
  byProject: Record<string, WizardConfig>;

  /** Seed a project's config if it doesn't already exist. */
  ensureProject: (projectId: string, config: WizardConfig) => void;

  /** Patch the project's config. Caller is responsible for markDirty. */
  setConfig: (projectId: string, partial: Partial<WizardConfig>) => void;

  /** Drop a project's config when the project is hard-deleted. */
  remove: (projectId: string) => void;
}

export const DEFAULT_PROJECT_CONFIG: WizardConfig = {
  deviceType: "mobile",
  userCount: 1000,
  regions: [],
  global: true,
  personas: [
    "New users",
    "Returning users",
    "Power users",
    "Casual browsers",
    "Task-focused users",
    "Accessibility users",
  ],
  ageGroups: ["18-24", "25-34", "35-44"],
  entryContext: "first-screen",
  intent: "",
  accessibilityAware: true,
  trafficMix: "mixed",
};

export const useProjectConfigStore = create<ProjectConfigState>()(
  persist(
    immer((set) => ({
      byProject: {},

      ensureProject: (projectId, config) =>
        set((s) => {
          if (s.byProject[projectId]) return;
          s.byProject[projectId] = config;
        }),

      setConfig: (projectId, partial) =>
        set((s) => {
          const current = s.byProject[projectId];
          if (!current) return;
          s.byProject[projectId] = { ...current, ...partial };
        }),

      remove: (projectId) =>
        set((s) => {
          delete s.byProject[projectId];
        }),
    })),
    {
      name: "geeknode.project.config.v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
