import type { ReactNode } from "react";
import type { Project } from "@/stores/projects";

export interface ProjectCardAction {
  id: string;
  label: string;
  destructive?: boolean;
  /** Optional leading icon for the action — surfaces inside the dropdown menu item. */
  icon?: ReactNode;
  onSelect: () => void;
}

export interface ProjectCardProps {
  project: Project;
  /** Called when the card body (not the action menu) is activated. */
  onOpen?: (id: string) => void;
  /** Called when the bookmark icon is toggled. */
  onToggleBookmark?: (id: string) => void;
  /** Action menu items shown in the trailing dropdown. */
  actions: readonly ProjectCardAction[];
  className?: string;
}
