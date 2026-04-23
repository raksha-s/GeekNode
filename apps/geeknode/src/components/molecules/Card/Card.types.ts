/**
 * Re-export of @geeklego/ui Card types.
 *
 * GeekNode molecules own their own type surface so consumers import from
 * `@/components/molecules/Card` rather than reaching into the vendored
 * package. If GeekNode ever needs to extend or constrain the Card API, this
 * is where the override lands — the consumers don't need to change.
 */
export type {
  CardProps,
  CardVariant,
  CardHeaderProps,
  CardBodyProps,
  CardFooterProps,
} from "@geeklego/ui";
