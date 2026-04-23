# SearchBar

Pure passthrough wrapper around the `@geeklego/ui` `SearchBar`. GeekNode owns
the import path (`@/components/molecules/SearchBar/SearchBar`) so consumers
and Storybook index this surface, but no styling or logic is added here.

## Usage

```tsx
import { SearchBar } from "@/components/molecules/SearchBar/SearchBar";

<SearchBar placeholder="Search nodes…" />
```

## Props

Identical to the vendored SearchBar (`variant`, `size`, `value`, `onChange`,
`placeholder`, etc.). See
`packages/geeklego-ui/components/molecules/SearchBar/README.md` for details.
