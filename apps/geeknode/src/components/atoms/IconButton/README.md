# IconButton

Square icon-only button with a visually-hidden accessible label. Wraps the GeekNode `Button` atom — inherits the primary gradient on `variant="primary"`.

## Usage

```tsx
import { IconButton } from "@/components/atoms/IconButton/IconButton";
import { Icon } from "@/components/atoms/Icon/Icon";

<IconButton
  icon={<Icon name="Search" size="sm" aria-hidden />}
  label="Search"
/>

<IconButton
  icon={<Icon name="Trash2" size="sm" aria-hidden />}
  label="Delete file"
  variant="destructive"
  size="sm"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `ReactNode` | — | The icon to render. Use `<Icon>` atom. |
| `label` | `string` | — | **Required.** Visually hidden accessible name for the button. |
| `variant` | `ButtonVariant` | `"primary"` | Visual style. Matches `Button` variants. |
| `size` | `ButtonSize` | `"md"` | Touch-target size. Matches `Button` sizes. |
| `disabled` | `boolean` | `false` | Disables interaction. |
| `isLoading` | `boolean` | `false` | Shows a spinner, disables interaction. |
| `className` | `string` | — | Appended to the button element. |
| `onClick` | `MouseEventHandler` | — | Click handler. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | HTML button type. |

## Accessibility

- The `label` prop is the accessible name — always required.
- The icon itself should use `aria-hidden` since the button's label conveys the action.
- Keyboard: Enter / Space activate. Focus ring visible (handled by Button).
