import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  readonly id: string;
  readonly label: string;
  readonly to: string;
  readonly icon: LucideIcon;
  readonly badge?: string | number;
}

export interface SidebarProps {
  /** Nav items to render in order. */
  readonly items: readonly SidebarItem[];
  /** Whether the drawer is open on mobile (<md). Controlled. */
  readonly mobileOpen?: boolean;
  /** Called when user requests closing the mobile drawer (overlay click, Esc). */
  readonly onMobileClose?: () => void;
  /** Extra classes appended to the outer `<aside>`. */
  readonly className?: string;
}
