import { createFileRoute } from "@tanstack/react-router";
import { PageLayout } from "@/components/organisms/PageLayout/PageLayout";
import { Dashboard } from "@/features/dashboard/Dashboard";

export const Route = createFileRoute("/")({
  component: DashboardRoute,
});

function DashboardRoute() {
  return (
    <PageLayout>
      <Dashboard />
    </PageLayout>
  );
}
