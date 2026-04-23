/**
 * Re-export of @geeklego/ui Tooltip types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Tooltip` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Tooltip API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { TooltipProps, TooltipPlacement } from "@geeklego/ui";
