# Slider

Pure passthrough wrapper around the `@geeklego/ui` `Slider`. GeekNode owns the
import path (`@/components/atoms/Slider/Slider`) so consumers and Storybook
index this surface, but no styling or logic is added here.

## Usage

```tsx
import { Slider } from "@/components/atoms/Slider/Slider";

<Slider defaultValue={40} min={0} max={100} aria-label="Volume" />
```

## Props

Identical to the vendored Slider (`size`, `min`, `max`, `step`, `value`,
`onValueChange`, plus native `<input type="range">` attributes). See
`packages/geeklego-ui/components/atoms/Slider/README.md` for details.
