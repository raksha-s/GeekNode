import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StepperText } from "./StepperText";

const STEPS = ["Import design", "Map flows", "Run simulation", "Review results"];
const SHORT = ["Setup", "Configure", "Launch"];

const meta: Meta<typeof StepperText> = {
  title: "Molecules/StepperText",
  component: StepperText,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof StepperText>;

export const Default: Story = {
  args: { steps: STEPS, currentStep: 1, orientation: "horizontal" },
  render: (args) => (
    <div style={{ width: "480px" }}>
      <StepperText {...args} />
    </div>
  ),
};

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-10)]" style={{ width: "480px" }}>
      <div>
        <p className="text-[length:var(--text-xs)] mb-[var(--space-4)]" style={{ color: "var(--site-fg-muted)" }}>
          Step 1 active (0 completed)
        </p>
        <StepperText steps={SHORT} currentStep={0} />
      </div>
      <div>
        <p className="text-[length:var(--text-xs)] mb-[var(--space-4)]" style={{ color: "var(--site-fg-muted)" }}>
          Step 2 active (1 completed)
        </p>
        <StepperText steps={SHORT} currentStep={1} />
      </div>
      <div>
        <p className="text-[length:var(--text-xs)] mb-[var(--space-4)]" style={{ color: "var(--site-fg-muted)" }}>
          Step 3 active (2 completed)
        </p>
        <StepperText steps={SHORT} currentStep={2} />
      </div>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <StepperText steps={STEPS} currentStep={2} orientation="vertical" />
  ),
};

export const Interactive: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [step, setStep] = useState(2);
    return (
      <div className="flex flex-col gap-[var(--space-6)]" style={{ width: "480px" }}>
        <StepperText steps={STEPS} currentStep={step} onStepClick={setStep} />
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
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === STEPS.length - 1}
            style={{
              padding: "var(--space-2) var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--site-border)",
              color: "var(--site-fg)",
              background: "var(--site-surface)",
              cursor: step === STEPS.length - 1 ? "not-allowed" : "pointer",
              opacity: step === STEPS.length - 1 ? 0.4 : 1,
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
    <div className="flex flex-col gap-[var(--space-8)]" style={{ width: "480px" }}>
      <StepperText steps={STEPS} currentStep={1} orientation="horizontal" />
      <StepperText steps={STEPS} currentStep={2} orientation="vertical" />
    </div>
  ),
};
