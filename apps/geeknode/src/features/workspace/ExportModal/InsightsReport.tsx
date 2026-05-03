import { memo } from "react";
import { AlertTriangle, Lightbulb, XCircle } from "lucide-react";
import type { ScenarioTag } from "@/stores/projects";
import type { ProjectSimulation } from "@/stores/simulation";
import { buildCumulativeInsights, successRateBand } from "../buildInsights";

interface InsightsReportProps {
  projectName: string;
  scenario: ScenarioTag;
  sim: ProjectSimulation;
  totalUsers: number;
  briefContext?: string;
  lastRunLabel: string;
}

const SCENARIO_LABEL: Record<ScenarioTag, string> = {
  best: "Best case",
  expected: "Expected",
  worst: "Worst case",
  new: "New users",
};

const SCENARIO_TONE: Record<ScenarioTag, string> = {
  best: "var(--node-color-success)",
  expected: "var(--color-action-primary)",
  worst: "var(--node-color-dropoff)",
  new: "var(--node-color-hesitation)",
};

const SUCCESS_BAND_BG: Record<"good" | "moderate" | "poor", string> = {
  good: "color-mix(in oklab, var(--node-color-success) 18%, var(--site-surface))",
  moderate: "color-mix(in oklab, var(--color-status-warning) 22%, var(--site-surface))",
  poor: "color-mix(in oklab, var(--node-color-dropoff) 16%, var(--site-surface))",
};
const SUCCESS_BAND_FG: Record<"good" | "moderate" | "poor", string> = {
  good: "var(--node-color-success)",
  moderate: "var(--color-warning-700)",
  poor: "var(--node-color-dropoff)",
};

const SECTION_TITLE = "text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]";

/**
 * InsightsReport — print-quality insights layout for the PDF export.
 *
 * Differs from the on-screen `<RightPanel>` `InsightsTab` in two ways:
 *   1. Renders at a fixed 1040px content width (no scroll, no clipping).
 *   2. Includes a header strip with project meta + a footer attribution
 *      so the page reads as a standalone report.
 *
 * Mounted off-screen by ExportModal (position: fixed; left: -10000px) only
 * during capture, then unmounted when the PDF is finalised.
 */
export const InsightsReport = memo(function InsightsReport({
  projectName,
  scenario,
  sim,
  totalUsers,
  briefContext,
  lastRunLabel,
}: InsightsReportProps) {
  const insights = buildCumulativeInsights(sim, totalUsers, briefContext ?? "");
  const band = successRateBand(insights.successRate);

  return (
    <article
      className="flex flex-col gap-[var(--space-8)] bg-[var(--site-surface)] p-[var(--space-12)] font-sans text-[var(--site-fg)]"
      style={{ width: "1200px", fontFamily: "var(--font-family-sans)" }}
    >
      {/* Report header */}
      <header className="flex flex-col gap-[var(--space-2)] border-b border-[var(--site-border)] pb-[var(--space-6)]">
        <span className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
          GeekNode simulation report
        </span>
        <h1 className="text-3xl font-medium leading-tight text-[var(--site-fg)]">
          {projectName}
        </h1>
        <p className="text-sm text-[var(--site-fg-muted)]">
          Scenario: <span className="font-medium text-[var(--site-fg)]">{SCENARIO_LABEL[scenario]}</span>
          {" · "}
          {totalUsers.toLocaleString()} simulated users
          {" · "}
          Last run {lastRunLabel}
        </p>
      </header>

      {/* Success rate hero */}
      <section
        className="flex items-baseline gap-[var(--space-4)] rounded-[var(--radius-lg)] p-[var(--space-6)]"
        style={{ backgroundColor: SUCCESS_BAND_BG[band] }}
      >
        <div className="flex flex-col gap-[var(--space-1)]">
          <span className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
            Success rate
          </span>
          <div className="flex items-baseline gap-[var(--space-3)]">
            <span
              className="text-5xl font-medium leading-none"
              style={{ color: SUCCESS_BAND_FG[band] }}
            >
              {insights.successRate}%
            </span>
            <span className="text-sm text-[var(--site-fg-muted)]">
              of {insights.totalUsers.toLocaleString()} simulated users
            </span>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="flex flex-col gap-[var(--space-3)]">
        <h2 className={SECTION_TITLE}>Summary</h2>
        <p className="text-base leading-relaxed text-[var(--site-fg)]">{insights.summary}</p>
      </section>

      {/* Distribution — full bars, all four scenarios */}
      <section className="flex flex-col gap-[var(--space-4)]">
        <h2 className={SECTION_TITLE}>Outcome distribution</h2>
        <ul className="flex flex-col gap-[var(--space-3)]">
          {insights.distribution.map(({ tag, percent, users }) => (
            <li key={tag} className="flex items-center gap-[var(--space-4)]">
              <span className="flex w-[140px] shrink-0 items-center gap-[var(--space-2)] text-sm font-medium text-[var(--site-fg)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-[var(--radius-full)]"
                  style={{ backgroundColor: SCENARIO_TONE[tag] }}
                />
                {SCENARIO_LABEL[tag]}
              </span>
              <span
                aria-hidden="true"
                className="relative h-2 flex-1 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--site-bg-muted)]"
              >
                <span
                  className="absolute inset-y-0 start-0 block rounded-[var(--radius-pill)]"
                  style={{ width: `${percent}%`, backgroundColor: SCENARIO_TONE[tag] }}
                />
              </span>
              <span className="w-[120px] shrink-0 text-end text-sm font-medium text-[var(--site-fg)]">
                {percent}% · {users.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-[var(--space-1)] pt-[var(--space-2)] text-xs leading-relaxed text-[var(--site-fg-muted)]">
          {(Object.keys(insights.definitions) as ScenarioTag[]).map((tag) => (
            <li key={tag}>
              <span className="font-medium text-[var(--site-fg)]">{SCENARIO_LABEL[tag]}: </span>
              {insights.definitions[tag]}
            </li>
          ))}
        </ul>
      </section>

      {/* Friction + dropoff — two cards side by side */}
      {insights.topFriction || insights.topDropoff ? (
        <section className="flex flex-col gap-[var(--space-3)]">
          <h2 className={SECTION_TITLE}>Where users struggle</h2>
          <div className="grid grid-cols-2 gap-[var(--space-4)]">
            {insights.topFriction ? (
              <div className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-4)]">
                <AlertTriangle
                  size={18}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-[2px] shrink-0 text-[var(--node-color-friction)]"
                />
                <div className="flex flex-col gap-[var(--space-1)]">
                  <span className={SECTION_TITLE}>Top friction</span>
                  <span className="text-sm text-[var(--site-fg)]">{insights.topFriction.label}</span>
                </div>
              </div>
            ) : null}
            {insights.topDropoff ? (
              <div className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-4)]">
                <XCircle
                  size={18}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-[2px] shrink-0 text-[var(--node-color-dropoff)]"
                />
                <div className="flex flex-col gap-[var(--space-1)]">
                  <span className={SECTION_TITLE}>Largest drop-off</span>
                  <span className="text-sm text-[var(--site-fg)]">{insights.topDropoff.label}</span>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Recommendations — full list */}
      {insights.recommendations.length > 0 ? (
        <section className="flex flex-col gap-[var(--space-3)]">
          <h2 className="flex items-center gap-[var(--space-2)] text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
            <Lightbulb
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="text-[var(--color-action-primary)]"
            />
            Recommendations
          </h2>
          <ol className="flex flex-col gap-[var(--space-3)]">
            {insights.recommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-4)]"
              >
                <span
                  aria-hidden="true"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-action-primary)_12%,_transparent)] text-xs font-medium text-[var(--color-action-primary)]"
                >
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-[var(--site-fg)]">{rec}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Footer */}
      <footer className="border-t border-[var(--site-border)] pt-[var(--space-4)] text-xs text-[var(--site-fg-muted)]">
        Generated by GeekNode · {new Date().toISOString().slice(0, 10)}
      </footer>
    </article>
  );
});
InsightsReport.displayName = "InsightsReport";
