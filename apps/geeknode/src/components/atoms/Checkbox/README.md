# Checkbox

Pure passthrough wrapper around the `@geeklego/ui` `Checkbox`. GeekNode owns
the import path (`@/components/atoms/Checkbox/Checkbox`) so consumers and
Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Checkbox } from "@/components/atoms/Checkbox/Checkbox";

<Checkbox label="Include hidden nodes" defaultChecked />
```

## Props

Identical to the vendored Checkbox (`size`, `label`, `indeterminate`, plus
native `<input type="checkbox">` attributes). See
`packages/geeklego-ui/components/atoms/Checkbox/README.md` for details.
