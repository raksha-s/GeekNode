import type { Meta, StoryObj } from "@storybook/react-vite";
import { RadioGroup } from "./RadioGroup";

const options = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const meta: Meta<typeof RadioGroup> = {
  title: "Atoms/RadioGroup",
  component: RadioGroup,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
  args: {
    name: "priority",
    legend: "Priority",
    options,
    defaultValue: "medium",
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <RadioGroup
        name="variant-default"
        legend="Default"
        variant="default"
        options={options}
        defaultValue="low"
      />
      <RadioGroup
        name="variant-boxed"
        legend="Boxed"
        variant="boxed"
        options={options}
        defaultValue="medium"
      />
    </div>
  ),
};

export const Orientations: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <RadioGroup
        name="orient-vertical"
        legend="Vertical"
        orientation="vertical"
        options={options}
        defaultValue="low"
      />
      <RadioGroup
        name="orient-horizontal"
        legend="Horizontal"
        orientation="horizontal"
        options={options}
        defaultValue="medium"
      />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <RadioGroup
        name="dark-default"
        legend="Priority"
        options={options}
        defaultValue="medium"
      />
      <RadioGroup
        name="dark-boxed"
        legend="Boxed horizontal"
        variant="boxed"
        orientation="horizontal"
        options={options}
        defaultValue="high"
      />
    </div>
  ),
};
