# Tag

Pure passthrough wrapper around the `@geeklego/ui` `Tag`. GeekNode owns the
import path (`@/components/atoms/Tag/Tag`) so consumers and Storybook index
this surface, but no styling or logic is added here.

## Usage

```tsx
import { Tag } from "@/components/atoms/Tag/Tag";

<Tag variant="soft" color="brand">user-flow</Tag>
```

## Props

Identical to the vendored Tag (`variant`, `color`, `size`, optional dismissible
behavior, plus native attributes). See
`packages/geeklego-ui/components/atoms/Tag/README.md` for details.
