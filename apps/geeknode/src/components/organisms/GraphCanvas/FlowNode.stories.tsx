import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlow, ReactFlowProvider, type NodeTypes } from "@xyflow/react";
import { FlowNode } from "./FlowNode";
import type { FlowNode as FlowNodeT, FlowNodeKind } from "./GraphCanvas.types";

const NODE_TYPES: NodeTypes = { flow: FlowNode };

interface FixtureArgs {
  kind: FlowNodeKind;
  label: string;
  sublabel?: string;
  users?: number;
}

const Render = ({ kind, label, sublabel, users }: FixtureArgs) => {
  const node: FlowNodeT = {
    id: "n1",
    type: "flow",
    position: { x: 80, y: 80 },
    data: { kind, label, sublabel, users },
  };
  return (
    <div style={{ height: 280, width: 480 }}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={[node]}
          edges={[]}
          nodeTypes={NODE_TYPES}
          fitView
          proOptions={{ hideAttribution: true }}
        />
      </ReactFlowProvider>
    </div>
  );
};

const meta: Meta<FixtureArgs> = {
  title: "Organisms/GraphCanvas/FlowNode",
  render: (args) => <Render {...args} />,
  argTypes: {
    kind: {
      control: "select",
      options: ["step", "success", "friction", "dropoff", "hesitation"],
    },
    users: { control: "number" },
  },
};
export default meta;

type Story = StoryObj<FixtureArgs>;

/** Back-compat: pre-existing fixtures without a `users` field render with no pill. */
export const StepWithoutUsers: Story = {
  args: { kind: "step", label: "Sign up CTA", sublabel: "Tap rate 78%" },
};

export const StepWithUsers: Story = {
  args: {
    kind: "step",
    label: "Sign up CTA",
    sublabel: "Tap rate 78%",
    users: 780,
  },
};

export const Success: Story = {
  args: {
    kind: "success",
    label: "Wallet funded",
    sublabel: "Goal complete",
    users: 412,
  },
};

export const Friction: Story = {
  args: {
    kind: "friction",
    label: "OTP entry",
    sublabel: "Avg 22s · paste fail",
    users: 612,
  },
};

export const Dropoff: Story = {
  args: {
    kind: "dropoff",
    label: "Skipped ID",
    sublabel: "12% abandon",
    users: 88,
  },
};

export const Hesitation: Story = {
  args: {
    kind: "hesitation",
    label: "ID upload",
    sublabel: "Pause 8s",
    users: 524,
  },
};

/** Long label must truncate inside the --node-card-max-w cap so adjacent
 *  Dagre lanes don't collide. Both label and sublabel get the ellipsis. */
export const LongLabel: Story = {
  args: {
    kind: "friction",
    label: "Onboarding confusion during multi-step KYC verification flow",
    sublabel: "Users hesitate at the document upload step due to unclear copy",
    users: 1234,
  },
};

/** Locale-formatted large count (1,000,000 users). */
export const LargeUserCount: Story = {
  args: {
    kind: "step",
    label: "Browse markets",
    sublabel: "Activated",
    users: 1_000_000,
  },
};
