import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/atoms/Button/Button";
import { DropdownMenu } from "./DropdownMenu";
import type { DropdownMenuItemType } from "./DropdownMenu.types";

const items: DropdownMenuItemType[] = [
  { id: "edit", label: "Edit", icon: <Pencil size="var(--size-icon-sm)" /> },
  { id: "duplicate", label: "Duplicate", icon: <Copy size="var(--size-icon-sm)" />, shortcut: "⌘D" },
  { id: "sep-1", type: "separator" },
  { id: "delete", label: "Delete", icon: <Trash2 size="var(--size-icon-sm)" />, destructive: true },
];

const meta: Meta<typeof DropdownMenu> = {
  title: "Molecules/DropdownMenu",
  component: DropdownMenu,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof DropdownMenu>;

export const Default: Story = {
  render: () => (
    <DropdownMenu trigger={<Button variant="secondary">Actions</Button>} items={items} />
  ),
};

export const Placements: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      {(["bottom-start", "bottom-end", "top-start", "top-end"] as const).map((p) => (
        <DropdownMenu
          key={p}
          placement={p}
          trigger={<Button variant="secondary">{p}</Button>}
          items={items}
        />
      ))}
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-wrap items-center gap-[var(--space-6)] max-w-2xl">
      <DropdownMenu trigger={<Button variant="primary">Actions</Button>} items={items} />
      <DropdownMenu
        placement="bottom-end"
        trigger={<Button variant="secondary">More</Button>}
        items={items}
      />
    </div>
  ),
};
