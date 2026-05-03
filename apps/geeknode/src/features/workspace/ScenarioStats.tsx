import { memo, useMemo } from "react";
import type { ScenarioTag } from "@/stores/projects";
import type { ProjectSimulation } from "@/stores/simulation";
import { SCENARIO_DISTRIBUTION } from "./buildInsights";

interface ScenarioStatsProps {
  /** Kept for prop parity in case future variants need scenario data. */
  sim: ProjectSimulation;
  /** Total simulated users from the project config — used to compute user counts. */
  totalUsers: number;
  /** Reserved for future highlighting; insights are cumulative now so this is unused. */
  active?: ScenarioTag;
  className?: string;
}

const ORDER: ReadonlyArray<{ value: ScenarioTag; label: string; tone: string }> = [
  { value: "best",     label: "Best",     tone: "var(--node-color-success)" },
  { value: "expected", label: "Expected", tone: "var(--color-action-primary)" },
  { value: "worst",    label: "Worst",    tone: "var(--node-color-dropoff)" },
  { value: "new",      label: "New",      tone: "var(--node-color-hesitation)" },
];

/**
 * ScenarioStats — outcome distribution strip surfaced under the canvas.
 *
 * Each chip shows what % of total simulated users fell into that case and
 * the absolute count. Sum of percents = 100 so the user can read the row
 * as "out of all users, here's where they ended up."
 */
export const ScenarioStats = memo(function ScenarioStats({
  totalUsers,
  className,
}: ScenarioStatsProps) {
  const stats = useMemo(
    () =>
      ORDER.map(({ value, label, tone }) => {
        const percent = SCENARIO_DISTRIBUTION[value];
        const users = Math.round((percent / 100) * totalUsers);
        return { value, label, tone, percent, users };
      }),
    [totalUsers]
  );

  return (
    <ul
      aria-label="Outcome distribution"
      className={[
        "flex flex-wrap items-center justify-center gap-[var(--space-2)]",
        className ?? "",
      ]
        .join(" ")
        .trim()}
    >
      {stats.map((s) => (
        <li
          key={s.value}
          className="flex items-center gap-[var(--space-2)] rounded-[var(--radius-pill)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-1)] text-xs shadow-[var(--shadow-sm)]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-[var(--radius-full)]"
            style={{ backgroundColor: s.tone }}
          />
          <span className="font-medium text-[var(--site-fg)]">{s.label}</span>
          <span className="font-medium text-[var(--site-fg)]">{s.percent}%</span>
          <span className="text-[var(--site-fg-muted)]">
            ({s.users.toLocaleString()} users)
          </span>
        </li>
      ))}
    </ul>
  );
});
ScenarioStats.displayName = "ScenarioStats";
