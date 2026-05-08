import type { ReactNode } from "react";

export interface PageLayoutProps {
  /** Main content rendered below the TopNav. */
  readonly children: ReactNode;
  /** Slot to override the default TopNav (e.g. page-scoped header). */
  readonly topNav?: ReactNode;
  /** Extra classes applied to the <main> element. */
  readonly mainClassName?: string;
  /** Hide the "Create project" CTA in the default TopNav (e.g. on the
   *  dashboard's empty state, where a centered CTA already exists). */
  readonly hideCreateButton?: boolean;
}
