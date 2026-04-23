export interface FileChipProps {
  /** File name including extension. Truncated with ellipsis when too long. */
  filename: string;
  /** File size in bytes. Formatted to KB/MB automatically. Omit to hide. */
  size?: number;
  /** MIME type string (e.g. "image/png", "application/pdf"). Drives the icon. */
  type?: string;
  /** Called when the remove (×) button is clicked. Omit to hide the remove button. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Defaults to "Remove {filename}". */
  removeLabel?: string;
  /** Additional class names on the root element. */
  className?: string;
}
