import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProjectCard } from "./ProjectCard";
import mock from "./mock-data.json";
import type { Project } from "@/stores/projects";

const meta: Meta<typeof ProjectCard> = {
  title: "Molecules/ProjectCard",
  component: ProjectCard,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof ProjectCard>;

const actions = [
  { id: "rename", label: "Rename", onSelect: () => {} },
  { id: "duplicate", label: "Duplicate", onSelect: () => {} },
  { id: "delete", label: "Delete", destructive: true, onSelect: () => {} },
];

export const Default: Story = {
  render: () => (
    <div className="w-[320px]">
      <ProjectCard project={mock.default as Project} actions={actions} />
    </div>
  ),
};

export const Bookmarked: Story = {
  render: () => (
    <div className="w-[320px]">
      <ProjectCard project={mock.bookmarked as Project} actions={actions} />
    </div>
  ),
};

export const NoScenario: Story = {
  render: () => (
    <div className="w-[320px]">
      <ProjectCard
        project={{ ...(mock.default as Project), scenarioTag: undefined }}
        actions={actions}
      />
    </div>
  ),
};
