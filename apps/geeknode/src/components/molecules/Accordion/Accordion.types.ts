/**
 * Re-export of @geeklego/ui Accordion types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/Accordion` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the Accordion API,
 * this is where the override lands — the consumers don't need to change.
 *
 * Note: Accordion lives in the organisms directory of @geeklego/ui but is
 * exposed to GeekNode consumers at the molecule level as per the brief.
 */
export type {
  AccordionProps,
  AccordionVariant,
  AccordionSize,
  AccordionMode,
  AccordionHeadingLevel,
  AccordionItem,
} from "@geeklego/ui";
