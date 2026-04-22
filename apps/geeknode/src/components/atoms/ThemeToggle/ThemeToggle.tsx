import { forwardRef, memo } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@geeklego/ui";
import { useTheme } from "@/lib/theme";
import type { ThemeToggleProps } from "./ThemeToggle.types";

export const ThemeToggle = memo(
  forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
    {
      variant = "ghost",
      size = "md",
      labelToLight = "Switch to light theme",
      labelToDark = "Switch to dark theme",
      onClick,
      ...rest
    },
    ref
  ) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const nextLabel = isDark ? labelToLight : labelToDark;
    const Icon = isDark ? Sun : Moon;

    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        iconOnly
        leftIcon={<Icon size="var(--size-icon-md)" strokeWidth={1.75} />}
        aria-pressed={isDark}
        title={nextLabel}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          toggleTheme();
        }}
        {...rest}
      >
        {nextLabel}
      </Button>
    );
  })
);
