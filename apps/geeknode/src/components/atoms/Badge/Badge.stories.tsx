import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge";

const meta: Meta<typeof Badge> = {
  title: "Atoms/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: { children: "New", variant: "solid", color: "default", size: "md" },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Badge variant="solid">solid</Badge>
      <Badge variant="soft">soft</Badge>
      <Badge variant="outline">outline</Badge>
      <Badge variant="dot">dot</Badge>
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Badge color="default">default</Badge>
      <Badge color="success">success</Badge>
      <Badge color="warning">warning</Badge>
      <Badge color="error">error</Badge>
      <Badge color="info">info</Badge>
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Badge variant="solid" color="success">success</Badge>
        <Badge variant="soft" color="warning">warning</Badge>
        <Badge variant="outline" color="error">error</Badge>
        <Badge variant="dot" color="info">info</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Badge shape="pill">pill</Badge>
        <Badge shape="rounded">rounded</Badge>
      </div>
    </div>
  ),
};
