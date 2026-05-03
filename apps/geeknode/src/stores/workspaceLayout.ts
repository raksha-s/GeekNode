import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Persisted workspace panel layout — global (not per-project) by Raksha's call.
 * Sizes are percentages summing to 100.
 */
export interface WorkspaceLayoutState {
  leftSize: number;
  centerSize: number;
  rightSize: number;
  setSizes: (sizes: number[]) => void;
}

const DEFAULTS = { leftSize: 22, centerSize: 56, rightSize: 22 };

export const useWorkspaceLayoutStore = create<WorkspaceLayoutState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setSizes: (sizes) => {
        if (sizes.length !== 3) return;
        const [l, c, r] = sizes;
        set({ leftSize: l, centerSize: c, rightSize: r });
      },
    }),
    {
      name: "geeknode.workspace.layout.v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
