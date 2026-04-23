import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@/components/atoms/Input/Input";
import { FormField } from "./FormField";

const meta: Meta<typeof FormField> = {
  title: "Molecules/FormField",
  component: FormField,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof FormField>;

export const Default: Story = {
  render: () => (
    <div className="max-w-2xl">
      <FormField label="Node name" htmlFor="node-name" hint="Appears in the canvas header.">
        <Input id="node-name" placeholder="e.g. Checkout step" />
      </FormField>
    </div>
  ),
};

export const LabelPositions: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <FormField label="Top (default)" htmlFor="f-top" labelPosition="top">
        <Input id="f-top" placeholder="Top-aligned label" />
      </FormField>
      <FormField label="Left" htmlFor="f-left" labelPosition="left">
        <Input id="f-left" placeholder="Left-aligned label" />
      </FormField>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <FormField label="Required" htmlFor="f-req" required hint="Required field">
        <Input id="f-req" placeholder="Required" />
      </FormField>
      <FormField label="Optional" htmlFor="f-opt" optional hint="You can skip this">
        <Input id="f-opt" placeholder="Optional" />
      </FormField>
      <FormField label="With error" htmlFor="f-err" error="This field is required">
        <Input id="f-err" placeholder="Invalid" aria-invalid />
      </FormField>
      <FormField label="Disabled" htmlFor="f-dis" disabled>
        <Input id="f-dis" placeholder="Disabled" disabled />
      </FormField>
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <FormField label="Node name" htmlFor="f-d1" hint="Appears in the canvas header.">
        <Input id="f-d1" placeholder="e.g. Checkout step" />
      </FormField>
      <FormField label="With error" htmlFor="f-d2" error="This field is required">
        <Input id="f-d2" placeholder="Invalid" aria-invalid />
      </FormField>
    </div>
  ),
};
