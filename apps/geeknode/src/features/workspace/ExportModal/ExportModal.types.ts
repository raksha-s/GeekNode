import type { ProjectSimulation } from "@/stores/simulation";

export type ExportFormat = "md" | "json" | "pdf";

export interface ExportModalProps {
  /** Whether the modal is visible. */
  isOpen: boolean;
  /** Called when the modal should close. */
  onClose: () => void;
  /** Project name — used in filename and headers. */
  projectName: string;
  /** Project id — included in JSON meta for round-trip. */
  projectId: string;
  /** Active simulation snapshot (all scenarios + cumulative insights). */
  sim: ProjectSimulation;
  /** Total simulated users from project config. */
  totalUsers: number;
  /** Optional brief context — surfaced in Markdown and JSON meta. */
  briefContext?: string;
  /** Optional list of user-supplied refinement messages, oldest first. */
  refinements?: string[];
}
