# Label

Pure passthrough wrapper around the `@geeklego/ui` `Label`. GeekNode owns the
import path (`@/components/atoms/Label/Label`) so consumers and Storybook index
this surface, but no styling or logic is added here.

## Usage

```tsx
import { Label } from "@/components/atoms/Label/Label";

<Label htmlFor="field-id">Node name</Label>
```

## Props

Identical to the vendored Label (`size`, plus all native `<label>` attributes).
See `packages/geeklego-ui/components/atoms/Label/README.md` for details.
