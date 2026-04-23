import { forwardRef, memo } from "react";
import { Button } from "../Button/Button";
import type { IconButtonProps } from "./IconButton.types";

/**
 * IconButton — square icon-only button with a visible accessible label.
 *
 * Wraps the GeekNode Button (inherits the primary gradient on variant="primary").
 * The `label` prop becomes the visually-hidden children that the vendored Button
 * uses as its aria-label when iconOnly=true.
 *
 * Usage:
 *   <IconButton icon={<Icon name="Search" size="sm" />} label="Search" />
 *   <IconButton icon={<Icon name="Trash2" size="sm" />} label="Delete file" variant="destructive" />
 */
export const IconButton = memo(
  forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
    {
      icon,
      label,
      variant = "primary",
      size = "md",
      disabled,
      isLoading,
      className,
      onClick,
      type = "button",
    },
    ref
  ) {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        iconOnly
        leftIcon={icon}
        disabled={disabled}
        isLoading={isLoading}
        className={className}
        onClick={onClick}
        type={type}
      >
        {/* Visually hidden — used as the accessible button name */}
        {label}
      </Button>
    );
  })
);
IconButton.displayName = "IconButton";
