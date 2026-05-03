import { createFileRoute } from "@tanstack/react-router";
import { RunningStep } from "@/features/new-project/RunningStep";

export const Route = createFileRoute("/new/running")({
  component: RunningStep,
});
