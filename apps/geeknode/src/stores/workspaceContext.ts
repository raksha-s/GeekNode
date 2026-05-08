import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { UploadedFile } from "@/stores/wizard";
import type { ScenarioTag } from "@/stores/projects";

/**
 * WorkspaceContextStore — per-project editable context, screens, and chat.
 *
 * Phase 7d. Drives the workspace's left panel:
 *   • `context` — the user's brief text (mirrors what was typed in the wizard).
 *   • `screens` — flattened thumbnails of files/PDF pages from the wizard.
 *     Note: dataUrls are heavy, so they are NOT persisted. They live in memory
 *     only for the current session — on reload, screens disappear (the same
 *     trade-off the wizard makes).
 *   • `messages` — chat stream between the user and the AI assistant. Persisted.
 *
 * Edits do NOT auto-mark the simulation dirty. Callers (LeftPanel) own the
 * `markDirty` call so seeding doesn't accidentally flip dirty.
 */

export interface WorkspaceScreen {
  id: string;
  /** Display name — file name or "<file> · page N". */
  name: string;
  /** In-memory preview only. Not persisted. */
  dataUrl?: string;
}

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** ISO timestamp. */
  createdAt: string;
  /**
   * Simulation duration in milliseconds, stamped on the user message that
   * triggered the re-simulate when /api/simulate resolves. Drives the
   * "Simulation Done in Xs ✓" chip rendered below the bubble.
   */
  simulationMs?: number;
}

export interface ProjectContext {
  context: string;
  screens: WorkspaceScreen[];
  messages: ChatMessage[];
  /**
   * Product-aware one-line definitions for each scenario tag, returned
   * by /api/analyze. Undefined until the analyze response resolves; the
   * insights view falls back to the heuristic `deriveScenarioDefinitions`
   * in `buildInsights.ts` when this is missing.
   */
  scenarioDefinitions?: Record<ScenarioTag, string>;
  /**
   * Simulation duration in milliseconds for the most recent re-simulate
   * that wasn't tied to a specific chat message (initial wizard run,
   * context edit, config edit). Drives the chip below the brief bubble.
   */
  lastSimulationMs?: number;
}

interface WorkspaceContextState {
  byProject: Record<string, ProjectContext>;

  /** Seed a project's entry. No-op if it already exists. */
  ensureProject: (
    projectId: string,
    seed: { context: string; screens?: WorkspaceScreen[] }
  ) => void;

  setContext: (projectId: string, next: string) => void;
  addScreens: (projectId: string, screens: WorkspaceScreen[]) => void;
  removeScreen: (projectId: string, screenId: string) => void;
  addMessage: (projectId: string, message: Omit<ChatMessage, "id" | "createdAt">) => ChatMessage;
  /** Append a text delta to an existing message (used by /api/chat streaming). */
  appendToMessage: (projectId: string, messageId: string, delta: string) => void;
  /** Stash product-aware scenario definitions returned by /api/analyze. */
  setScenarioDefinitions: (
    projectId: string,
    defs: Record<ScenarioTag, string>
  ) => void;
  /** Stamp the timing chip below the brief bubble. */
  setLastSimulationMs: (projectId: string, ms: number) => void;
  /** Stamp the timing chip below a specific user message. */
  setMessageSimulationMs: (
    projectId: string,
    messageId: string,
    ms: number
  ) => void;
  remove: (projectId: string) => void;
}

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `m_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

/** Flatten wizard files (with optional pdfPages) into a list of screens. */
export function flattenWizardFiles(files: UploadedFile[]): WorkspaceScreen[] {
  const out: WorkspaceScreen[] = [];
  for (const f of files) {
    if (f.pdfPages?.length) {
      for (const p of f.pdfPages) {
        out.push({ id: p.id, name: `${f.name} · p${p.pageNumber}`, dataUrl: p.dataUrl });
      }
    } else if (f.dataUrl) {
      out.push({ id: f.id, name: f.name, dataUrl: f.dataUrl });
    }
  }
  return out;
}

export const useWorkspaceContextStore = create<WorkspaceContextState>()(
  persist(
    immer((set, get) => ({
      byProject: {},

      ensureProject: (projectId, seed) =>
        set((s) => {
          if (s.byProject[projectId]) return;
          s.byProject[projectId] = {
            context: seed.context,
            screens: seed.screens ?? [],
            messages: [],
          };
        }),

      setContext: (projectId, next) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          entry.context = next;
        }),

      addScreens: (projectId, screens) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          for (const sc of screens) entry.screens.push(sc);
        }),

      removeScreen: (projectId, screenId) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          entry.screens = entry.screens.filter((sc) => sc.id !== screenId);
        }),

      addMessage: (projectId, message) => {
        const created: ChatMessage = {
          id: newId(),
          role: message.role,
          content: message.content,
          createdAt: new Date().toISOString(),
        };
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          entry.messages.push(created);
        });
        return get().byProject[projectId]?.messages.at(-1) ?? created;
      },

      appendToMessage: (projectId, messageId, delta) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          const msg = entry.messages.find((m) => m.id === messageId);
          if (msg) msg.content += delta;
        }),

      setScenarioDefinitions: (projectId, defs) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          entry.scenarioDefinitions = defs;
        }),

      setLastSimulationMs: (projectId, ms) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          entry.lastSimulationMs = ms;
        }),

      setMessageSimulationMs: (projectId, messageId, ms) =>
        set((s) => {
          const entry = s.byProject[projectId];
          if (!entry) return;
          const msg = entry.messages.find((m) => m.id === messageId);
          if (msg) msg.simulationMs = ms;
        }),

      remove: (projectId) =>
        set((s) => {
          delete s.byProject[projectId];
        }),
    })),
    {
      name: "geeknode.workspace.context.v1",
      storage: createJSONStorage(() => localStorage),
      // Don't persist screen dataUrls (large) — keep text + chat only.
      partialize: (s) => ({
        byProject: Object.fromEntries(
          Object.entries(s.byProject).map(([id, entry]) => {
            const e = entry as ProjectContext;
            return [
              id,
              {
                context: e.context,
                screens: e.screens.map((sc) => ({ id: sc.id, name: sc.name })),
                messages: e.messages,
                scenarioDefinitions: e.scenarioDefinitions,
                lastSimulationMs: e.lastSimulationMs,
              },
            ];
          })
        ),
      }),
    }
  )
);
