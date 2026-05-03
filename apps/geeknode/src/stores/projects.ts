import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export type ScenarioTag = "best" | "expected" | "worst" | "new";

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  lastModified: string;
  scenarioTag?: ScenarioTag;
  bookmarked: boolean;
  deletedAt?: string;
}

interface ProjectsState {
  projects: Record<string, Project>;
  createProject: (input: { name: string; scenarioTag?: ScenarioTag }) => Project;
  renameProject: (id: string, name: string) => void;
  toggleBookmark: (id: string) => void;
  softDelete: (id: string) => void;
  restore: (id: string) => void;
  hardDelete: (id: string) => void;
}

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `p_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export const useProjectsStore = create<ProjectsState>()(
  persist(
    immer((set, get) => ({
      projects: {},
      createProject: ({ name, scenarioTag }) => {
        const now = new Date().toISOString();
        const project: Project = {
          id: newId(),
          name: name.trim() || "Untitled project",
          createdAt: now,
          lastModified: now,
          scenarioTag,
          bookmarked: false,
        };
        set((s) => {
          s.projects[project.id] = project;
        });
        return get().projects[project.id];
      },
      renameProject: (id, name) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return;
          p.name = name.trim() || p.name;
          p.lastModified = new Date().toISOString();
        }),
      toggleBookmark: (id) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return;
          p.bookmarked = !p.bookmarked;
          p.lastModified = new Date().toISOString();
        }),
      softDelete: (id) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return;
          p.deletedAt = new Date().toISOString();
        }),
      restore: (id) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return;
          p.deletedAt = undefined;
        }),
      hardDelete: (id) =>
        set((s) => {
          delete s.projects[id];
        }),
    })),
    {
      name: "geeknode.projects.v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const selectActiveProjects = (s: ProjectsState): Project[] =>
  Object.values(s.projects)
    .filter((p) => !p.deletedAt)
    .sort((a, b) => b.lastModified.localeCompare(a.lastModified));

export const selectBookmarked = (s: ProjectsState): Project[] =>
  selectActiveProjects(s).filter((p) => p.bookmarked);
