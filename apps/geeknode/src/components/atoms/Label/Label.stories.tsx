import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "./Label";

const meta: Meta<typeof Label> = {
  title: "Atoms/Label",
  component: Label,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {
  args: { children: "Node name", htmlFor: "node-name" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Label size="sm">Small label</Label>
      <Label size="md">Medium label</Label>
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Label size="sm">Small label</Label>
      <Label size="md">Medium label</Label>
      <Label size="md" htmlFor="x">Label with htmlFor</Label>
    </div>
  ),
};
