import { forwardRef, memo, useMemo } from "react";
import { Button as VendoredButton } from "@geeklego/ui";
import type { ButtonProps } from "./Button.types";

/**
 * GeekNode Button — wraps the @geeklego/ui Button and applies the GeekNode
 * primary-CTA gradient (.gn-btn-gradient) when variant="primary".
 *
 * All other variants pass through unchanged. The gradient itself is defined
 * in apps/geeknode/src/design-system/geeknode-theme.css and is built entirely
 * from GeekNode palette primitives via color-mix() — no raw hex in TSX.
 */
const GRADIENT_CLASS = "gn-btn-gradient";

export const Button = memo(
  forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    { variant = "primary", className, ...rest },
    ref
  ) {
    const mergedClassName = useMemo(() => {
      if (variant !== "primary") return className;
      return className ? `${GRADIENT_CLASS} ${className}` : GRADIENT_CLASS;
    }, [variant, className]);

    return (
      <VendoredButton
        ref={ref}
        variant={variant}
        className={mergedClassName}
        {...rest}
      />
    );
  })
);
Button.displayName = "Button";
