# Icon

Typed wrapper around [lucide-react](https://lucide.dev) for GeekNode.

## Usage

```tsx
import { Icon } from "@/components/atoms/Icon/Icon";

// Decorative (aria-hidden applied automatically)
<Icon name="Search" size="md" />

// Meaningful (screen-reader label required)
<Icon name="AlertCircle" size="lg" aria-label="Warning: upload failed" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `IconName` | — | Lucide icon name. Type-safe — only valid icon keys compile. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | Maps to `--size-icon-*` tokens. |
| `aria-label` | `string` | — | When provided: `role="img"` + label applied. When absent: `aria-hidden="true"`. |
| `aria-hidden` | `boolean \| "true" \| "false"` | auto | Override the automatic decorative/meaningful detection. |
| `className` | `string` | — | Merged onto the SVG element. |

## Size tokens

| Size | Token | Value |
|------|-------|-------|
| `xs` | `--size-icon-xs` | 0.75rem |
| `sm` | `--size-icon-sm` | 1rem |
| `md` | `--size-icon-md` | 1.25rem |
| `lg` | `--size-icon-lg` | 1.5rem |
| `xl` | `--size-icon-xl` | 2rem |

## Accessibility

- **Decorative icons** (no `aria-label`): automatically get `aria-hidden="true"`. No semantic information is conveyed.
- **Meaningful icons** (with `aria-label`): `role="img"` and the label are applied, announcing to screen readers.
- Never use an Icon alone as a button — use `IconButton` instead.
