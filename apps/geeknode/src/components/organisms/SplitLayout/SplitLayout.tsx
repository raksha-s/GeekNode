import { memo } from "react";
import type { SplitLayoutProps } from "./SplitLayout.types";

/**
 * SplitLayout — two-pane full-viewport layout used by the project-creation
 * wizard. Below md, the secondary pane is hidden so the form stays primary.
 */
export const SplitLayout = memo(function SplitLayout({
  primary,
  secondary,
  className,
}: SplitLayoutProps) {
  return (
    <div
      className={[
        "grid min-h-svh grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
        "bg-[var(--site-bg)]",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      <section className="flex flex-col px-[var(--space-8)] py-[var(--space-10)] md:px-[var(--space-12)]">
        {primary}
      </section>
      <aside
        aria-label="Preview"
        className="hidden border-s border-[var(--site-border)] bg-[var(--site-bg-muted)] md:flex md:flex-col"
      >
        {secondary}
      </aside>
    </div>
  );
});
SplitLayout.displayName = "SplitLayout";
