import { createFileRoute } from "@tanstack/react-router";
import { ContextStep } from "@/features/new-project/ContextStep";

export const Route = createFileRoute("/new/context")({
  component: ContextStep,
});
