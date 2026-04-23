/**
 * Re-export of @geeklego/ui Switch types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Switch` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Switch API, this is where
 * the override lands — the consumers don't need to change.
 */
export type {
  SwitchProps,
  SwitchVariant,
  SwitchSize,
  SwitchLabelPosition,
} from "@geeklego/ui";
