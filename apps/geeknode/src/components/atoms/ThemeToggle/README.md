# ThemeToggle

**Level:** Atom (L1)
**Dependencies:** `@geeklego/ui` Button, `lucide-react`, `@/lib/theme`

## Description

Icon-only button that flips the app between light and dark themes. Reads and writes theme state via the `useTheme` hook (subscribes to `data-theme` on `<html>`, persists to `localStorage` under key `geeknode:theme`). The icon and accessible label always describe the *next* action — e.g. when the app is light, the control shows a moon and says "Switch to dark theme".

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link'` | `'ghost'` | Visual variant forwarded to the underlying `@geeklego/ui` Button |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Button size |
| `labelToLight` | `string` | `'Switch to light theme'` | Label shown when the app is currently dark |
| `labelToDark` | `string` | `'Switch to dark theme'` | Label shown when the app is currently light |
| `disabled` | `boolean` | `false` | Disables the toggle |

## Accessibility

- Renders a `<button>` with `aria-pressed` bound to the dark state — assistive tech announces toggle state.
- The visible label (hidden via `iconOnly`) is used as the `aria-label`.
- `title` mirrors the same label as a hover tooltip.
- Keyboard: focusable, activates on Enter/Space (inherits from Button).

## Usage

```tsx
import { ThemeToggle } from "@/components/atoms/ThemeToggle/ThemeToggle";

<ThemeToggle />
<ThemeToggle variant="outline" size="sm" />
```

## Notes

Two-state only (light / dark). A three-state variant with a "system" option is a follow-up if Raksha asks for it later.
