import { memo, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { TopNav } from "@/components/organisms/TopNav/TopNav";
import type { PageLayoutProps } from "./PageLayout.types";

/**
 * PageLayout — default chrome for dashboard-style routes.
 *
 * Sidebar removed in Feedback Phase 1 — pinned projects now float to the top
 * of the dashboard grid, so the secondary nav buckets (Bookmarked / Recent /
 * Trash) are no longer load-bearing. TopNav now owns the brand mark, search,
 * and primary actions in a single centered chrome row.
 */
export const PageLayout = memo(function PageLayout({
  children,
  topNav,
  mainClassName,
  hideCreateButton,
}: PageLayoutProps) {
  const navigate = useNavigate();
  const onCreate = useCallback(() => navigate({ to: "/new/context" }), [navigate]);

  return (
    <div className="gn-page-bg flex min-h-svh flex-col bg-[var(--site-bg)]">
      {topNav ?? (
        <TopNav onCreateProject={onCreate} hideCreateButton={hideCreateButton} />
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
  );
});
PageLayout.displayName = "PageLayout";
