/**
 * Re-export of @geeklego/ui Textarea types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Textarea` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Textarea API, this is
 * where the override lands — the consumers don't need to change.
 */
export type {
  TextareaProps,
  TextareaVariant,
  TextareaSize,
  TextareaResize,
} from "@geeklego/ui";
