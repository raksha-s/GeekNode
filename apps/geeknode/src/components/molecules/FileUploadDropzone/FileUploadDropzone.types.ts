import type { UploadedFile } from "@/stores/wizard";

export interface FileUploadDropzoneProps {
  /** Current files — rendered as chips / thumbnails below the drop target. */
  files: readonly UploadedFile[];
  /** Fires with a batch of newly-uploaded files (already parsed for images + PDFs). */
  onFilesAdded: (files: UploadedFile[]) => void;
  /** Remove a file (all of its pages, if PDF). */
  onRemoveFile: (id: string) => void;
  /** Remove a single extracted PDF page. */
  onRemoveScreen?: (fileId: string, pageId: string) => void;
  /** Reorder extracted PDF pages for a file. */
  onReorderScreens?: (fileId: string, pageIds: string[]) => void;
  /** Soft cap. Defaults to 10. */
  maxFiles?: number;
  /** Hard cap per file in bytes. Defaults to 15 MB. */
  maxSize?: number;
  /** Additional class on the outer wrapper. */
  className?: string;
  /** Show a minimum-files hint below the zone. */
  helperText?: string;
  /** Flag the zone as invalid (shifts border + helper text to error tone). */
  error?: boolean;
}
