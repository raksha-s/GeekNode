# RegionMultiSelect

A Global switch paired with a chip-style multi-select. While Global is on the individual chips are visibly disabled and `aria-disabled` — flipping it off re-enables selection and returns the stored region list.

## Props

| Name | Type | Notes |
|---|---|---|
| `options` | `readonly string[]` | Region catalog |
| `value` | `readonly string[]` | Selected regions (ignored while `global` is true) |
| `onChange` | `(next: string[]) => void` | |
| `global` | `boolean` | |
| `onGlobalChange` | `(global: boolean) => void` | |
| `legend?` | `string` | Rendered as a `<legend>` |
| `hint?` | `string` | |

## Accessibility

- Uses a `<fieldset>` + `<legend>` so the group has a programmatic name
- Each chip is `role="checkbox"` with `aria-checked`
- While Global is on every chip reports `aria-disabled` and is non-interactive
- Visible focus ring on every chip and on the Switch
