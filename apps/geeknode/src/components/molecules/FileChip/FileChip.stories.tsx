import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileChip } from "./FileChip";

const meta: Meta<typeof FileChip> = {
  title: "Molecules/FileChip",
  component: FileChip,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof FileChip>;

export const Default: Story = {
  args: {
    filename: "design-brief.pdf",
    size: 84000,
    type: "application/pdf",
  },
};

export const WithRemove: Story = {
  args: {
    filename: "wireframes-v3.fig",
    size: 2400000,
    type: "application/figma",
    onRemove: () => alert("Removed!"),
  },
};

export const FileTypes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)]">
      <FileChip filename="hero-banner.png" size={1200000} type="image/png" />
      <FileChip filename="user-flow-recording.mp4" size={47000000} type="video/mp4" />
      <FileChip filename="voiceover-notes.mp3" size={3100000} type="audio/mpeg" />
      <FileChip filename="design-brief.pdf" size={84000} type="application/pdf" />
      <FileChip filename="components-spec.tsx" size={24000} type="text/typescript" />
      <FileChip filename="data-export.csv" size={128000} type="text/csv" />
      <FileChip filename="assets.zip" size={9800000} type="application/zip" />
      <FileChip filename="unknown-format.xyz" size={1500} />
    </div>
  ),
};

export const LongFilename: Story = {
  args: {
    filename: "very-long-filename-that-gets-truncated-with-ellipsis-on-overflow.figma",
    size: 4200000,
    type: "application/figma",
    onRemove: () => {},
  },
};

export const WithoutSize: Story = {
  args: {
    filename: "untitled.fig",
    type: "application/figma",
    onRemove: () => {},
  },
};

export const RemovableList: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [files, setFiles] = useState([
      { id: 1, filename: "user-research.pdf", size: 540000, type: "application/pdf" },
      { id: 2, filename: "wireframes-v2.png", size: 1800000, type: "image/png" },
      { id: 3, filename: "component-map.tsx", size: 8200, type: "text/typescript" },
    ]);

    return (
      <div className="flex flex-col gap-[var(--space-2)]">
        {files.length === 0 && (
          <p style={{ color: "var(--site-fg-muted)", fontSize: "var(--text-sm)" }}>
            All files removed.
          </p>
        )}
        {files.map((f) => (
          <FileChip
            key={f.id}
            filename={f.filename}
            size={f.size}
            type={f.type}
            onRemove={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))}
          />
        ))}
      </div>
    );
  },
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)]">
      <FileChip filename="design-brief.pdf" size={84000} type="application/pdf" onRemove={() => {}} />
      <FileChip filename="hero-banner.png" size={1200000} type="image/png" onRemove={() => {}} />
      <FileChip filename="prototype.mp4" size={47000000} type="video/mp4" />
    </div>
  ),
};
