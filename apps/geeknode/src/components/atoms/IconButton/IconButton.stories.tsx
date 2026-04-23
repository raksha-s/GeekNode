import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "./IconButton";
import { Icon } from "../Icon/Icon";

const meta: Meta<typeof IconButton> = {
  title: "Atoms/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  args: {
    icon: <Icon name="Search" size="sm" aria-hidden />,
    label: "Search",
    variant: "primary",
    size: "md",
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <IconButton icon={<Icon name="Plus" size="sm" aria-hidden />} label="Add" variant="primary" />
      <IconButton icon={<Icon name="Copy" size="sm" aria-hidden />} label="Copy" variant="secondary" />
      <IconButton icon={<Icon name="Edit" size="sm" aria-hidden />} label="Edit" variant="outline" />
      <IconButton icon={<Icon name="Share" size="sm" aria-hidden />} label="Share" variant="ghost" />
      <IconButton icon={<Icon name="Trash2" size="sm" aria-hidden />} label="Delete" variant="destructive" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <IconButton icon={<Icon name="Search" size="xs" aria-hidden />} label="Search small" size="xs" />
      <IconButton icon={<Icon name="Search" size="sm" aria-hidden />} label="Search" size="sm" />
      <IconButton icon={<Icon name="Search" size="md" aria-hidden />} label="Search medium" size="md" />
      <IconButton icon={<Icon name="Search" size="md" aria-hidden />} label="Search large" size="lg" />
      <IconButton icon={<Icon name="Search" size="lg" aria-hidden />} label="Search xl" size="xl" />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <IconButton icon={<Icon name="Download" size="sm" aria-hidden />} label="Download" />
      <IconButton icon={<Icon name="Loader2" size="sm" aria-hidden />} label="Loading…" isLoading />
      <IconButton icon={<Icon name="Download" size="sm" aria-hidden />} label="Disabled" disabled />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <IconButton icon={<Icon name="Plus" size="sm" aria-hidden />} label="Add" variant="primary" />
      <IconButton icon={<Icon name="Settings" size="sm" aria-hidden />} label="Settings" variant="secondary" />
      <IconButton icon={<Icon name="Trash2" size="sm" aria-hidden />} label="Delete" variant="destructive" />
    </div>
  ),
};
