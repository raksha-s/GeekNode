/**
 * Re-export of @geeklego/ui Input types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Input` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Input API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { InputProps, InputVariant, InputSize } from "@geeklego/ui";
