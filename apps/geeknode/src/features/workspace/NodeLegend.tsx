import { memo } from "react";
import type { FlowNodeKind } from "@/components/organisms/GraphCanvas/GraphCanvas.types";

interface NodeLegendProps {
  className?: string;
}

const ENTRIES: ReadonlyArray<{ kind: FlowNodeKind; label: string; tone: string }> = [
  { kind: "success",    label: "Success",    tone: "var(--node-color-success)" },
  { kind: "friction",   label: "Friction",   tone: "var(--node-color-friction)" },
  { kind: "dropoff",    label: "Drop-off",   tone: "var(--node-color-dropoff)" },
  { kind: "hesitation", label: "Hesitation", tone: "var(--node-color-hesitation)" },
];

export const NodeLegend = memo(function NodeLegend({ className }: NodeLegendProps) {
  return (
    <ul
      aria-label="Node color legend"
      className={[
        "flex flex-wrap items-center justify-center gap-[var(--space-2)]",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      {ENTRIES.map((e) => (
        <li
          key={e.kind}
          className="flex items-center gap-[var(--space-2)] rounded-[var(--radius-pill)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-1)] text-xs shadow-[var(--shadow-sm)]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-[var(--radius-full)]"
            style={{ backgroundColor: e.tone }}
          />
          <span className="font-medium text-[var(--site-fg)]">{e.label}</span>
        </li>
      ))}
    </ul>
  );
});
NodeLegend.displayName = "NodeLegend";
