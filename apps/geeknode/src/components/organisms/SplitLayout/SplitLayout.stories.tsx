import type { Meta, StoryObj } from "@storybook/react-vite";
import { SplitLayout } from "./SplitLayout";

const meta: Meta<typeof SplitLayout> = {
  title: "Organisms/SplitLayout",
  component: SplitLayout,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof SplitLayout>;

export const Default: Story = {
  args: {
    primary: (
      <div className="space-y-[var(--space-4)]">
        <h1 className="font-display text-[var(--font-size-32)]">Step 1 · Context</h1>
        <p className="text-body-md text-[var(--site-fg-muted)]">
          Form pane content.
        </p>
      </div>
    ),
    secondary: (
      <div className="flex flex-1 items-center justify-center p-[var(--space-8)] text-body-sm text-[var(--site-fg-muted)]">
        Preview pane (md+)
      </div>
    ),
  },
};
export const DarkMode: Story = { ...Default, globals: { theme: "dark" } };
