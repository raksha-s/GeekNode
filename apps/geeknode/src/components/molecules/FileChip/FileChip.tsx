import { forwardRef, memo } from "react";
import {
  File,
  FileImage,
  FileText,
  FileCode,
  FileVideo,
  FileAudio,
  FileArchive,
  FileSpreadsheet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FileChipProps } from "./FileChip.types";

/** Map MIME type prefix → Lucide icon component. */
function getFileIcon(mimeType?: string): LucideIcon {
  if (!mimeType) return File;
  const prefix = mimeType.split("/")[0];
  const sub = mimeType.split("/")[1] ?? "";

  if (prefix === "image") return FileImage;
  if (prefix === "video") return FileVideo;
  if (prefix === "audio") return FileAudio;
  if (prefix === "text") return FileText;

  if (sub === "pdf") return FileText;
  if (sub === "zip" || sub === "x-zip-compressed" || sub === "x-tar" || sub === "x-gzip") return FileArchive;
  if (
    sub === "json" ||
    sub === "javascript" ||
    sub === "typescript" ||
    sub.includes("xml") ||
    sub.includes("html")
  )
    return FileCode;
  if (
    sub === "vnd.ms-excel" ||
    sub === "vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    sub === "csv"
  )
    return FileSpreadsheet;

  return File;
}

/** Formats bytes to a human-readable string (e.g. "1.4 MB", "320 KB"). */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * FileChip — compact file display chip.
 *
 * Shows a type-aware file icon, truncated filename, formatted size, and an
 * optional remove button. All visual tokens flow through --gn-chip-* variables.
 *
 * Usage:
 *   <FileChip filename="design-v2.fig" size={2400000} type="application/figma" onRemove={handleRemove} />
 *   <FileChip filename="brief.pdf" size={84000} type="application/pdf" />
 */
export const FileChip = memo(
  forwardRef<HTMLDivElement, FileChipProps>(function FileChip(
    { filename, size, type, onRemove, removeLabel, className },
    ref
  ) {
    const FileIcon = getFileIcon(type);
    const formattedSize = size !== undefined ? formatBytes(size) : undefined;
    const defaultRemoveLabel = removeLabel ?? `Remove ${filename}`;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={filename}
        className={className}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--space-2)",
          paddingInline: "var(--space-3)",
          paddingBlock: "var(--space-2)",
          backgroundColor: "var(--gn-chip-bg)",
          border: "1px solid var(--gn-chip-border)",
          borderRadius: "var(--gn-chip-radius)",
          maxWidth: "18rem",
          boxSizing: "border-box",
        }}
      >
        {/* File type icon */}
        <FileIcon
          aria-hidden="true"
          style={{
            width: "var(--size-icon-sm)",
            height: "var(--size-icon-sm)",
            minWidth: "var(--size-icon-sm)",
            color: "var(--gn-chip-icon-color)",
            flexShrink: 0,
          }}
        />

        {/* Name + size */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            flex: 1,
          }}
        >
          <span
            title={filename}
            style={{
              fontSize: "var(--text-sm)",
              color: "var(--gn-chip-fg)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              lineHeight: 1.3,
            }}
          >
            {filename}
          </span>

          {formattedSize && (
            <span
              aria-label={`File size: ${formattedSize}`}
              style={{
                fontSize: "var(--text-xs)",
                color: "var(--gn-chip-fg-muted)",
                lineHeight: 1.3,
              }}
            >
              {formattedSize}
            </span>
          )}
        </div>

        {/* Remove button */}
        {onRemove && (
          <button
            type="button"
            aria-label={defaultRemoveLabel}
            onClick={onRemove}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "var(--space-1)",
              marginInlineStart: "var(--space-1)",
              color: "var(--gn-chip-remove-color)",
              background: "none",
              border: "none",
              borderRadius: "var(--radius-sm, 4px)",
              cursor: "pointer",
              flexShrink: 0,
              lineHeight: 0,
              /* a11y: focus visible ring */
              outline: "none",
            }}
            className="focus-visible:ring-2 focus-visible:ring-[var(--site-brand)] focus-visible:ring-offset-1 hover:text-[var(--gn-chip-remove-hover-color)] transition-colors"
          >
            <X
              aria-hidden="true"
              style={{ width: "var(--size-icon-xs)", height: "var(--size-icon-xs)" }}
            />
          </button>
        )}
      </div>
    );
  })
);
FileChip.displayName = "FileChip";
