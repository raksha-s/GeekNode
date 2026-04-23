import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/atoms/Button/Button";
import { Card } from "./Card";

const meta: Meta<typeof Card> = {
  title: "Molecules/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <div className="max-w-2xl">
      <Card variant="elevated">
        <Card.Header>
          <h3>Flow summary</h3>
        </Card.Header>
        <Card.Body>
          <p>A short description of what this card contains.</p>
        </Card.Body>
        <Card.Footer>
          <Button variant="primary">Run</Button>
        </Card.Footer>
      </Card>
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      {(["elevated", "outlined", "filled", "ghost"] as const).map((v) => (
        <Card key={v} variant={v}>
          <Card.Header>
            <h3>{v}</h3>
          </Card.Header>
          <Card.Body>
            <p>Card variant: {v}</p>
          </Card.Body>
        </Card>
      ))}
    </div>
  ),
};

export const DarkMode: Story = {
  globals: { theme: "dark" },
  render: () => (
    <div className="flex flex-col gap-[var(--space-4)] max-w-2xl">
      <Card variant="elevated">
        <Card.Header>
          <h3>Flow summary</h3>
        </Card.Header>
        <Card.Body>
          <p>A short description of what this card contains.</p>
        </Card.Body>
        <Card.Footer>
          <Button variant="primary">Run</Button>
        </Card.Footer>
      </Card>
      <Card variant="outlined">
        <Card.Body>
          <p>Outlined card with body only.</p>
        </Card.Body>
      </Card>
    </div>
  ),
};
