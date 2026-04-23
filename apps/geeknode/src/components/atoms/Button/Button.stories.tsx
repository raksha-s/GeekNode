import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "destructive", "link"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    isLoading: { control: "boolean" },
    iconOnly: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: { variant: "primary", size: "md", children: "Run simulation" },
};

export const PrimaryGradient: Story = {
  name: "Primary — Framer-style gradient",
  render: () => (
    <div className="flex flex-col items-stretch gap-[var(--space-6)]">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Button variant="primary" size="sm">Run simulation</Button>
        <Button variant="primary" size="md">Run simulation</Button>
        <Button variant="primary" size="lg">Run simulation</Button>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Button
          variant="primary"
          leftIcon={<Plus size="var(--size-icon-sm)" />}
        >
          Add node
        </Button>
        <Button
          variant="primary"
          rightIcon={<ArrowRight size="var(--size-icon-sm)" />}
        >
          Continue
        </Button>
        <Button variant="primary" iconOnly leftIcon={<Plus size="var(--size-icon-md)" />}>
          Add node
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Button variant="primary" isLoading>Running…</Button>
        <Button variant="primary" disabled>Disabled</Button>
      </div>
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-[var(--space-3)]">
      <Button size="xs">xs</Button>
      <Button size="sm">sm</Button>
      <Button size="md">md</Button>
      <Button size="lg">lg</Button>
      <Button size="xl">xl</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-3)]">
      <Button leftIcon={<Plus size="var(--size-icon-sm)" />}>Add node</Button>
      <Button rightIcon={<ArrowRight size="var(--size-icon-sm)" />}>Continue</Button>
      <Button variant="destructive" leftIcon={<Trash2 size="var(--size-icon-sm)" />}>
        Delete
      </Button>
    </div>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <div className="flex items-center gap-[var(--space-3)]">
      <Button iconOnly leftIcon={<Plus size="var(--size-icon-md)" />}>
        Add node
      </Button>
      <Button iconOnly variant="ghost" leftIcon={<Plus size="var(--size-icon-md)" />}>
        Add node
      </Button>
    </div>
  ),
};

export const Loading: Story = {
  args: { isLoading: true, children: "Running…" },
};

export const Disabled: Story = {
  args: { disabled: true, children: "Disabled" },
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col items-stretch gap-[var(--space-3)] max-w-2xl">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex items-center gap-[var(--space-3)]">
        <Button leftIcon={<Plus size="var(--size-icon-sm)" />}>Add node</Button>
        <Button isLoading>Running…</Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  ),
};
