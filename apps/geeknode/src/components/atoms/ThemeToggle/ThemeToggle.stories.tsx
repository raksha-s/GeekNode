import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeToggle } from "./ThemeToggle";

const meta: Meta<typeof ThemeToggle> = {
  title: "Atoms/ThemeToggle",
  component: ThemeToggle,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "destructive", "link"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    disabled: { control: "boolean" },
  },
};
export default meta;
type Story = StoryObj<typeof ThemeToggle>;

export const Default: Story = {
  args: { variant: "ghost", size: "md" },
};

export const Outline: Story = {
  args: { variant: "outline", size: "md" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <ThemeToggle size="xs" />
      <ThemeToggle size="sm" />
      <ThemeToggle size="md" />
      <ThemeToggle size="lg" />
      <ThemeToggle size="xl" />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
};
