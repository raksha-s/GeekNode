import { forwardRef, memo } from "react";
import { Check } from "lucide-react";
import type { StepperTextProps } from "./StepperText.types";

type StepState = "inactive" | "active" | "completed";

function getStepState(index: number, currentStep: number): StepState {
  if (index < currentStep) return "completed";
  if (index === currentStep) return "active";
  return "inactive";
}

/** Inline styles that consume component tokens — no class-name hacks needed. */
const circleStyle: Record<StepState, React.CSSProperties> = {
  inactive: {
    backgroundColor: "var(--gn-stepper-circle-bg-inactive)",
    border: "2px solid var(--gn-stepper-circle-border-inactive)",
    color: "var(--gn-stepper-circle-fg-inactive)",
  },
  active: {
    backgroundColor: "var(--gn-stepper-circle-bg-active)",
    border: "2px solid var(--gn-stepper-circle-bg-active)",
    color: "var(--gn-stepper-circle-fg-active)",
  },
  completed: {
    backgroundColor: "var(--gn-stepper-circle-bg-completed)",
    border: "2px solid var(--gn-stepper-circle-bg-completed)",
    color: "var(--gn-stepper-circle-fg-completed)",
  },
};

const labelStyle: Record<StepState, React.CSSProperties> = {
  inactive: { color: "var(--gn-stepper-label-color-inactive)" },
  active:   { color: "var(--gn-stepper-label-color-active)", fontWeight: 600 },
  completed: { color: "var(--gn-stepper-label-color-completed)" },
};

/**
 * StepperText — numbered multi-step progress indicator.
 *
 * Completed steps show a checkmark and are optionally clickable for back-navigation.
 * Active step shows the step number in the brand color.
 * Inactive steps show the number in a muted neutral circle.
 *
 * Accessibility:
 *   - nav + aria-label wraps the whole stepper.
 *   - Each step has role="listitem" inside a role="list".
 *   - aria-current="step" applied to the active step.
 *   - Connectors are aria-hidden.
 */
export const StepperText = memo(
  forwardRef<HTMLElement, StepperTextProps>(function StepperText(
    {
      steps,
      currentStep,
      orientation = "horizontal",
      onStepClick,
      className,
    },
    ref
  ) {
    const isHorizontal = orientation === "horizontal";

    return (
      <nav
        ref={ref}
        aria-label="Progress steps"
        className={className}
      >
        <ol
          role="list"
          className={
            isHorizontal
              ? "flex items-start"
              : "flex flex-col gap-[var(--space-1)]"
          }
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {steps.map((label, index) => {
            const state = getStepState(index, currentStep);
            const isCompleted = state === "completed";
            const isActive = state === "active";
            const isLast = index === steps.length - 1;
            const isClickable = isCompleted && !!onStepClick;

            return (
              <li
                key={index}
                role="listitem"
                aria-current={isActive ? "step" : undefined}
                className={
                  isHorizontal
                    ? "flex flex-col items-center flex-1 relative"
                    : "flex items-center gap-[var(--space-3)] relative"
                }
              >
                {/* ── Connector line (not on last step) ── */}
                {!isLast && isHorizontal && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: "calc(var(--gn-stepper-circle-size) / 2)",
                      insetInlineStart: "50%",
                      width: "100%",
                      height: "var(--gn-stepper-connector-thickness)",
                      backgroundColor: isCompleted
                        ? "var(--gn-stepper-connector-color-completed)"
                        : "var(--gn-stepper-connector-color)",
                      transition: "background-color 300ms ease",
                    }}
                  />
                )}

                {/* ── Step content (circle + label) ── */}
                <div
                  className={
                    isHorizontal
                      ? "flex flex-col items-center gap-[var(--space-2)] relative z-[1]"
                      : "flex items-center gap-[var(--space-3)]"
                  }
                >
                  {/* Circle */}
                  {isClickable ? (
                    <button
                      type="button"
                      onClick={() => onStepClick(index)}
                      aria-label={`Go back to step ${index + 1}: ${label}`}
                      style={{
                        ...circleStyle[state],
                        width: "var(--gn-stepper-circle-size)",
                        height: "var(--gn-stepper-circle-size)",
                        minWidth: "var(--gn-stepper-circle-size)",
                        borderRadius: "9999px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "var(--gn-stepper-circle-font-size)",
                        fontWeight: 600,
                        lineHeight: 1,
                        cursor: "pointer",
                        transition: "background-color 300ms ease, border-color 300ms ease",
                        outline: "none",
                      }}
                      className="focus-visible:ring-2 focus-visible:ring-[var(--site-brand)] focus-visible:ring-offset-2"
                    >
                      <Check
                        aria-hidden="true"
                        style={{ width: "var(--size-icon-xs)", height: "var(--size-icon-xs)" }}
                      />
                    </button>
                  ) : (
                    <span
                      aria-hidden="true"
                      style={{
                        ...circleStyle[state],
                        width: "var(--gn-stepper-circle-size)",
                        height: "var(--gn-stepper-circle-size)",
                        minWidth: "var(--gn-stepper-circle-size)",
                        borderRadius: "9999px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "var(--gn-stepper-circle-font-size)",
                        fontWeight: 600,
                        lineHeight: 1,
                        transition: "background-color 300ms ease, border-color 300ms ease",
                      }}
                    >
                      {isCompleted ? (
                        <Check
                          aria-hidden="true"
                          style={{ width: "var(--size-icon-xs)", height: "var(--size-icon-xs)" }}
                        />
                      ) : (
                        index + 1
                      )}
                    </span>
                  )}

                  {/* Label */}
                  <span
                    style={{
                      ...labelStyle[state],
                      fontSize: "var(--gn-stepper-label-font-size)",
                      lineHeight: 1.4,
                      textAlign: isHorizontal ? "center" : "start",
                      maxWidth: isHorizontal ? "6rem" : undefined,
                      transition: "color 300ms ease",
                    }}
                  >
                    {label}
                  </span>
                </div>

                {/* Vertical connector */}
                {!isLast && !isHorizontal && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      insetBlockStart: "var(--gn-stepper-circle-size)",
                      insetInlineStart: "calc(var(--gn-stepper-circle-size) / 2 - var(--gn-stepper-connector-thickness) / 2)",
                      width: "var(--gn-stepper-connector-thickness)",
                      height: "var(--space-6)",
                      backgroundColor: isCompleted
                        ? "var(--gn-stepper-connector-color-completed)"
                        : "var(--gn-stepper-connector-color)",
                      transition: "background-color 300ms ease",
                    }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  })
);
StepperText.displayName = "StepperText";
