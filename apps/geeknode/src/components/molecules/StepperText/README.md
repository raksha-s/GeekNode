# StepperText

GeekNode-specific numbered step indicator for onboarding and multi-step flows. Supports horizontal and vertical layouts, animated connectors, and optional back-navigation on completed steps.

## Usage

```tsx
import { StepperText } from "@/components/molecules/StepperText/StepperText";

// Read-only
<StepperText
  steps={["Import design", "Map flows", "Run simulation", "Review results"]}
  currentStep={1}
/>

// Interactive — click completed steps to go back
<StepperText
  steps={["Setup", "Configure", "Launch"]}
  currentStep={step}
  onStepClick={(index) => setStep(index)}
/>

// Vertical layout
<StepperText steps={steps} currentStep={2} orientation="vertical" />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `steps` | `string[]` | — | **Required.** Ordered step labels. |
| `currentStep` | `number` | — | **Required.** Zero-based index of the active step. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Layout direction. |
| `onStepClick` | `(index: number) => void` | — | If provided, completed steps become clickable for back-navigation. |
| `className` | `string` | — | Applied to the root `<nav>` element. |

## Token reference

All visual values flow through component tokens defined in `geeknode-theme.css`:

| Token | Purpose |
|-------|---------|
| `--gn-stepper-circle-size` | Circle diameter (default 2rem) |
| `--gn-stepper-circle-bg-active` | Active step circle fill |
| `--gn-stepper-circle-bg-completed` | Completed step circle fill |
| `--gn-stepper-circle-bg-inactive` | Inactive step circle fill |
| `--gn-stepper-connector-color` | Default connector line color |
| `--gn-stepper-connector-color-completed` | Completed connector line color |
| `--gn-stepper-connector-thickness` | Connector line height |
| `--gn-stepper-label-color-active` | Active step label color |
| `--gn-stepper-label-color-completed` | Completed step label color |
| `--gn-stepper-label-color-inactive` | Inactive step label color |

## Accessibility

- Wrapped in `<nav aria-label="Progress steps">`.
- Steps rendered as `<ol role="list">` / `<li role="listitem">`.
- Active step has `aria-current="step"`.
- Connector lines are `aria-hidden`.
- Clickable completed steps have descriptive `aria-label` for screen readers.
