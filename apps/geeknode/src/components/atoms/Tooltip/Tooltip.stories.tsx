import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/atoms/Button/Button";
import { Tooltip } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  render: () => (
    <Tooltip content="Runs the current simulation">
      <Button variant="primary">Run</Button>
    </Tooltip>
  ),
};

export const Placements: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      <Tooltip content="top" placement="top">
        <Button variant="secondary">top</Button>
      </Tooltip>
      <Tooltip content="right" placement="right">
        <Button variant="secondary">right</Button>
      </Tooltip>
      <Tooltip content="bottom" placement="bottom">
        <Button variant="secondary">bottom</Button>
      </Tooltip>
      <Tooltip content="left" placement="left">
        <Button variant="secondary">left</Button>
      </Tooltip>
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      <Tooltip content="Runs the current simulation" placement="top">
        <Button variant="primary">Run</Button>
      </Tooltip>
      <Tooltip content="Save the current flow" placement="bottom">
        <Button variant="secondary">Save</Button>
      </Tooltip>
    </div>
  ),
};
