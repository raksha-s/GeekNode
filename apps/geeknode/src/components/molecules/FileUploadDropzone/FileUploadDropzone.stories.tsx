import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileUploadDropzone } from "./FileUploadDropzone";
import type { UploadedFile } from "@/stores/wizard";

const meta: Meta<typeof FileUploadDropzone> = {
  title: "Molecules/FileUploadDropzone",
  component: FileUploadDropzone,
};
export default meta;

type Story = StoryObj<typeof FileUploadDropzone>;

export const Empty: Story = {
  render: function Render() {
    const [files, setFiles] = useState<UploadedFile[]>([]);
    return (
      <div className="max-w-[640px]">
        <FileUploadDropzone
          files={files}
          onFilesAdded={(f) => setFiles((prev) => [...prev, ...f])}
          onRemoveFile={(id) => setFiles((prev) => prev.filter((x) => x.id !== id))}
          helperText="Adding a design reference file is required."
        />
      </div>
    );
  },
};

export const WithError: Story = {
  render: () => (
    <div className="max-w-[640px]">
      <FileUploadDropzone
        files={[]}
        onFilesAdded={() => {}}
        onRemoveFile={() => {}}
        error
        helperText="At least one reference file is required to continue."
      />
    </div>
  ),
};
