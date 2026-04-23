/**
 * Re-export of @geeklego/ui Slider types.
 *
 * GeekNode atoms own their own type surface so consumers import from
 * `@/components/atoms/Slider` rather than reaching into the vendored package.
 * If GeekNode ever needs to extend or constrain the Slider API, this is where
 * the override lands — the consumers don't need to change.
 */
export type { SliderProps, SliderSize } from "@geeklego/ui";
