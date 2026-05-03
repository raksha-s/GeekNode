import { createFileRoute } from "@tanstack/react-router";
import { ConfigStep } from "@/features/new-project/ConfigStep";

export const Route = createFileRoute("/new/config")({
  component: ConfigStep,
});
