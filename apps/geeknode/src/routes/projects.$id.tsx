import { createFileRoute } from "@tanstack/react-router";
import { ProjectWorkspace } from "@/features/workspace/ProjectWorkspace";

export const Route = createFileRoute("/projects/$id")({
  component: ProjectRoute,
});

function ProjectRoute() {
  const { id } = Route.useParams();
  return <ProjectWorkspace projectId={id} />;
}
