# Card

Pure passthrough wrapper around the `@geeklego/ui` `Card`. GeekNode owns the
import path (`@/components/molecules/Card/Card`) so consumers and Storybook
index this surface, but no styling or logic is added here. Compound parts
(`Card.Header`, `Card.Body`, `Card.Footer`) and their standalone exports
(`CardHeader`, `CardBody`, `CardFooter`) are re-exported unchanged.

## Usage

```tsx
import { Card } from "@/components/molecules/Card/Card";

<Card variant="elevated">
  <Card.Header><h3>Title</h3></Card.Header>
  <Card.Body>Body content</Card.Body>
  <Card.Footer>Footer actions</Card.Footer>
</Card>
```

## Props

Identical to the vendored Card (`variant`, compound subcomponents, plus native
`<div>` attributes). See
`packages/geeklego-ui/components/molecules/Card/README.md` for details.
