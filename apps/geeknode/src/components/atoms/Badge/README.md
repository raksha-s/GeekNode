# Badge

Pure passthrough wrapper around the `@geeklego/ui` `Badge`. GeekNode owns the
import path (`@/components/atoms/Badge/Badge`) so consumers and Storybook index
this surface, but no styling or logic is added here.

## Usage

```tsx
import { Badge } from "@/components/atoms/Badge/Badge";

<Badge variant="soft" color="success">Ready</Badge>
```

## Props

Identical to the vendored Badge (`variant`, `color`, `size`, `shape`, plus
native `<span>` attributes). See
`packages/geeklego-ui/components/atoms/Badge/README.md` for details.
