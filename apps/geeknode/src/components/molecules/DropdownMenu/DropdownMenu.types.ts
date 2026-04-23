/**
 * Re-export of @geeklego/ui DropdownMenu types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/DropdownMenu` rather than reaching into the
 * vendored package. If GeekNode ever needs to extend or constrain the
 * DropdownMenu API, this is where the override lands — the consumers don't
 * need to change.
 */
export type {
  DropdownMenuProps,
  DropdownMenuItemDef,
  DropdownMenuItemType,
  DropdownMenuPlacement,
  DropdownMenuSeparatorDef,
  DropdownMenuGroupDef,
} from "@geeklego/ui";
