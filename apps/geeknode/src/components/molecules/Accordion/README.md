# Accordion

Pure passthrough wrapper around the `@geeklego/ui` `Accordion`. GeekNode owns
the import path (`@/components/molecules/Accordion/Accordion`) so consumers
and Storybook index this surface, but no styling or logic is added here.

Note: the vendored Accordion lives in the organisms tier of `@geeklego/ui`; we
expose it at the molecule level here to match GeekNode's consumer surface.

## Usage

```tsx
import { Accordion } from "@/components/molecules/Accordion/Accordion";

<Accordion items={[
  { id: "a", title: "Question", content: "Answer" },
]} />
```

## Props

Identical to the vendored Accordion (`items`, `variant`, `size`, `mode`,
`headingLevel`, controlled `value`/`onValueChange`). See
`packages/geeklego-ui/components/organisms/Accordion/README.md` for details.
