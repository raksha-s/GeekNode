/**
 * Re-export of @geeklego/ui Button types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Button` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Button API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { ButtonProps, ButtonVariant, ButtonSize } from "@geeklego/ui";
