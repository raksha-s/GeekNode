export type StepperOrientation = "horizontal" | "vertical";

export interface StepperTextProps {
  /**
   * Ordered list of step labels. The step number is derived from the array index.
   * Minimum 2 steps required for meaningful connector lines.
   */
  steps: string[];
  /**
   * Zero-based index of the currently active step.
   * Steps before this index are rendered as "completed".
   * This step is rendered as "active".
   * Steps after are rendered as "inactive".
   */
  currentStep: number;
  /** Layout direction. Defaults to "horizontal". */
  orientation?: StepperOrientation;
  /**
   * Callback fired when a completed step is clicked.
   * If omitted, completed steps are non-interactive.
   */
  onStepClick?: (index: number) => void;
  /** Additional class names on the root element. */
  className?: string;
}
