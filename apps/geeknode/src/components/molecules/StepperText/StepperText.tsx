import { forwardRef, memo } from "react";
import { Check } from "lucide-react";
import type { StepItem, StepperTextProps } from "./StepperText.types";

type StepState = "inactive" | "active" | "completed";

/** Normalise a string or StepItem to a StepItem. */
function normalise(step: StepItem | string): StepItem {
  return typeof step === "string" ? { title: step } : step;
}

function getState(index: number, current: number): StepState {
  if (index < current) return "completed";
  if (index === current) return "active";
  return "inactive";
}

/* ─── Circle geometry ─────────────────────────────────────────────────────── *
 * Cell is sized to the largest marker (active, with double-ring). Track is
 * positioned at the vertical centre so dots of every state thread it cleanly. */
const CIRCLE_AREA = 28;               // px — cell height (active = 14 + 4 ring ×2 + breathing room)
const TRACK_TOP = CIRCLE_AREA / 2 - 1; // px — (half height) − half track-thickness

function circleStyle(state: StepState): React.CSSProperties {
  const base: React.CSSProperties = {
    borderRadius: "9999px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition:
      "background-color 300ms ease, box-shadow 300ms ease, border-color 300ms ease, width 300ms ease, height 300ms ease",
  };
  switch (state) {
    case "inactive":
      return {
        ...base,
        width: 12,
        height: 12,
        background: "var(--site-surface)",
        border: "2px solid var(--site-border)",
      };
    case "completed":
      return {
        ...base,
        width: 18,
        height: 18,
        background: "var(--site-brand)",
        /* hairline lift so completed dots read as filled pills, not flat circles */
        boxShadow:
          "0 1px 2px color-mix(in srgb, var(--site-brand) 40%, transparent)",
      };
    case "active":
      return {
        ...base,
        width: 14,
        height: 14,
        background: "var(--site-brand)",
        /* Modern double-ring: surface gap → translucent brand halo → soft glow.
         * The outer translucent layer adds the "electric" quality the new brand
         * primary expects, matching the .gn-btn-gradient resting glow. */
        boxShadow: [
          "0 0 0 4px var(--site-surface)",
          "0 0 0 6px color-mix(in srgb, var(--site-brand) 90%, transparent)",
          "0 0 0 10px color-mix(in srgb, var(--site-brand) 18%, transparent)",
          "0 2px 8px color-mix(in srgb, var(--site-brand) 35%, transparent)",
        ].join(", "),
      };
  }
}

/* ─── Label colour ────────────────────────────────────────────────────────── */
function labelColor(state: StepState): string {
  if (state === "active") return "var(--gn-stepper-label-color-active)";
  if (state === "completed") return "var(--gn-stepper-label-color-completed)";
  return "var(--gn-stepper-label-color-inactive)";
}

/* ─── Component ───────────────────────────────────────────────────────────── */

/**
 * StepperText — horizontal progress indicator with dot markers and a track line.
 *
 * Visual language (matches the design reference):
 *   • Continuous background track + filled progress track up to currentStep.
 *   • Active step: solid brand dot with white gap + brand outer ring.
 *   • Completed step: solid brand dot (smaller, no ring).
 *   • Inactive step: outlined circle (white fill, muted border).
 *   • Labels rendered below the dot: bold title + optional muted description.
 *   • Optionally wrapped in a white surface card (card=true, default).
 *
 * Accessibility:
 *   • <nav aria-label="Progress"> wraps the whole stepper.
 *   • <ol role="list"> / <li role="listitem"> for step semantics.
 *   • aria-current="step" on the active step.
 *   • Track + circles are aria-hidden — the semantic meaning is in the labels.
 *   • Clickable completed steps get an accessible aria-label.
 */
export const StepperText = memo(
  forwardRef<HTMLElement, StepperTextProps>(function StepperText(
    {
      steps: rawSteps,
      currentStep,
      orientation = "horizontal",
      card = true,
      onStepClick,
      className,
    },
    ref
  ) {
    const steps = rawSteps.map(normalise);
    const N = steps.length;
    const isHorizontal = orientation === "horizontal";

    /* Progress fill: from the centre of step-0 to the centre of currentStep.
     * Each step takes 1/N of the container width. Centre of step-i = (i+0.5)/N.
     * Fill width (% of container) = currentStep / N × 100. */
    const fillPct = N > 1 ? (currentStep / N) * 100 : 0;
    /* Track starts/ends at the centre of the first/last step = 0.5/N of width */
    const edgePct = (0.5 / N) * 100;

    const stepper = (
      <nav ref={ref} aria-label="Progress steps" className={className}>
        <ol
          role="list"
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: isHorizontal ? "row" : "column",
            gap: isHorizontal ? 0 : "var(--space-6)",
            position: "relative",
          }}
        >
          {/* ── Track (background) — horizontal only ── */}
          {isHorizontal && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: TRACK_TOP,
                left: `${edgePct}%`,
                right: `${edgePct}%`,
                height: 2,
                borderRadius: 9999,
                background: "var(--gn-stepper-connector-color)",
                pointerEvents: "none",
              }}
            />
          )}

          {/* ── Fill (progress) — horizontal only ── */}
          {isHorizontal && currentStep > 0 && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: TRACK_TOP,
                left: `${edgePct}%`,
                width: `${fillPct}%`,
                height: 2,
                borderRadius: 9999,
                background: "var(--gn-stepper-connector-color-completed)",
                transition: "width 300ms ease",
                pointerEvents: "none",
              }}
            />
          )}

          {steps.map((step, index) => {
            const state = getState(index, currentStep);
            const isActive = state === "active";
            const isCompleted = state === "completed";
            const clickable = isCompleted && !!onStepClick;

            const dot = (
              <div
                style={{
                  width: CIRCLE_AREA,
                  height: CIRCLE_AREA,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <div style={circleStyle(state)}>
                  {/* Completed dots carry an inner check — makes "done"
                   * readable without relying on colour alone (WCAG 1.4.1). */}
                  {isCompleted && (
                    <Check
                      aria-hidden="true"
                      strokeWidth={3}
                      style={{
                        width: 11,
                        height: 11,
                        color: "var(--site-brand-contrast)",
                      }}
                    />
                  )}
                </div>
              </div>
            );

            return (
              <li
                key={index}
                role="listitem"
                aria-current={isActive ? "step" : undefined}
                style={{
                  flex: isHorizontal ? 1 : undefined,
                  display: "flex",
                  flexDirection: isHorizontal ? "column" : "row",
                  alignItems: isHorizontal ? "center" : "flex-start",
                  gap: isHorizontal ? "var(--space-3)" : "var(--space-3)",
                }}
              >
                {/* Circle indicator — button when clickable */}
                {clickable ? (
                  <button
                    type="button"
                    aria-label={`Back to step ${index + 1}: ${step.title}`}
                    onClick={() => onStepClick(index)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      lineHeight: 0,
                      outline: "none",
                    }}
                    className="focus-visible:ring-2 focus-visible:ring-[var(--site-brand)] focus-visible:ring-offset-2 rounded-full"
                  >
                    {dot}
                  </button>
                ) : (
                  dot
                )}

                {/* Label */}
                <div
                  style={{
                    textAlign: isHorizontal ? "center" : "start",
                    color: labelColor(state),
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: "var(--text-sm)",
                      fontWeight: isActive ? 700 : 500,
                      lineHeight: 1.4,
                      color: labelColor(state),
                      transition: "color 300ms ease, font-weight 300ms ease",
                    }}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontSize: "var(--text-xs)",
                        lineHeight: 1.4,
                        color: "var(--gn-stepper-label-color-inactive)",
                      }}
                    >
                      {step.description}
                    </p>
                  )}
                </div>

                {/* Vertical connector (not on last step, vertical mode only) */}
                {!isHorizontal && index < N - 1 && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      insetBlockStart: CIRCLE_AREA,
                      insetInlineStart: CIRCLE_AREA / 2 - 1,
                      width: 2,
                      height: "var(--space-6)",
                      background:
                        isCompleted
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

    if (!card) return stepper;

    return (
      <div
        style={{
          background: "var(--site-surface)",
          borderRadius: "var(--gn-btn-radius)",
          padding: "var(--space-8) var(--space-6)",
          boxShadow: "0 2px 12px color-mix(in srgb, var(--color-tetsu-kon-blue) 8%, transparent)",
          border: "1px solid var(--site-border)",
        }}
      >
        {stepper}
      </div>
    );
  })
);
StepperText.displayName = "StepperText";
