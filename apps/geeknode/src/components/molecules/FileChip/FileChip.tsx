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
  CheckCircle,
  AlertCircle,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FileChipProps, FileChipStatus } from "./FileChip.types";

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function getFileIcon(mimeType?: string): LucideIcon {
  if (!mimeType) return File;
  const prefix = mimeType.split("/")[0];
  const sub = mimeType.split("/")[1] ?? "";

  if (prefix === "image") return FileImage;
  if (prefix === "video") return FileVideo;
  if (prefix === "audio") return FileAudio;
  if (prefix === "text") return FileText;
  if (sub === "pdf") return FileText;
  if (["zip", "x-zip-compressed", "x-tar", "x-gzip"].includes(sub)) return FileArchive;
  if (["json", "javascript", "typescript"].includes(sub) || sub.includes("xml") || sub.includes("html"))
    return FileCode;
  if (["vnd.ms-excel", "vnd.openxmlformats-officedocument.spreadsheetml.sheet", "csv"].includes(sub))
    return FileSpreadsheet;
  return File;
}

/** Maps MIME type to a tinted icon color that pairs with the white badge bg. */
function getIconColor(mimeType?: string): string {
  if (!mimeType) return "var(--site-fg-muted)";
  const prefix = mimeType.split("/")[0];
  const sub = mimeType.split("/")[1] ?? "";
  if (sub === "pdf") return "#e04a2f";          // PDF red
  if (prefix === "image") return "#8b5cf6";     // violet
  if (prefix === "video") return "#0ea5e9";     // blue
  if (prefix === "audio") return "#f59e0b";     // amber
  if (["json", "javascript", "typescript"].includes(sub) || sub.includes("xml")) return "#06b6d4"; // cyan
  if (sub === "csv" || sub.includes("excel") || sub.includes("spreadsheet")) return "#16a34a"; // green
  if (["zip", "x-zip-compressed", "x-tar"].includes(sub)) return "#d97706"; // amber
  return "var(--gn-chip-icon-color)";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ─── Status badge (completed / error only — uploading handled inline) ─────── */
function StatusBadge({ status }: { status: "completed" | "error" }) {
  if (status === "completed") {
    return (
      <span
        aria-label="Upload completed"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          fontSize: "var(--text-xs)",
          fontWeight: 600,
          color: "var(--color-status-success)",
        }}
      >
        <CheckCircle aria-hidden="true" style={{ width: 13, height: 13 }} />
        Completed
      </span>
    );
  }
  return (
    <span
      aria-label="Upload failed"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: "var(--text-xs)",
        fontWeight: 600,
        color: "var(--node-dropoff)",
      }}
    >
      <AlertCircle aria-hidden="true" style={{ width: 13, height: 13 }} />
      Failed
    </span>
  );
}

/* ─── Component ───────────────────────────────────────────────────────────── */

/**
 * FileChip — card-style file display with type-aware icon, filename, size, and
 * optional upload status.
 *
 * Visual language (matches the design reference):
 *   • White surface background with a subtle border and rounded corners.
 *   • File icon in a raised light-gray square badge (left column).
 *   • Filename (bold) + sub-line with size and optional status.
 *   • Trash delete button on the far right (when onRemove is provided).
 *
 * Usage:
 *   <FileChip filename="designer-cv.pdf" size={61440} type="application/pdf" status="completed" onRemove={fn} />
 */
export const FileChip = memo(
  forwardRef<HTMLDivElement, FileChipProps>(function FileChip(
    { filename, size, uploadedSize, type, status = "idle", onRemove, removeLabel, className },
    ref
  ) {
    const FileIcon = getFileIcon(type);
    const iconColor = getIconColor(type);
    const defaultRemoveLabel = removeLabel ?? `Remove ${filename}`;
    const sizeText = size !== undefined ? formatBytes(size) : undefined;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={filename}
        className={className}
        style={{
          display: "flex",
          alignItems: "center",
          /* Raksha spec: 12px gap between icon badge and text content so the
           * filename doesn't crowd the MIME glyph when sizes are long. */
          gap: "var(--space-3)",
          /* Raksha spec: 12px min edge padding on the entire chip. Uses
           * --space-3 (12px) rather than --space-4 (16px) to keep the chip
           * compact when stacked vertically in lists. */
          padding: "var(--space-3)",
          background: "var(--site-surface)",
          border: "1px solid var(--site-border)",
          borderRadius: "var(--radius-lg, 16px)",
          minWidth: 0,
          width: "100%",
          boxSizing: "border-box",
          boxShadow: "0 1px 4px color-mix(in srgb, var(--color-tetsu-kon-blue) 5%, transparent)",
        }}
      >
        {/* ── Icon badge ── */}
        <div
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            minWidth: 44,
            borderRadius: "var(--radius-md, 8px)",
            background: "var(--site-bg)",
            border: "1px solid var(--site-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <FileIcon
            style={{
              width: 22,
              height: 22,
              color: iconColor,
            }}
          />
        </div>

        {/* ── Text content ── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            title={filename}
            style={{
              margin: 0,
              fontSize: "var(--text-sm)",
              fontWeight: 700,
              color: "var(--site-fg)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              lineHeight: 1.4,
            }}
          >
            {filename}
          </p>

          {/* Sub-line — layout varies per status to avoid duplication */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 4,
              marginTop: 2,
              fontSize: "var(--text-xs)",
              color: "var(--site-fg-muted)",
              lineHeight: 1.4,
            }}
          >
            {/* idle: plain size only */}
            {status === "idle" && sizeText && (
              <span aria-label={`File size: ${sizeText}`}>{sizeText}</span>
            )}

            {/* uploading: "X of Y" progress — no separate sizeText */}
            {status === "uploading" && (
              <span
                aria-label={
                  uploadedSize !== undefined && size !== undefined
                    ? `Uploading: ${formatBytes(uploadedSize)} of ${sizeText}`
                    : "Uploading"
                }
              >
                {uploadedSize !== undefined && size !== undefined
                  ? `${formatBytes(uploadedSize)} of ${sizeText}`
                  : "Uploading…"}
              </span>
            )}

            {/* completed / error: size · badge */}
            {(status === "completed" || status === "error") && (
              <>
                {sizeText && (
                  <span aria-label={`File size: ${sizeText}`}>{sizeText}</span>
                )}
                {sizeText && <span aria-hidden="true">·</span>}
                <StatusBadge status={status} />
              </>
            )}
          </div>
        </div>

        {/* ── Delete button ── */}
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
              marginInlineStart: "var(--space-2)",
              color: "var(--site-fg-muted)",
              background: "none",
              border: "none",
              borderRadius: "var(--radius-sm, 4px)",
              cursor: "pointer",
              flexShrink: 0,
              lineHeight: 0,
              outline: "none",
              opacity: 0.6,
            }}
            className="hover:opacity-100 hover:text-[var(--node-dropoff)] focus-visible:ring-2 focus-visible:ring-[var(--site-brand)] focus-visible:ring-offset-1 transition-opacity"
          >
            <Trash2
              aria-hidden="true"
              style={{ width: 16, height: 16 }}
            />
          </button>
        )}
      </div>
    );
  })
);
FileChip.displayName = "FileChip";
