import type { Meta, StoryObj } from "@storybook/react-vite";
import { TopNav } from "./TopNav";

const meta: Meta<typeof TopNav> = {
  title: "Organisms/TopNav",
  component: TopNav,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof TopNav>;

export const Default: Story = {};
export const DarkMode: Story = { globals: { theme: "dark" } };
