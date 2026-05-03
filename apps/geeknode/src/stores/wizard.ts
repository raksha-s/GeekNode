import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export type DeviceType = "mobile" | "tablet" | "desktop";

export interface ExtractedScreen {
  id: string;
  pageNumber: number;
  dataUrl: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  /** Populated for images. For PDFs the thumbnail is the first extracted page. */
  dataUrl?: string;
  /** Present when the uploaded file is a PDF that has been page-extracted. */
  pdfPages?: ExtractedScreen[];
}

export type AgeGroup = "13-17" | "18-24" | "25-34" | "35-44" | "45-54" | "55-64" | "65+";
export type EntryContext = "first-screen" | "deeplink" | "push" | "email" | "search";

export interface WizardConfig {
  deviceType: DeviceType;
  userCount: number;
  regions: string[];
  global: boolean;
  personas: string[];
  ageGroups: AgeGroup[];
  entryContext: EntryContext;
  /** Advanced */
  intent?: string;
  accessibilityAware: boolean;
  trafficMix?: "organic" | "paid" | "mixed";
}

interface WizardState {
  context: string;
  files: UploadedFile[];
  figmaUrl: string;
  config: WizardConfig;

  setContext: (context: string) => void;
  addFiles: (files: UploadedFile[]) => void;
  removeFile: (id: string) => void;
  reorderScreens: (fileId: string, pageIds: string[]) => void;
  removeScreen: (fileId: string, pageId: string) => void;
  setFigmaUrl: (url: string) => void;
  setConfig: (partial: Partial<WizardConfig>) => void;
  reset: () => void;
}

const DEFAULT_PERSONAS = [
  "New users",
  "Returning users",
  "Power users",
  "Casual browsers",
  "Task-focused users",
  "Accessibility users",
];

const DEFAULT_CONFIG: WizardConfig = {
  deviceType: "mobile",
  userCount: 1000,
  regions: [],
  global: true,
  personas: DEFAULT_PERSONAS,
  ageGroups: ["18-24", "25-34", "35-44"],
  entryContext: "first-screen",
  intent: "",
  accessibilityAware: true,
  trafficMix: "mixed",
};

const initial: Pick<WizardState, "context" | "files" | "figmaUrl" | "config"> = {
  context: "",
  files: [],
  figmaUrl: "",
  config: DEFAULT_CONFIG,
};

export const useWizardStore = create<WizardState>()(
  persist(
    immer((set) => ({
      ...initial,

      setContext: (context) =>
        set((s) => {
          s.context = context;
        }),

      addFiles: (newFiles) =>
        set((s) => {
          for (const f of newFiles) s.files.push(f);
        }),

      removeFile: (id) =>
        set((s) => {
          s.files = s.files.filter((f) => f.id !== id);
        }),

      reorderScreens: (fileId, pageIds) =>
        set((s) => {
          const file = s.files.find((f) => f.id === fileId);
          if (!file?.pdfPages) return;
          const byId = new Map(file.pdfPages.map((p) => [p.id, p]));
          const ordered = pageIds.map((id) => byId.get(id)).filter(Boolean) as ExtractedScreen[];
          if (ordered.length === file.pdfPages.length) file.pdfPages = ordered;
        }),

      removeScreen: (fileId, pageId) =>
        set((s) => {
          const file = s.files.find((f) => f.id === fileId);
          if (!file?.pdfPages) return;
          file.pdfPages = file.pdfPages.filter((p) => p.id !== pageId);
        }),

      setFigmaUrl: (url) =>
        set((s) => {
          s.figmaUrl = url;
        }),

      setConfig: (partial) =>
        set((s) => {
          s.config = { ...s.config, ...partial };
        }),

      reset: () =>
        set((s) => {
          s.context = initial.context;
          s.files = initial.files;
          s.figmaUrl = initial.figmaUrl;
          s.config = initial.config;
        }),
    })),
    {
      name: "geeknode.wizard.v2",
      storage: createJSONStorage(() => localStorage),
      // dataUrls are large — skip persisting file blobs, keep only text + config
      partialize: (s) => ({
        context: s.context,
        figmaUrl: s.figmaUrl,
        config: s.config,
      }),
    }
  )
);

export const REGION_PRESETS: readonly string[] = [
  "North America",
  "South America",
  "Europe",
  "Middle East & Africa",
  "Asia Pacific",
  "India",
];

export const PERSONA_PRESETS: readonly string[] = [
  "New users",
  "Returning users",
  "Power users",
  "Casual browsers",
  "Task-focused users",
  "Accessibility users",
];

export const USER_COUNT_STEPS: readonly number[] = [
  100, 500, 1000, 5000, 10_000, 50_000, 100_000,
];

export const AGE_GROUP_PRESETS: readonly AgeGroup[] = [
  "13-17",
  "18-24",
  "25-34",
  "35-44",
  "45-54",
  "55-64",
  "65+",
];

export const ENTRY_CONTEXT_OPTIONS: readonly { value: EntryContext; label: string }[] = [
  { value: "first-screen", label: "First screen / cold start" },
  { value: "deeplink", label: "Deep link" },
  { value: "push", label: "Push notification" },
  { value: "email", label: "Email link" },
  { value: "search", label: "Search result" },
];
