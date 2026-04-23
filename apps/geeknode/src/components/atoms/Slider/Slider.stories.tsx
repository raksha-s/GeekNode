import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slider } from "./Slider";

const meta: Meta<typeof Slider> = {
  title: "Atoms/Slider",
  component: Slider,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Slider>;

export const Default: Story = {
  args: { defaultValue: 40, min: 0, max: 100, size: "md", "aria-label": "Volume" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <Slider size="sm" defaultValue={25} aria-label="sm" />
      <Slider size="md" defaultValue={50} aria-label="md" />
      <Slider size="lg" defaultValue={75} aria-label="lg" />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <Slider size="sm" defaultValue={25} aria-label="sm" />
      <Slider size="md" defaultValue={50} aria-label="md" />
      <Slider size="lg" defaultValue={75} aria-label="lg" />
      <Slider size="md" defaultValue={30} disabled aria-label="disabled" />
    </div>
  ),
};
