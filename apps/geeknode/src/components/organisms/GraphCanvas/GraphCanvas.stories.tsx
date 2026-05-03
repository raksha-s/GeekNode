import type { Meta, StoryObj } from "@storybook/react";
import { GraphCanvas } from "./GraphCanvas";
import mock from "./mock-data.json";
import type { FlowEdge, FlowNode } from "./GraphCanvas.types";

const meta: Meta<typeof GraphCanvas> = {
  title: "Organisms/GraphCanvas",
  component: GraphCanvas,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof GraphCanvas>;

export const Default: Story = {
  render: () => (
    <div style={{ height: "100vh", width: "100vw" }}>
      <GraphCanvas nodes={mock.nodes as FlowNode[]} edges={mock.edges as FlowEdge[]} />
    </div>
  ),
};
