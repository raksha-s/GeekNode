/**
 * Re-export of @geeklego/ui RadioGroup types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/RadioGroup` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the RadioGroup API,
 * this is where the override lands — the consumers don't need to change.
 */
export type {
  RadioGroupProps,
  RadioGroupOrientation,
  RadioGroupVariant,
  RadioGroupOption,
} from "@geeklego/ui";
