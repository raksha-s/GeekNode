# Popover

Pure passthrough wrapper around the `@geeklego/ui` `Popover`. GeekNode owns
the import path (`@/components/molecules/Popover/Popover`) so consumers and
Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Popover } from "@/components/molecules/Popover/Popover";

<Popover title="Node details" trigger={<Button>Open</Button>}>
  <p>Body</p>
</Popover>
```

## Props

Identical to the vendored Popover (`trigger`, `children`, `title`,
`headingLevel`, `showCloseButton`, `footerContent`, `placement`,
controlled `open`/`onOpenChange`). See
`packages/geeklego-ui/components/molecules/Popover/README.md` for details.
