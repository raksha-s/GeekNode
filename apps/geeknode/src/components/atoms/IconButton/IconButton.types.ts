import type { ReactNode } from "react";
import type { ButtonVariant, ButtonSize } from "../Button/Button.types";

export interface IconButtonProps {
  /** The icon to render inside the button. Use the <Icon> atom or a raw lucide component. */
  icon: ReactNode;
  /**
   * Accessible label for the button. Required — rendered as the visually-hidden
   * children (i.e. the aria-label the vendored Button uses in iconOnly mode).
   */
  label: string;
  /** Visual variant. Defaults to "primary". Primary picks up the GeekNode gradient. */
  variant?: ButtonVariant;
  /** Height / touch-target size. Defaults to "md". */
  size?: ButtonSize;
  /** Disabled state. */
  disabled?: boolean;
  /** Loading state — replaces icon with a spinner. */
  isLoading?: boolean;
  /** Additional class names applied to the button element. */
  className?: string;
  /** Click handler. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** HTML type attribute. Defaults to "button". */
  type?: "button" | "submit" | "reset";
}
