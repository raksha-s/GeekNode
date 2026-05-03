import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Persisted Sidebar collapse state. Independent of the mobile drawer state
 * (which is ephemeral and lives inside PageLayout).
 */
interface SidebarState {
  collapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (next: boolean) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setCollapsed: (next) => set({ collapsed: next }),
    }),
    {
      name: "geeknode.sidebar.v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
