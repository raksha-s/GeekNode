/**
 * Re-export of @geeklego/ui Tag types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Tag` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Tag API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { TagProps, TagVariant, TagColor, TagSize } from "@geeklego/ui";
