import { forwardRef, memo } from "react";
import { Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/atoms/Button/Button";
import { ThemeToggle } from "@/components/atoms/ThemeToggle/ThemeToggle";
import type { TopNavProps } from "./TopNav.types";

/**
 * TopNav — floating pill header (Feedback Phase 2 design.md alignment).
 *
 * Renders as a centered, fully rounded white card with a soft shadow that
 * sits inside the page padding rather than spanning edge-to-edge. Hosts the
 * brand mark on the lead, theme toggle, and an optional "Create project"
 * CTA on the trail. Search has been retired from this surface — it didn't
 * appear in the new design and was unused on the dashboard.
 */
export const TopNav = memo(
  forwardRef<HTMLElement, TopNavProps>(function TopNav(
    { onCreateProject, hideCreateButton, className },
    ref
  ) {
    return (
      <div className="sticky top-0 z-20 px-[var(--space-6)] pt-[var(--space-4)]">
        <header
          ref={ref}
          className={[
            "mx-auto flex w-full max-w-[1200px] items-center gap-[var(--space-4)]",
            "rounded-[var(--radius-pill)] border border-[var(--site-border)]",
            "bg-[var(--site-surface)] px-[var(--space-4)] py-[var(--space-2)]",
            "shadow-[var(--gn-shadow-2)]",
            className ?? "",
          ]
            .join(" ")
            .trim()}
        >
          <Link
            to="/"
            aria-label="GeekNode — back to dashboard"
            className="flex shrink-0 items-center gap-[var(--space-3)] rounded-[var(--radius-pill)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <img
              src="/logo.svg"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 rounded-[var(--radius-pill)]"
            />
            <span className="font-display text-[var(--text-lg)] font-medium text-[var(--site-fg)]">
              GeekNode
            </span>
          </Link>

          <div className="flex-1" />

          <div className="flex shrink-0 items-center gap-[var(--space-3)]">
            <ThemeToggle />
            {hideCreateButton ? null : (
              <Button
                variant="primary"
                size="md"
                onClick={onCreateProject}
                leftIcon={<Plus size={16} strokeWidth={2} aria-hidden="true" />}
              >
                Create project
              </Button>
            )}
          </div>
        </header>
      </div>
    );
  })
);
TopNav.displayName = "TopNav";
