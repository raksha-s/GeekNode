/**
 * Re-export of @geeklego/ui Popover types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/Popover` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the Popover API,
 * this is where the override lands — the consumers don't need to change.
 */
export type { PopoverProps, PopoverPlacement } from "@geeklego/ui";
