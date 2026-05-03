import type { ReactNode } from "react";

export interface CenteredLayoutProps {
  readonly children: ReactNode;
  /** Whether to render the dot-grid background. Default: true. */
  readonly dotGrid?: boolean;
  /** Max width of the centered column. Default: `max-w-xl`. */
  readonly maxWidthClassName?: string;
  readonly className?: string;
}
