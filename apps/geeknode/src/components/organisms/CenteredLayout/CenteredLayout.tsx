import { memo } from "react";
import type { CenteredLayoutProps } from "./CenteredLayout.types";

/**
 * CenteredLayout — single centered column on a full-viewport canvas. Used by
 * the simulation loading screen and by auth-style empty states. The dot-grid
 * background is opt-in via `dotGrid` (default true).
 */
export const CenteredLayout = memo(function CenteredLayout({
  children,
  dotGrid = true,
  maxWidthClassName = "max-w-xl",
  className,
}: CenteredLayoutProps) {
  return (
    <main
      className={[
        "grid min-h-svh place-items-center px-[var(--space-6)] py-[var(--space-10)]",
        dotGrid ? "dot-canvas" : "bg-[var(--site-bg)]",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      <div className={["w-full text-center", maxWidthClassName].join(" ")}>
        {children}
      </div>
    </main>
  );
});
CenteredLayout.displayName = "CenteredLayout";
