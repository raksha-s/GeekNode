import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "./Switch";

const meta: Meta<typeof Switch> = {
  title: "Atoms/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Switch>;

export const Default: Story = {
  args: { label: "Enable notifications", defaultChecked: true },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Switch variant="default" label="default" defaultChecked />
      <Switch variant="success" label="success" defaultChecked />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Switch size="sm" label="sm" defaultChecked />
      <Switch size="md" label="md" defaultChecked />
      <Switch size="lg" label="lg" defaultChecked />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Switch variant="success" label="Success on" defaultChecked />
      <Switch label="Disabled" disabled />
      <Switch labelPosition="left" label="Label on left" defaultChecked />
    </div>
  ),
};
