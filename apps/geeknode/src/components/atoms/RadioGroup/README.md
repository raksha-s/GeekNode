# RadioGroup

Pure passthrough wrapper around the `@geeklego/ui` `RadioGroup`. GeekNode owns
the import path (`@/components/atoms/RadioGroup/RadioGroup`) so consumers and
Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";

<RadioGroup
  name="priority"
  legend="Priority"
  options={[
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
  ]}
/>
```

## Props

Identical to the vendored RadioGroup (`name`, `options`, `variant`,
`orientation`, `value`, `onChange`, plus native `<fieldset>` attributes). See
`packages/geeklego-ui/components/molecules/RadioGroup/README.md` for details.
