import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "./Icon";

const meta: Meta<typeof Icon> = {
  title: "Atoms/Icon",
  component: Icon,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    name: { control: "text" },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl"],
    },
  },
};
export default meta;
type Story = StoryObj<typeof Icon>;

export const Default: Story = {
  args: { name: "Layers", size: "md", "aria-label": "Layers icon" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-[var(--space-4)]" style={{ color: "var(--site-fg)" }}>
      <Icon name="Search" size="xs" aria-label="xs icon" />
      <Icon name="Search" size="sm" aria-label="sm icon" />
      <Icon name="Search" size="md" aria-label="md icon" />
      <Icon name="Search" size="lg" aria-label="lg icon" />
      <Icon name="Search" size="xl" aria-label="xl icon" />
    </div>
  ),
};

export const SamplerGrid: Story = {
  render: () => (
    <div
      className="grid gap-[var(--space-4)]"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(3rem, 1fr))",
        color: "var(--site-fg)",
        width: "480px",
      }}
    >
      {(
        [
          "Activity", "AlertCircle", "ArrowRight", "Check", "ChevronDown",
          "ChevronLeft", "ChevronRight", "ChevronUp", "CircleUser", "Clock",
          "Code", "Copy", "Download", "Edit", "Eye",
          "File", "FilePlus", "FileText", "Filter", "Folder",
          "Globe", "Grid", "Heart", "Home", "Info",
          "Layers", "Link", "Loader2", "Lock", "Mail",
          "Menu", "Minus", "Moon", "MoreHorizontal", "Pencil",
          "Plus", "RefreshCw", "Search", "Settings", "Share",
          "Star", "Sun", "Tag", "Trash2", "Upload",
          "User", "Users", "X", "XCircle", "Zap",
        ] as const
      ).map((name) => (
        <span key={name} title={name} className="flex items-center justify-center p-[var(--space-2)]">
          <Icon name={name} size="md" aria-label={name} />
        </span>
      ))}
    </div>
  ),
};

export const Decorative: Story = {
  render: () => (
    <p className="flex items-center gap-[var(--space-2)]" style={{ color: "var(--site-fg)" }}>
      {/* aria-hidden auto-applied — no aria-label provided */}
      <Icon name="Info" size="sm" />
      This icon is decorative and hidden from screen readers.
    </p>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex items-center gap-[var(--space-6)]" style={{ color: "var(--site-fg)" }}>
      <Icon name="Moon" size="sm" aria-label="Moon icon" />
      <Icon name="Star" size="md" aria-label="Star icon" />
      <Icon name="Zap" size="lg" aria-label="Zap icon" />
    </div>
  ),
};
