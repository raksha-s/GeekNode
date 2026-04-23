# FormField

Pure passthrough wrapper around the `@geeklego/ui` `FormField`. GeekNode owns
the import path (`@/components/molecules/FormField/FormField`) so consumers
and Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { FormField } from "@/components/molecules/FormField/FormField";
import { Input } from "@/components/atoms/Input/Input";

<FormField label="Node name" htmlFor="node-name" hint="Appears in the header">
  <Input id="node-name" />
</FormField>
```

## Props

Identical to the vendored FormField (`label`, `htmlFor`, `hint`, `error`,
`required`, `optional`, `disabled`, `labelPosition`, `size`). See
`packages/geeklego-ui/components/molecules/FormField/README.md` for details.
