/**
 * Re-export of @geeklego/ui FormField types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/FormField` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the FormField API,
 * this is where the override lands — the consumers don't need to change.
 */
export type { FormFieldProps, FormFieldLabelPosition } from "@geeklego/ui";
