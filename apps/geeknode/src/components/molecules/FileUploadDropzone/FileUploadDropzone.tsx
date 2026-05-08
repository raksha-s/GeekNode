import { memo, forwardRef, useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, GripVertical, X } from "lucide-react";
import { FileChip } from "@/components/molecules/FileChip/FileChip";
import type { UploadedFile, ExtractedScreen } from "@/stores/wizard";
import { extractPdfPages, readImageAsDataUrl } from "@/lib/pdf";
import type { FileUploadDropzoneProps } from "./FileUploadDropzone.types";

const ACCEPT = {
  "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif"],
  "application/pdf": [".pdf"],
};

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `f_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const BASE_ZONE = [
  "relative flex flex-col items-center justify-center gap-[var(--space-2)]",
  "rounded-[var(--radius-lg)] border-2 border-dashed",
  "px-[var(--space-6)] py-[var(--space-8)]",
  "text-center transition-colors outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
].join(" ");

export const FileUploadDropzone = memo(
  forwardRef<HTMLDivElement, FileUploadDropzoneProps>(function FileUploadDropzone(
    {
      files,
      onFilesAdded,
      onRemoveFile,
      onRemoveScreen,
      onReorderScreens,
      maxFiles = 10,
      maxSize = 15 * 1024 * 1024,
      className,
      helperText,
      error = false,
    },
    ref
  ) {
    const [processing, setProcessing] = useState(false);
    const [dropError, setDropError] = useState<string | null>(null);

    const remainingSlots = Math.max(0, maxFiles - files.length);

    const onDrop = useCallback(
      async (accepted: File[]) => {
        if (!accepted.length) return;
        setProcessing(true);
        setDropError(null);
        try {
          const parsed: UploadedFile[] = [];
          for (const f of accepted.slice(0, remainingSlots)) {
            if (f.type === "application/pdf") {
              const pages = await extractPdfPages(f);
              parsed.push({
                id: newId(),
                name: f.name,
                size: f.size,
                mimeType: f.type,
                dataUrl: pages[0]?.dataUrl,
                pdfPages: pages,
              });
            } else if (f.type.startsWith("image/")) {
              const dataUrl = await readImageAsDataUrl(f);
              parsed.push({
                id: newId(),
                name: f.name,
                size: f.size,
                mimeType: f.type,
                dataUrl,
              });
            }
          }
          if (parsed.length) onFilesAdded(parsed);
        } catch (err) {
          setDropError(err instanceof Error ? err.message : "Couldn't process one of the files.");
        } finally {
          setProcessing(false);
        }
      },
      [remainingSlots, onFilesAdded]
    );

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
      onDrop,
      accept: ACCEPT,
      maxSize,
      disabled: processing || remainingSlots === 0,
      multiple: true,
      noKeyboard: true,
    });

    const zoneClass = useMemo(() => {
      const tone = error
        ? "border-[var(--color-status-error)] bg-[color-mix(in_oklab,_var(--color-status-error)_6%,_transparent)]"
        : isDragActive
          ? "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)]"
          : "border-[color-mix(in_oklab,_var(--color-action-primary)_55%,_transparent)] bg-[color-mix(in_oklab,_var(--color-action-primary)_5%,_transparent)] hover:border-[var(--color-action-primary)] hover:bg-[color-mix(in_oklab,_var(--color-action-primary)_8%,_transparent)]";
      return `${BASE_ZONE} ${tone}`;
    }, [error, isDragActive]);

    return (
      <div ref={ref} className={className}>
        <div {...getRootProps({ className: zoneClass })}>
          <input {...getInputProps({ "aria-label": "Upload context files" })} />
          <span
            aria-hidden="true"
            className="grid h-14 w-14 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-action-primary)_12%,_transparent)] text-[var(--color-action-primary)]"
          >
            <UploadCloud size={24} strokeWidth={1.75} />
          </span>
          <p className="text-[var(--text-base)] font-medium text-[var(--site-fg)]">
            {isDragActive ? (
              "Drop to upload"
            ) : (
              <>
                Drag &amp; drop files or{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    open();
                  }}
                  className="text-[var(--color-action-primary)] underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] rounded-[var(--radius-sm)]"
                >
                  Browse
                </button>
              </>
            )}
          </p>
          <p className="text-[var(--text-xs)] text-[var(--site-fg-muted)]">
            PNG, JPG, WEBP, or PDF · up to {Math.round(maxSize / (1024 * 1024))} MB each
          </p>
          {processing ? (
            <p className="text-[var(--text-xs)] text-[var(--color-action-primary)]">
              Processing…
            </p>
          ) : null}
        </div>

        {helperText ? (
          <p
            className={[
              "mt-[var(--space-2)] text-[13px]",
              error
                ? "text-[var(--color-status-error)]"
                : "text-[var(--site-fg-muted)]",
            ].join(" ")}
          >
            {helperText}
          </p>
        ) : null}

        {dropError ? (
          <p className="mt-[var(--space-2)] text-[var(--text-xs)] text-[var(--color-status-error)]">
            {dropError}
          </p>
        ) : null}

        {files.length > 0 ? (
          <ul className="mt-[var(--space-4)] flex flex-col gap-[var(--space-3)]">
            {files.map((file) => (
              <li key={file.id} className="flex flex-col gap-[var(--space-3)]">
                <FileChip
                  filename={file.name}
                  size={file.size}
                  type={file.mimeType}
                  status="completed"
                  onRemove={() => onRemoveFile(file.id)}
                />
                {file.pdfPages && file.pdfPages.length > 0 ? (
                  <ScreenGrid
                    fileId={file.id}
                    pages={file.pdfPages}
                    onRemoveScreen={onRemoveScreen}
                    onReorderScreens={onReorderScreens}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  })
);
FileUploadDropzone.displayName = "FileUploadDropzone";

/* ── Extracted-screen grid with HTML5 DnD + keyboard reorder ─────────────── */

interface ScreenGridProps {
  fileId: string;
  pages: readonly ExtractedScreen[];
  onRemoveScreen?: (fileId: string, pageId: string) => void;
  onReorderScreens?: (fileId: string, pageIds: string[]) => void;
}

function ScreenGrid({ fileId, pages, onRemoveScreen, onReorderScreens }: ScreenGridProps) {
  const [dragId, setDragId] = useState<string | null>(null);

  const reorder = useCallback(
    (fromId: string, toId: string) => {
      if (!onReorderScreens || fromId === toId) return;
      const ids = pages.map((p) => p.id);
      const from = ids.indexOf(fromId);
      const to = ids.indexOf(toId);
      if (from === -1 || to === -1) return;
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      onReorderScreens(fileId, ids);
    },
    [fileId, pages, onReorderScreens]
  );

  const moveBy = useCallback(
    (id: string, delta: number) => {
      if (!onReorderScreens) return;
      const ids = pages.map((p) => p.id);
      const from = ids.indexOf(id);
      const to = from + delta;
      if (from === -1 || to < 0 || to >= ids.length) return;
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      onReorderScreens(fileId, ids);
    },
    [fileId, pages, onReorderScreens]
  );

  return (
    <ul
      role="list"
      aria-label="Extracted screens — use Alt+Arrow keys to reorder"
      className="grid grid-cols-2 gap-[var(--space-3)] md:grid-cols-3 lg:grid-cols-4"
    >
      {pages.map((page, idx) => (
        <li
          key={page.id}
          draggable={Boolean(onReorderScreens)}
          onDragStart={() => setDragId(page.id)}
          onDragEnd={() => setDragId(null)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragId) reorder(dragId, page.id);
          }}
          className={[
            "group relative overflow-hidden rounded-[var(--radius-md)]",
            "border border-[var(--site-border)] bg-[var(--site-surface)]",
            "shadow-[var(--shadow-sm)]",
            dragId === page.id ? "opacity-50" : "",
          ].join(" ")}
        >
          <button
            type="button"
            aria-label={`Screen ${idx + 1}. Use Alt+Left or Alt+Right to reorder.`}
            onKeyDown={(e) => {
              if (!e.altKey) return;
              if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                moveBy(page.id, -1);
              } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                moveBy(page.id, 1);
              }
            }}
            className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <img
              src={page.dataUrl}
              alt={`Extracted page ${page.pageNumber}`}
              className="block aspect-[3/4] w-full object-cover"
            />
          </button>

          <div
            aria-hidden="true"
            className="absolute start-[var(--space-2)] top-[var(--space-2)] grid h-6 w-6 place-items-center rounded-[var(--radius-sm)] bg-[var(--site-surface)] text-[var(--text-xs)] font-medium text-[var(--site-fg-muted)] shadow-[var(--shadow-sm)]"
          >
            {idx + 1}
          </div>

          {onReorderScreens ? (
            <span
              aria-hidden="true"
              className="absolute end-[var(--space-2)] bottom-[var(--space-2)] grid h-6 w-6 cursor-grab place-items-center rounded-[var(--radius-sm)] bg-[var(--site-surface)] text-[var(--site-fg-muted)] shadow-[var(--shadow-sm)]"
            >
              <GripVertical size={14} strokeWidth={1.75} />
            </span>
          ) : null}

          {onRemoveScreen ? (
            <button
              type="button"
              aria-label={`Remove page ${page.pageNumber}`}
              onClick={() => onRemoveScreen(fileId, page.id)}
              className="absolute end-[var(--space-2)] top-[var(--space-2)] grid h-6 w-6 place-items-center rounded-[var(--radius-full)] bg-[var(--site-surface)] text-[var(--site-fg-muted)] opacity-0 shadow-[var(--shadow-sm)] transition-opacity hover:text-[var(--color-status-error)] focus:opacity-100 group-hover:opacity-100"
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
