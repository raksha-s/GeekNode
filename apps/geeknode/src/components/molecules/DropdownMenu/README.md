# DropdownMenu

Pure passthrough wrapper around the `@geeklego/ui` `DropdownMenu`. GeekNode
owns the import path (`@/components/molecules/DropdownMenu/DropdownMenu`) so
consumers and Storybook index this surface, but no styling or logic is added
here.

## Usage

```tsx
import { DropdownMenu } from "@/components/molecules/DropdownMenu/DropdownMenu";

<DropdownMenu
  trigger={<Button>Actions</Button>}
  items={[
    { id: "edit", label: "Edit" },
    { id: "sep", type: "separator" },
    { id: "delete", label: "Delete", destructive: true },
  ]}
/>
```

## Props

Identical to the vendored DropdownMenu (`trigger`, `items`, `placement`,
controlled `open`/`onOpenChange`, `menuLabel`). See
`packages/geeklego-ui/components/molecules/DropdownMenu/README.md` for details.
