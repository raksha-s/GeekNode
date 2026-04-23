import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "Atoms/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: { label: "Include hidden nodes", defaultChecked: true },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Checkbox size="sm" label="sm" defaultChecked />
      <Checkbox size="md" label="md" defaultChecked />
      <Checkbox size="lg" label="lg" defaultChecked />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Indeterminate" indeterminate />
      <Checkbox label="Disabled" disabled />
    </div>
  ),
};
