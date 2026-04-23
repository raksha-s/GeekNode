import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/atoms/Button/Button";
import { Popover } from "./Popover";

const meta: Meta<typeof Popover> = {
  title: "Molecules/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  render: () => (
    <Popover
      title="Node details"
      trigger={<Button variant="secondary">Open</Button>}
    >
      <p>Popover body content with more detail about the selected node.</p>
    </Popover>
  ),
};

export const Placements: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      {(["bottom-start", "bottom-end", "top-start", "top-end"] as const).map((p) => (
        <Popover
          key={p}
          placement={p}
          title={p}
          trigger={<Button variant="secondary">{p}</Button>}
        >
          <p>Placed at {p}.</p>
        </Popover>
      ))}
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      <Popover
        title="Node details"
        trigger={<Button variant="primary">Details</Button>}
      >
        <p>Popover body content with more detail about the selected node.</p>
      </Popover>
      <Popover
        placement="top-start"
        title="Quick tips"
        trigger={<Button variant="secondary">Tips</Button>}
      >
        <p>Keyboard-friendly, auto-closes on Escape.</p>
      </Popover>
    </div>
  ),
};
