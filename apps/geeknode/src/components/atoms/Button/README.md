# Button

Wrapper around `@geeklego/ui` `Button` that applies GeekNode's Framer-style
gradient + soft brand glow on the **primary** variant. All other variants
(`secondary`, `outline`, `ghost`, `destructive`, `link`) pass through unchanged.

## Usage

```tsx
import { Button } from "@/components/atoms/Button/Button";

<Button variant="primary">Run simulation</Button>
<Button variant="ghost">Cancel</Button>
```

## Props

Identical to the vendored Button: `variant`, `size`, `isLoading`, `leftIcon`,
`rightIcon`, `iconOnly`, plus all native `<button>` HTML attributes. See
`packages/geeklego-ui/components/atoms/Button/README.md` for the full table.

## Why an override

The brief calls for a "modern, cool, Framer-like" primary CTA. The vendored
Button's flat brand fill is correct for the design system as a base — the
GeekNode wrapper layers a vertical brand-gradient + inset highlight + brand-
tinted shadow on hover, all driven by `color-mix()` over GeekNode palette
primitives.

## Tokens

- `--color-geek-violet-400 / 500 / 700` — bright indigo-violet ramp added to the
  GeekNode palette specifically for the primary CTA. Read on both `cloud-dancer`
  (light) and `tetsu-kon-blue` (dark) backgrounds, so the gradient is the same
  in both themes.
- `--color-tetsu-kon-blue`, `--color-cloud-dancer` — used as `color-mix()`
  endpoints for inset highlights, shadows, and the disabled tint.

The gradient class itself is defined in
`apps/geeknode/src/design-system/geeknode-theme.css` (`.gn-btn-gradient`).
Corner radius is `--gn-btn-radius` (currently `14px` — middle ground between
the vendored Button's standard `--button-radius` and a full pill). The class
overrides the vendored radius via cascade order. No raw hex appears anywhere
in this component or its stories.

## States

| State | Treatment |
|---|---|
| Resting | Subtle vertical gradient + inset top highlight + 1px lift shadow |
| Hover | Slightly lifted (`translateY(-1px)`), brand-tinted glow shadow |
| Active | Returns to baseline + inset shadow ("press in" feel) |
| Disabled | Flat tinted fill, no shadow, `cursor: not-allowed` |
| Loading | Inherited from vendored Button — spinner centered, dimensions preserved |

## Accessibility

Inherited from the vendored Button: visible focus ring, keyboard activation
(Space / Enter), `iconOnly` requires `children` as the accessible label,
`isLoading` sets `aria-busy`. The gradient class respects `[aria-disabled="true"]`
so disabled-via-ARIA buttons render in the disabled style as well as
`:disabled`.
