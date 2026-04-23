# Tooltip

Pure passthrough wrapper around the `@geeklego/ui` `Tooltip`. GeekNode owns the
import path (`@/components/atoms/Tooltip/Tooltip`) so consumers and Storybook
index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Tooltip } from "@/components/atoms/Tooltip/Tooltip";

<Tooltip content="Runs the simulation" placement="top">
  <Button>Run</Button>
</Tooltip>
```

## Props

Identical to the vendored Tooltip (`content`, `placement`, `children` trigger,
delay, controlled open). See
`packages/geeklego-ui/components/molecules/Tooltip/README.md` for details.
