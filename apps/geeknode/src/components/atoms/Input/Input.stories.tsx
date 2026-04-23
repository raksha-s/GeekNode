import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./Input";

const meta: Meta<typeof Input> = {
  title: "Atoms/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: { placeholder: "Enter a value", size: "md" },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Input variant="default" placeholder="default" />
      <Input variant="filled" placeholder="filled" />
      <Input variant="flushed" placeholder="flushed" />
      <Input variant="unstyled" placeholder="unstyled" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Input size="sm" placeholder="sm" />
      <Input size="md" placeholder="md" />
      <Input size="lg" placeholder="lg" />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <Input variant="default" placeholder="Default" />
      <Input variant="filled" placeholder="Filled" />
      <Input variant="flushed" placeholder="Flushed" />
      <Input disabled placeholder="Disabled" />
    </div>
  ),
};
