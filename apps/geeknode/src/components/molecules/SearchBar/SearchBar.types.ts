/**
 * Re-export of @geeklego/ui SearchBar types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/SearchBar` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the SearchBar API,
 * this is where the override lands — the consumers don't need to change.
 */
export type { SearchBarProps, SearchBarVariant, SearchBarSize } from "@geeklego/ui";
