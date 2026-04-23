import type { LucideIcon } from "lucide-react";
import type * as icons from "lucide-react";
import type { SVGAttributes } from "react";

/**
 * Filters the lucide-react namespace down to only the exported icon components.
 * Non-component exports (types, helpers, createLucideIcon, etc.) are excluded.
 */
export type IconName = {
  [K in keyof typeof icons]: (typeof icons)[K] extends LucideIcon ? K : never;
}[keyof typeof icons];

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  /** Lucide icon name (e.g. "Search", "ChevronDown"). Type-safe — only valid icon names accepted. */
  name: IconName;
  /** Size maps to the --size-icon-* token scale. Defaults to "md". */
  size?: IconSize;
  /**
   * Accessible label for the icon when it carries meaning on its own.
   * When provided: role="img" + aria-label are applied.
   * When omitted: aria-hidden="true" is applied (decorative). */
  "aria-label"?: string;
  /** Override aria-hidden explicitly. Omit to let the component decide based on aria-label. */
  "aria-hidden"?: boolean | "true" | "false";
  /** Additional class names merged onto the svg element. */
  className?: string;
}
