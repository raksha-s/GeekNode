# Switch

Pure passthrough wrapper around the `@geeklego/ui` `Switch`. GeekNode owns the
import path (`@/components/atoms/Switch/Switch`) so consumers and Storybook
index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Switch } from "@/components/atoms/Switch/Switch";

<Switch label="Enable notifications" defaultChecked />
```

## Props

Identical to the vendored Switch (`variant`, `size`, `labelPosition`, `label`,
`checked`, `onCheckedChange`). See
`packages/geeklego-ui/components/atoms/Switch/README.md` for details.
