import type { ButtonProps } from "@geeklego/ui";

export interface ThemeToggleProps
  extends Omit<ButtonProps, "children" | "iconOnly" | "leftIcon" | "rightIcon" | "variant"> {
  /** Visual variant forwarded to the underlying Button. Defaults to 'ghost' to sit quietly in nav bars. */
  variant?: ButtonProps["variant"];
  /** Accessible label announced by screen readers. Swapped on theme change so the control always describes its *next* action. */
  labelToLight?: string;
  labelToDark?: string;
}
