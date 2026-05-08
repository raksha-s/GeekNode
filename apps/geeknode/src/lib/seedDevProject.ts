import { useProjectsStore } from "@/stores/projects";
import { useWorkspaceContextStore } from "@/stores/workspaceContext";
import { useProjectConfigStore, DEFAULT_PROJECT_CONFIG } from "@/stores/projectConfig";

const SEED_PROJECT_NAME = "AI Meal Planning";
const SEED_BRIEF =
  "I am working on an AI meal planning app. I need to simulate the flow from discovery to plan generation. Users browse AI-generated meal plans tailored to dietary preferences, can edit ingredients and instructions, and save plans. Purely a planning and recipe customization tool.";

export function seedDevProjectIfEmpty(): void {
  if (!import.meta.env.DEV) return;

  const projectsState = useProjectsStore.getState();
  const hasAnyProject = Object.values(projectsState.projects).some(
    (p) => !p.deletedAt
  );
  if (hasAnyProject) return;

  const project = projectsState.createProject({ name: SEED_PROJECT_NAME });

  const ctxStore = useWorkspaceContextStore.getState();
  ctxStore.ensureProject(project.id, {
    context: SEED_BRIEF,
    screens: [],
  });
  // Pretend we just finished a 56s simulation so the timing chip below the
  // brief is visible for testing without going through a real run.
  ctxStore.setLastSimulationMs(project.id, 56_000);

  useProjectConfigStore
    .getState()
    .ensureProject(project.id, { ...DEFAULT_PROJECT_CONFIG });
}
