import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "./Tag";

const meta: Meta<typeof Tag> = {
  title: "Atoms/Tag",
  component: Tag,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Tag>;

export const Default: Story = {
  args: { children: "user-flow", variant: "soft", color: "brand", size: "md" },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Tag variant="solid">solid</Tag>
      <Tag variant="soft">soft</Tag>
      <Tag variant="outline">outline</Tag>
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Tag color="default">default</Tag>
      <Tag color="brand">brand</Tag>
      <Tag color="success">success</Tag>
      <Tag color="warning">warning</Tag>
      <Tag color="error">error</Tag>
      <Tag color="info">info</Tag>
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Tag variant="solid" color="brand">brand</Tag>
        <Tag variant="soft" color="success">success</Tag>
        <Tag variant="outline" color="warning">warning</Tag>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Tag size="sm" color="info">sm</Tag>
        <Tag size="md" color="info">md</Tag>
      </div>
    </div>
  ),
};
