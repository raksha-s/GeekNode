export type FileChipStatus = "idle" | "uploading" | "completed" | "error";

export interface FileChipProps {
  /** File name including extension. Truncated with ellipsis when too long. */
  filename: string;
  /** Total file size in bytes. Formatted to KB / MB automatically. */
  size?: number;
  /** Bytes already uploaded — shown as progress when status="uploading". */
  uploadedSize?: number;
  /** MIME type string (e.g. "image/png", "application/pdf"). Drives the icon. */
  type?: string;
  /**
   * Upload / processing status.
   * - idle      — no status indicator shown (default)
   * - uploading — shows "X of Y" byte progress
   * - completed — shows green checkmark + "Completed"
   * - error     — shows red indicator + "Failed"
   */
  status?: FileChipStatus;
  /** Called when the delete button is clicked. Omit to hide the button. */
  onRemove?: () => void;
  /** Accessible label for the delete button. Defaults to "Remove {filename}". */
  removeLabel?: string;
  /** Additional class names on the root element. */
  className?: string;
}
