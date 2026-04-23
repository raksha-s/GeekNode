import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchBar } from "./SearchBar";

const meta: Meta<typeof SearchBar> = {
  title: "Molecules/SearchBar",
  component: SearchBar,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof SearchBar>;

export const Default: Story = {
  args: { placeholder: "Search nodes…", size: "md" },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <SearchBar variant="default" placeholder="default" />
      <SearchBar variant="filled" placeholder="filled" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <SearchBar size="sm" placeholder="sm" />
      <SearchBar size="md" placeholder="md" />
      <SearchBar size="lg" placeholder="lg" />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)] max-w-2xl">
      <SearchBar variant="default" placeholder="Search nodes…" />
      <SearchBar variant="filled" placeholder="Search flows…" />
      <SearchBar size="lg" placeholder="Large search" />
    </div>
  ),
};
