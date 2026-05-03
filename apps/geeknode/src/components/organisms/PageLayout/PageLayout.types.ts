import type { ReactNode } from "react";

export interface PageLayoutProps {
  /** Main content rendered beside the sidebar, below the TopNav. */
  readonly children: ReactNode;
  /** Slot to override the default TopNav (e.g. page-scoped header). */
  readonly topNav?: ReactNode;
  /** Extra classes applied to the <main> element. */
  readonly mainClassName?: string;
}
