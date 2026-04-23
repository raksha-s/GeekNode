/**
 * Re-export of @geeklego/ui Badge types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Badge` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Badge API, this is where
 * the override lands — the consumers don't need to change.
 */
export type {
  BadgeProps,
  BadgeVariant,
  BadgeColor,
  BadgeSize,
  BadgeShape,
} from "@geeklego/ui";
