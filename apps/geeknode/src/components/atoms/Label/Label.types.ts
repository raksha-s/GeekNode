/**
 * Re-export of @geeklego/ui Label types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Label` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Label API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { LabelProps, LabelSize } from "@geeklego/ui";
