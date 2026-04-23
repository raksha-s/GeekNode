import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "./Accordion";
import type { AccordionItem } from "./Accordion.types";

const items: AccordionItem[] = [
  { id: "intro", title: "What is GeekNode?", content: "A design-time user behavior simulator for UI/UX designers." },
  { id: "nodes", title: "What are nodes?", content: "Nodes represent steps in a simulated user flow." },
  { id: "export", title: "Can I export results?", content: "Yes — export simulation runs as JSON or PNG snapshots." },
];

const meta: Meta<typeof Accordion> = {
  title: "Molecules/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Accordion>;

export const Default: Story = {
  render: () => (
    <div className="max-w-2xl">
      <Accordion items={items} />
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <Accordion variant="default" items={items} />
      <Accordion variant="bordered" items={items} />
      <Accordion variant="flush" items={items} />
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-6)] max-w-2xl">
      <Accordion variant="default" mode="single" items={items} />
      <Accordion variant="bordered" mode="multiple" size="lg" items={items} />
    </div>
  ),
};
