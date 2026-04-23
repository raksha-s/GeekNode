import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./Textarea";

const meta: Meta<typeof Textarea> = {
  title: "Atoms/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: { placeholder: "Describe the behavior…", size: "md", rows: 4 },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Textarea variant="default" placeholder="default" rows={3} />
      <Textarea variant="filled" placeholder="filled" rows={3} />
      <Textarea variant="flushed" placeholder="flushed" rows={3} />
      <Textarea variant="unstyled" placeholder="unstyled" rows={3} />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <Textarea size="sm" placeholder="sm" rows={2} />
      <Textarea size="md" placeholder="md" rows={2} />
      <Textarea size="lg" placeholder="lg" rows={2} />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <Textarea variant="default" placeholder="Default" rows={3} />
      <Textarea variant="filled" placeholder="Filled" rows={3} />
      <Textarea disabled placeholder="Disabled" rows={3} />
    </div>
  ),
};
