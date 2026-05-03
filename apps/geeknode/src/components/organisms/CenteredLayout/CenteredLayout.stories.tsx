import type { Meta, StoryObj } from "@storybook/react-vite";
import { CenteredLayout } from "./CenteredLayout";

const meta: Meta<typeof CenteredLayout> = {
  title: "Organisms/CenteredLayout",
  component: CenteredLayout,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof CenteredLayout>;

export const Default: Story = {
  args: {
    children: (
      <div className="space-y-[var(--space-4)]">
        <h1 className="font-display text-[var(--font-size-40)]">Simulation running…</h1>
        <p className="text-body-md text-[var(--site-fg-muted)]">
          Analyzing UI → Mapping intent → Simulating behavior
        </p>
      </div>
    ),
  },
};
export const DarkMode: Story = { ...Default, globals: { theme: "dark" } };
