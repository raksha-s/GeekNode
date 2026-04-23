export type StepperOrientation = "horizontal" | "vertical";

/** A step can be a plain string (used as title) or a full object with optional description. */
export interface StepItem {
  title: string;
  /** Optional sub-label rendered below the title. */
  description?: string;
}

export interface StepperTextProps {
  /**
   * Ordered list of steps. Pass a plain string or a full StepItem.
   * Minimum 2 steps for connectors to be meaningful.
   */
  steps: Array<StepItem | string>;
  /**
   * Zero-based index of the currently active step.
   * Steps before this are "completed"; steps after are "inactive".
   */
  currentStep: number;
  /** Layout direction. Defaults to "horizontal". */
  orientation?: StepperOrientation;
  /**
   * Wraps the stepper in a white card with rounded corners and a subtle shadow.
   * Defaults to true (matches the design reference).
   */
  card?: boolean;
  /**
   * Callback fired when a completed step indicator is clicked (back-navigation).
   * If omitted, completed steps are non-interactive.
   */
  onStepClick?: (index: number) => void;
  /** Additional class names on the outermost element. */
  className?: string;
}
