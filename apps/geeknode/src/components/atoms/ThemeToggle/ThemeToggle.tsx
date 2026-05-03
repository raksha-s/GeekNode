import { forwardRef, memo } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import type { ThemeToggleProps } from "./ThemeToggle.types";

/**
 * ThemeToggle — pill switch with sun/moon glyphs.
 *
 * The "thumb" slides between the two icons; whichever side is active
 * receives the surface contrast colour so the active mode reads first.
 * Implemented as a single <button role="switch"> for screen-reader clarity.
 */
export const ThemeToggle = memo(
  forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
    {
      labelToLight = "Switch to light theme",
      labelToDark = "Switch to dark theme",
      className,
    },
    ref
  ) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const nextLabel = isDark ? labelToLight : labelToDark;

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={nextLabel}
        title={nextLabel}
        onClick={toggleTheme}
        className={[
          "relative inline-flex h-8 w-[60px] shrink-0 items-center rounded-[var(--radius-pill)]",
          "border border-[var(--site-border)] bg-[var(--site-bg-muted)] p-[2px]",
          "transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]",
          className ?? "",
        ]
          .join(" ")
          .trim()}
      >
        {/* Sliding thumb */}
        <span
          aria-hidden="true"
          className={[
            "absolute top-[2px] grid h-[26px] w-[26px] place-items-center rounded-[var(--radius-pill)]",
            "bg-[var(--site-surface)] text-[var(--color-action-primary)] shadow-[var(--shadow-sm)]",
            "transition-transform duration-200 ease-out",
            isDark ? "translate-x-[28px]" : "translate-x-[2px]",
          ].join(" ")}
        >
          {isDark ? (
            <Moon size={14} strokeWidth={1.75} />
          ) : (
            <Sun size={14} strokeWidth={1.75} />
          )}
        </span>
        {/* Background glyphs (the inactive mode), so the track reads as "two states" */}
        <span
          aria-hidden="true"
          className="pointer-events-none flex w-full items-center justify-between px-[8px] text-[var(--site-fg-muted)]"
        >
          <Sun
            size={12}
            strokeWidth={1.75}
            className={isDark ? "opacity-100" : "opacity-0"}
          />
          <Moon
            size={12}
            strokeWidth={1.75}
            className={isDark ? "opacity-0" : "opacity-100"}
          />
        </span>
      </button>
    );
  })
);
ThemeToggle.displayName = "ThemeToggle";
