import { memo, useCallback, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { File, Bookmark, Clock, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/organisms/Sidebar/Sidebar";
import { TopNav } from "@/components/organisms/TopNav/TopNav";
import type { SidebarItem } from "@/components/organisms/Sidebar/Sidebar.types";
import type { PageLayoutProps } from "./PageLayout.types";

const NAV_ITEMS: readonly SidebarItem[] = [
  { id: "projects", label: "Projects", to: "/", icon: File },
  { id: "bookmarked", label: "Bookmarked", to: "/bookmarked", icon: Bookmark },
  { id: "recent", label: "Recent Activity", to: "/recent", icon: Clock },
  { id: "trash", label: "Deleted Projects", to: "/trash", icon: Trash2 },
];

/**
 * PageLayout — default chrome (Sidebar + TopNav + main) for dashboard-style
 * routes. The wizard and loading flows use SplitLayout / CenteredLayout.
 */
export const PageLayout = memo(function PageLayout({
  children,
  topNav,
  mainClassName,
}: PageLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const onCreate = useCallback(() => navigate({ to: "/new/context" }), [navigate]);
  const onMobileToggle = useCallback(() => setMobileOpen((v) => !v), []);
  const onMobileClose = useCallback(() => setMobileOpen(false), []);

  return (
    <div className="flex min-h-svh bg-[var(--site-bg)]">
      <Sidebar items={NAV_ITEMS} mobileOpen={mobileOpen} onMobileClose={onMobileClose} />
      <div className="flex min-w-0 flex-1 flex-col">
        {topNav ?? (
          <TopNav onCreateProject={onCreate} onMobileMenuToggle={onMobileToggle} />
        )}
        <main
          className={[
            "flex-1 px-[var(--space-6)] py-[var(--space-8)]",
            mainClassName ?? "",
          ]
            .join(" ")
            .trim()}
        >
          {children}
        </main>
      </div>
    </div>
  );
});
PageLayout.displayName = "PageLayout";
