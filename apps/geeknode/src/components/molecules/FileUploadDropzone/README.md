# FileUploadDropzone

Drop zone for uploading screen references. Accepts images (PNG/JPG/WEBP) and PDFs. PDFs are page-extracted to JPEG thumbnails via `pdfjs-dist`; each page becomes an independently reorderable / removable screen.

## Props

| Name | Type | Notes |
|---|---|---|
| `files` | `readonly UploadedFile[]` | Current uploaded files (from `useWizardStore`) |
| `onFilesAdded` | `(files: UploadedFile[]) => void` | Called after parsing a drop |
| `onRemoveFile` | `(id: string) => void` | Remove file + all extracted pages |
| `onRemoveScreen?` | `(fileId, pageId) => void` | Remove a single PDF page |
| `onReorderScreens?` | `(fileId, pageIds) => void` | New page order |
| `maxFiles?` | `number` | Default 10 |
| `maxSize?` | `number` | Bytes per file. Default 15 MB |
| `helperText?` | `string` | Shown under the zone |
| `error?` | `boolean` | Error tone |

## Accessibility

- Drop zone is `role="button"` with `aria-label`
- Focus-visible ring on the zone and every screen thumbnail
- PDF pages are reorderable via **Alt+Arrow** keys (left/up = earlier, right/down = later)
- Each thumbnail has an `aria-label` describing the reorder shortcut

## Tokens used

`--radius-lg`, `--radius-md`, `--radius-sm`, `--radius-full`, `--space-*`, `--site-surface`, `--site-border`, `--site-bg-muted`, `--site-fg`, `--site-fg-muted`, `--color-action-primary`, `--color-status-error`, `--shadow-sm`, `--text-base`, `--text-xs`.
