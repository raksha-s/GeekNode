import { createFileRoute } from "@tanstack/react-router";
import { PageLayout } from "@/components/organisms/PageLayout/PageLayout";
import { Dashboard } from "@/features/dashboard/Dashboard";
import { useProjectsStore } from "@/stores/projects";

export const Route = createFileRoute("/")({
  component: DashboardRoute,
});

function DashboardRoute() {
  // Hide the top-bar "Create project" CTA on empty state — the centered
  // EmptyState already provides one, so duplicating it adds visual noise.
  const isEmpty = useProjectsStore((s) =>
    Object.values(s.projects).every((p) => p.deletedAt)
  );
  return (
    <PageLayout hideCreateButton={isEmpty}>
      <Dashboard />
    </PageLayout>
  );
}
