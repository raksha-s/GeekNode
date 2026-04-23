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

/** Matches the design reference — PDF, completed status, with remove. */
export const Default: Story = {
  render: () => (
    <div style={{ width: 440 }}>
      <FileChip
        filename="designer-cv"
        size={61440}
        type="application/pdf"
        status="completed"
        onRemove={() => {}}
      />
    </div>
  ),
};

/** All four status states. */
export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)]" style={{ width: 440 }}>
      <FileChip filename="brief.pdf" size={84000} type="application/pdf" status="idle" onRemove={() => {}} />
      <FileChip filename="upload-in-progress.png" size={1200000} uploadedSize={614400} type="image/png" status="uploading" onRemove={() => {}} />
      <FileChip filename="design-spec.pdf" size={61440} type="application/pdf" status="completed" onRemove={() => {}} />
      <FileChip filename="corrupt-file.zip" size={9800000} type="application/zip" status="error" onRemove={() => {}} />
    </div>
  ),
};

/** Different MIME types — each gets a tinted icon. */
export const FileTypes: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)]" style={{ width: 440 }}>
      <FileChip filename="hero-banner.png" size={1200000} type="image/png" status="completed" onRemove={() => {}} />
      <FileChip filename="user-flow.mp4" size={47000000} type="video/mp4" onRemove={() => {}} />
      <FileChip filename="voiceover.mp3" size={3100000} type="audio/mpeg" onRemove={() => {}} />
      <FileChip filename="design-brief.pdf" size={84000} type="application/pdf" status="completed" onRemove={() => {}} />
      <FileChip filename="components.tsx" size={24000} type="text/typescript" onRemove={() => {}} />
      <FileChip filename="data-export.csv" size={128000} type="text/csv" status="completed" onRemove={() => {}} />
      <FileChip filename="assets.zip" size={9800000} type="application/zip" onRemove={() => {}} />
    </div>
  ),
};

/** Long filename truncation. */
export const LongFilename: Story = {
  render: () => (
    <div style={{ width: 440 }}>
      <FileChip
        filename="very-long-filename-that-gets-truncated-gracefully-with-ellipsis.figma"
        size={4200000}
        type="application/figma"
        status="completed"
        onRemove={() => {}}
      />
    </div>
  ),
};

/** Read-only — no delete button. */
export const ReadOnly: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-3)]" style={{ width: 440 }}>
      <FileChip filename="brief.pdf" size={84000} type="application/pdf" status="completed" />
      <FileChip filename="assets.zip" size={9800000} type="application/zip" />
    </div>
  ),
};

/** Interactive list with removable chips. */
export const RemovableList: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [files, setFiles] = useState([
      { id: 1, filename: "user-research.pdf",  size: 540000,  type: "application/pdf",  status: "completed" as const },
      { id: 2, filename: "wireframes-v2.png",  size: 1800000, type: "image/png",         status: "uploading" as const, uploadedSize: 900000 },
      { id: 3, filename: "component-map.tsx",  size: 8200,    type: "text/typescript",   status: "idle"      as const },
    ]);

    return (
      <div className="flex flex-col gap-[var(--space-3)]" style={{ width: 440 }}>
        {files.length === 0 && (
          <p style={{ color: "var(--site-fg-muted)", fontSize: "var(--text-sm)" }}>All files removed.</p>
        )}
        {files.map((f) => (
          <FileChip
            key={f.id}
            filename={f.filename}
            size={f.size}
            uploadedSize={"uploadedSize" in f ? f.uploadedSize : undefined}
            type={f.type}
            status={f.status}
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
    <div className="flex flex-col gap-[var(--space-3)]" style={{ width: 440 }}>
      <FileChip filename="design-brief.pdf" size={84000} type="application/pdf" status="completed" onRemove={() => {}} />
      <FileChip filename="hero-banner.png" size={1200000} type="image/png" status="uploading" uploadedSize={600000} onRemove={() => {}} />
      <FileChip filename="assets.zip" size={9800000} type="application/zip" status="error" onRemove={() => {}} />
    </div>
  ),
};
