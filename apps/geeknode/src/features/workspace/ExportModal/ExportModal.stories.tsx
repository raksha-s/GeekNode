import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import baseMockData from "@/components/organisms/GraphCanvas/mock-data.json";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ProjectSimulation } from "@/stores/simulation";
import type { ScenarioTag } from "@/stores/projects";
import { ExportModal } from "./ExportModal";
import mock from "./mock-data.json";

const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
const baseGraph = {
  nodes: baseMockData.nodes as FlowNode[],
  edges: baseMockData.edges as FlowEdge[],
};
const scenarios = Object.fromEntries(tags.map((t) => [t, baseGraph])) as ProjectSimulation["scenarios"];

const SAMPLE_SIM: ProjectSimulation = {
  scenarios,
  activeScenario: "expected",
  isDirty: false,
  lastRunAt: new Date("2026-05-02T10:00:00Z").toISOString(),
};

const meta: Meta<typeof ExportModal> = {
  title: "Features/Workspace/ExportModal",
  component: ExportModal,
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof ExportModal>;

function Harness({ initialOpen = true }: { initialOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  return (
    <div className="p-[var(--space-6)]">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-[var(--gn-btn-radius)] bg-[var(--color-action-primary)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-white"
      >
        Open Export Modal
      </button>
      <ExportModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        projectName={mock.projectName}
        projectId={mock.projectId}
        sim={SAMPLE_SIM}
        totalUsers={mock.totalUsers}
        briefContext={mock.briefContext}
      />
    </div>
  );
}

export const Default: Story = { render: () => <Harness /> };
export const Closed: Story = { render: () => <Harness initialOpen={false} /> };
