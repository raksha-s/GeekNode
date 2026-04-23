# Textarea

Pure passthrough wrapper around the `@geeklego/ui` `Textarea`. GeekNode owns
the import path (`@/components/atoms/Textarea/Textarea`) so consumers and
Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Textarea } from "@/components/atoms/Textarea/Textarea";

<Textarea placeholder="Describe…" rows={4} />
```

## Props

Identical to the vendored Textarea (`variant`, `size`, `resize`, plus all
native `<textarea>` attributes). See
`packages/geeklego-ui/components/atoms/Textarea/README.md` for details.
