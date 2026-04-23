import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StepperText } from "./StepperText";
import type { StepItem } from "./StepperText.types";

const STEPS_SIMPLE: StepItem[] = [
  { title: "First Step",   description: "Explain your step here." },
  { title: "Second Step",  description: "Explain your step here." },
  { title: "Third Step",   description: "Explain your step here." },
];

const STEPS_FULL: StepItem[] = [
  { title: "Import design",    description: "Upload your Figma file." },
  { title: "Map flows",        description: "Connect screen transitions." },
  { title: "Run simulation",   description: "Kick off the behaviour run." },
  { title: "Review results",   description: "Inspect heatmaps and logs." },
];

const meta: Meta<typeof StepperText> = {
  title: "Molecules/StepperText",
  component: StepperText,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof StepperText>;

/** Matches the reference screenshot — card wrapper, 3 steps, step 1 active. */
export const Default: Story = {
  render: () => (
    <div style={{ width: 520 }}>
      <StepperText steps={STEPS_SIMPLE} currentStep={0} />
    </div>
  ),
};

/** All three state combinations side-by-side (matches image 1 in the reference). */
export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)]" style={{ width: 520 }}>
      <StepperText steps={STEPS_SIMPLE} currentStep={0} />
      <StepperText steps={STEPS_SIMPLE} currentStep={1} />
      <StepperText steps={STEPS_SIMPLE} currentStep={2} />
    </div>
  ),
};

/** Four-step flow with descriptions. */
export const FourSteps: Story = {
  render: () => (
    <div style={{ width: 640 }}>
      <StepperText steps={STEPS_FULL} currentStep={1} />
    </div>
  ),
};

/** Without the card wrapper — embed inside your own surface. */
export const NoCard: Story = {
  render: () => (
    <div
      style={{
        width: 520,
        padding: "var(--space-6)",
        background: "var(--site-bg)",
        borderRadius: "var(--radius-lg)",
      }}
    >
      <StepperText steps={STEPS_SIMPLE} currentStep={1} card={false} />
    </div>
  ),
};

/** Vertical layout. */
export const Vertical: Story = {
  render: () => (
    <div style={{ width: 300 }}>
      <StepperText steps={STEPS_FULL} currentStep={2} orientation="vertical" />
    </div>
  ),
};

/** Click completed steps to go back. */
export const Interactive: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [step, setStep] = useState(1);
    return (
      <div className="flex flex-col gap-[var(--space-6)]" style={{ width: 520 }}>
        <StepperText
          steps={STEPS_FULL}
          currentStep={step}
          onStepClick={setStep}
        />
        <div className="flex gap-[var(--space-3)] justify-center">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            style={{
              padding: "var(--space-2) var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--site-border)",
              color: "var(--site-fg)",
              background: "var(--site-surface)",
              cursor: step === 0 ? "not-allowed" : "pointer",
              opacity: step === 0 ? 0.4 : 1,
            }}
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(STEPS_FULL.length - 1, s + 1))}
            disabled={step === STEPS_FULL.length - 1}
            style={{
              padding: "var(--space-2) var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--site-border)",
              color: "var(--site-fg)",
              background: "var(--site-surface)",
              cursor: step === STEPS_FULL.length - 1 ? "not-allowed" : "pointer",
              opacity: step === STEPS_FULL.length - 1 ? 0.4 : 1,
            }}
          >
            Next →
          </button>
        </div>
      </div>
    );
  },
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)]" style={{ width: 520 }}>
      <StepperText steps={STEPS_SIMPLE} currentStep={0} />
      <StepperText steps={STEPS_SIMPLE} currentStep={1} />
    </div>
  ),
};
