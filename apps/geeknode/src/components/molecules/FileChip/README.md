# FileChip

Compact chip for displaying an attached or uploaded file. Shows a MIME-aware icon, truncated filename, formatted file size, and an optional remove button.

## Usage

```tsx
import { FileChip } from "@/components/molecules/FileChip/FileChip";

// Read-only
<FileChip filename="brief.pdf" size={84000} type="application/pdf" />

// With remove button
<FileChip
  filename="design-v3.fig"
  size={2400000}
  type="application/figma"
  onRemove={() => removeFile(id)}
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `filename` | `string` | — | **Required.** File name with extension. Truncated with ellipsis. |
| `size` | `number` | — | File size in bytes. Auto-formatted to B / KB / MB. Omit to hide. |
| `type` | `string` | — | MIME type (e.g. `"image/png"`, `"application/pdf"`). Drives the icon. |
| `onRemove` | `() => void` | — | If provided, a remove (×) button is rendered. |
| `removeLabel` | `string` | `"Remove {filename}"` | Custom accessible label for the remove button. |
| `className` | `string` | — | Applied to the root element. |

## Icon mapping

| MIME prefix / subtype | Icon |
|-----------------------|------|
| `image/*` | FileImage |
| `video/*` | FileVideo |
| `audio/*` | FileAudio |
| `text/*`, `application/pdf` | FileText |
| `application/zip`, archives | FileArchive |
| JSON, JS, TS, XML, HTML | FileCode |
| Excel, CSV | FileSpreadsheet |
| Everything else | File |

## Token reference

| Token | Purpose |
|-------|---------|
| `--gn-chip-bg` | Chip background |
| `--gn-chip-border` | Chip border color |
| `--gn-chip-fg` | Filename text color |
| `--gn-chip-fg-muted` | File size text color |
| `--gn-chip-icon-color` | File type icon color |
| `--gn-chip-remove-color` | Remove button default color |
| `--gn-chip-remove-hover-color` | Remove button hover color |
| `--gn-chip-radius` | Border radius |

## Accessibility

- Root has `role="group"` + `aria-label={filename}`.
- File icon is `aria-hidden`.
- File size has `aria-label="File size: X KB"`.
- Remove button has a descriptive `aria-label` (defaults to `"Remove {filename}"`).
- Focus ring on the remove button matches site brand color.
