import type { ReactNode } from "react";

export interface SplitLayoutProps {
  /** Primary content (usually the form). Takes the wider column on md+. */
  readonly primary: ReactNode;
  /** Secondary content (usually a preview / summary). Hidden below md. */
  readonly secondary: ReactNode;
  /** Extra classes on the outer wrapper. */
  readonly className?: string;
}
