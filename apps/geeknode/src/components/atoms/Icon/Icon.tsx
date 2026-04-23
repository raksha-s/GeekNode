import { forwardRef, memo } from "react";
import type { LucideIcon } from "lucide-react";
import * as icons from "lucide-react";
import type { IconProps } from "./Icon.types";

/** CSS var strings for each size tier. Lucide accepts string widths/heights. */
const sizeMap: Record<NonNullable<IconProps["size"]>, string> = {
  xs: "var(--size-icon-xs)",
  sm: "var(--size-icon-sm)",
  md: "var(--size-icon-md)",
  lg: "var(--size-icon-lg)",
  xl: "var(--size-icon-xl)",
};

/**
 * Icon — thin typed wrapper around lucide-react.
 *
 * Usage:
 *   <Icon name="Search" size="md" aria-hidden />
 *   <Icon name="AlertCircle" size="lg" aria-label="Warning" />
 *
 * Accessibility:
 *   - Provide aria-label when the icon conveys meaning on its own.
 *   - Omit aria-label (or pass aria-hidden) for purely decorative icons.
 */
export const Icon = memo(
  forwardRef<SVGSVGElement, IconProps>(function Icon(
    {
      name,
      size = "md",
      "aria-label": ariaLabel,
      "aria-hidden": ariaHiddenProp,
      className,
      ...rest
    },
    ref
  ) {
    const LucideComponent = icons[name as keyof typeof icons] as LucideIcon;

    if (!LucideComponent) {
      // Graceful degradation — unknown icon names render nothing
      return null;
    }

    const isDecorative = !ariaLabel;
    const resolvedAriaHidden =
      ariaHiddenProp !== undefined ? ariaHiddenProp : isDecorative ? "true" : undefined;

    const cssSize = sizeMap[size ?? "md"];

    return (
      <LucideComponent
        ref={ref}
        width={cssSize}
        height={cssSize}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={resolvedAriaHidden}
        className={className}
        {...rest}
      />
    );
  })
);
Icon.displayName = "Icon";
