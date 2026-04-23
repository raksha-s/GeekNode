# Input

Pure passthrough wrapper around the `@geeklego/ui` `Input`. GeekNode owns the
import path (`@/components/atoms/Input/Input`) so consumers and Storybook index
this surface, but no styling, logic, or prop merging is added here.

## Usage

```tsx
import { Input } from "@/components/atoms/Input/Input";

<Input placeholder="Enter a value" />
```

## Props

Identical to the vendored Input (`variant`, `size`, plus all native `<input>`
attributes). See `packages/geeklego-ui/components/atoms/Input/README.md` for
the full prop table and accessibility notes.
