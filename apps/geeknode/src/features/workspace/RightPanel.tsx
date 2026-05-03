import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronRight,
  Lightbulb,
  Search,
  Settings2,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { Modal } from "@geeklego/ui";
import type { ProjectSimulation } from "@/stores/simulation";
import type { ScenarioTag } from "@/stores/projects";
import { buildCumulativeInsights, successRateBand } from "./buildInsights";
import { Slider } from "@/components/atoms/Slider/Slider";
import { Switch } from "@/components/atoms/Switch/Switch";
import { Input } from "@/components/atoms/Input/Input";
import { Textarea } from "@/components/atoms/Textarea/Textarea";
import {
  AGE_GROUP_PRESETS,
  ENTRY_CONTEXT_OPTIONS,
  PERSONA_PRESETS,
  USER_COUNT_STEPS,
  type AgeGroup,
  type EntryContext,
  type WizardConfig,
} from "@/stores/wizard";
import { useProjectConfigStore } from "@/stores/projectConfig";
import { useSimulationStore } from "@/stores/simulation";
import { useWorkspaceContextStore } from "@/stores/workspaceContext";

interface RightPanelProps {
  projectId: string;
  /** Triggered when the modal's Re-simulate button is pressed. */
  onResimulate: () => void;
  isResimulating: boolean;
  /** Footer content (status meta) — rendered sticky at the bottom of the panel. */
  footer?: ReactNode;
  /** The full simulation (all scenarios) so Insights can compute cumulative numbers. */
  sim: ProjectSimulation;
  /** Total simulated users from the project config. */
  totalUsers: number;
  /** Collapse handler — fired when the user dismisses the panel. */
  onCollapse?: () => void;
}

const DEVICE_OPTIONS: Array<{ value: WizardConfig["deviceType"]; label: string }> = [
  { value: "mobile", label: "Mobile" },
  { value: "tablet", label: "Tablet" },
  { value: "desktop", label: "Desktop" },
];

const TRAFFIC_OPTIONS: Array<{ value: NonNullable<WizardConfig["trafficMix"]>; label: string }> = [
  { value: "organic", label: "Organic" },
  { value: "paid", label: "Paid" },
  { value: "mixed", label: "Mixed" },
];

const MAX_USERS = 100_000;

const SECTION_TITLE =
  "text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]";
const FIELD_LABEL = "text-sm font-medium text-[var(--site-fg)]";
const VALUE_TEXT = "text-sm text-[var(--site-fg)]";
const HINT = "text-xs text-[var(--site-fg-muted)]";
const CHIP_BASE =
  "inline-flex items-center gap-[var(--space-2)] rounded-[var(--radius-full)] border px-[var(--space-3)] py-[var(--space-1)] text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]";
const CHIP_SELECTED =
  "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)] text-[var(--color-action-primary)]";
const CHIP_UNSELECTED =
  "border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-fg)] hover:border-[var(--color-action-primary)]";

function formatUserCount(n: number): string {
  if (n >= 1000) return `${Math.round(n / 1000).toLocaleString()}K`;
  return n.toLocaleString();
}

function entryLabel(value: EntryContext): string {
  return ENTRY_CONTEXT_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Stable equality across the WizardConfig shape. */
function configsEqual(a: WizardConfig, b: WizardConfig): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * RightPanel — Phase 7e v2.
 *
 * Read-only summary list of the project's simulation config. Editing happens
 * inside a modal launched from the header pencil icon. The modal holds a
 * local draft so casual edits don't immediately mark the simulation dirty —
 * the user must explicitly "Re-simulate" to commit (only enabled when the
 * draft actually differs from the saved config).
 */
type RightTab = "insights" | "configuration";

export const RightPanel = memo(function RightPanel({
  projectId,
  onResimulate,
  isResimulating,
  footer,
  sim,
  totalUsers,
  onCollapse,
}: RightPanelProps) {
  const config = useProjectConfigStore((s) => s.byProject[projectId]);
  const setConfig = useProjectConfigStore((s) => s.setConfig);
  const markDirty = useSimulationStore((s) => s.markDirty);
  const ctxEntry = useWorkspaceContextStore((s) => s.byProject[projectId]);
  const briefContext = ctxEntry?.context ?? "";
  const scenarioDefinitions = ctxEntry?.scenarioDefinitions;

  const [editing, setEditing] = useState(false);
  // Insights leads — that's what Raksha wants users to see first.
  const [tab, setTab] = useState<RightTab>("insights");

  const handleApply = useCallback(
    (next: WizardConfig) => {
      setConfig(projectId, next);
      markDirty(projectId);
      setEditing(false);
      onResimulate();
    },
    [projectId, setConfig, markDirty, onResimulate]
  );

  return (
    <section
      className="flex min-h-0 flex-1 flex-col bg-[var(--site-surface)] font-sans"
      style={{ fontFamily: "var(--font-family-sans)" }}
    >
      <header className="flex shrink-0 items-center justify-between gap-[var(--space-2)] border-b border-[var(--site-border)] px-[var(--space-3)] pt-[var(--space-3)]">
        <div role="tablist" aria-label="Right panel sections" className="flex items-center gap-[var(--space-8)]">
          <TabButton
            id="insights"
            label="Insights"
            icon={BarChart3}
            active={tab === "insights"}
            onClick={() => setTab("insights")}
          />
          <TabButton
            id="configuration"
            label="Configuration"
            icon={Settings2}
            active={tab === "configuration"}
            onClick={() => setTab("configuration")}
          />
        </div>
        {onCollapse ? (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse configuration panel"
            className="grid h-7 w-7 place-items-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            <ChevronRight size={14} strokeWidth={1.75} />
          </button>
        ) : null}
      </header>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto focus:outline-none"
        tabIndex={0}
        role="region"
        aria-label="Right panel content"
      >
        {tab === "configuration" ? (
          config ? (
            <ConfigSummary config={config} />
          ) : (
            <div className="flex flex-1 items-center justify-center px-[var(--space-4)]">
              <p className={HINT}>Loading configuration…</p>
            </div>
          )
        ) : (
          <InsightsTab
            sim={sim}
            totalUsers={totalUsers}
            context={briefContext}
            scenarioDefinitions={scenarioDefinitions}
          />
        )}
      </div>

      {tab === "configuration" ? (
        <div className="shrink-0 border-t border-[var(--site-border)] px-[var(--space-4)] py-[var(--space-3)]">
          <button
            type="button"
            onClick={() => setEditing(true)}
            disabled={!config}
            className={[
              "inline-flex w-full items-center justify-center gap-[var(--space-2)]",
              "rounded-[var(--gn-btn-radius)] px-[var(--space-4)] py-[var(--space-3)]",
              "text-sm font-medium text-[var(--site-fg)]",
              "bg-[color-mix(in_oklab,_var(--color-light-violet)_55%,_var(--site-surface))]",
              "border border-[color-mix(in_oklab,_var(--color-light-violet)_70%,_transparent)]",
              "transition-colors hover:bg-[color-mix(in_oklab,_var(--color-light-violet)_70%,_var(--site-surface))]",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
            ].join(" ")}
          >
            <Settings2 size={14} strokeWidth={1.75} aria-hidden="true" />
            Manage Configuration
          </button>
        </div>
      ) : null}

      {footer ? (
        <footer className="shrink-0 border-t border-[var(--site-border)] p-[var(--space-3)]">
          {footer}
        </footer>
      ) : null}

      {config ? (
        <ConfigEditorModal
          isOpen={editing}
          onClose={() => setEditing(false)}
          initial={config}
          onApply={handleApply}
          isResimulating={isResimulating}
        />
      ) : null}
    </section>
  );
});
RightPanel.displayName = "RightPanel";

/* ─── Tab button ─────────────────────────────────────────────────── */

const TabButton = memo(function TabButton({
  id,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  id: string;
  label: string;
  icon: typeof Settings2;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={active}
      aria-controls={`panel-${id}`}
      onClick={onClick}
      className={[
        "relative inline-flex items-center gap-[var(--space-2)] py-[var(--space-2)] text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
        active
          ? "font-medium text-[var(--color-action-primary)]"
          : "text-[var(--site-fg-muted)] hover:text-[var(--site-fg)]",
      ].join(" ")}
    >
      <Icon
        size={14}
        strokeWidth={1.75}
        aria-hidden="true"
        className={active ? "text-[var(--color-action-primary)]" : ""}
      />
      {label}
      <span
        aria-hidden="true"
        className={[
          "absolute bottom-[-1px] start-0 h-[2px] w-full rounded-[var(--radius-pill)]",
          active ? "bg-[var(--color-action-primary)]" : "bg-transparent",
        ].join(" ")}
      />
    </button>
  );
});
TabButton.displayName = "TabButton";

/* ─── Insights tab — cumulative across all scenarios ──────────────── */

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

const InsightsTab = memo(function InsightsTab({
  sim,
  totalUsers,
  context,
  scenarioDefinitions,
}: {
  sim: ProjectSimulation;
  totalUsers: number;
  context: string;
  scenarioDefinitions?: Record<ScenarioTag, string>;
}) {
  const insights = buildCumulativeInsights(sim, totalUsers, context, scenarioDefinitions);
  const band = successRateBand(insights.successRate);
  return (
    <div
      id="panel-insights"
      role="tabpanel"
      aria-labelledby="tab-insights"
      className="flex flex-col gap-[var(--space-8)] px-[var(--space-4)] pb-[var(--space-5)] pt-[var(--space-8)]"
    >
      {/* Success rate card — bg colour driven by the band threshold. */}
      <section
        className="flex flex-col gap-[var(--space-2)] rounded-[var(--radius-lg)] p-[var(--space-4)]"
        style={{ backgroundColor: SUCCESS_BAND_BG[band] }}
      >
        <span className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
          Success rate
        </span>
        <div className="flex items-baseline gap-[var(--space-2)]">
          <span
            className="text-4xl font-medium leading-none"
            style={{ color: SUCCESS_BAND_FG[band] }}
          >
            {insights.successRate}%
          </span>
          <span className="text-sm text-[var(--site-fg-muted)]">
            of {insights.totalUsers.toLocaleString()} simulated users
          </span>
        </div>
      </section>

      {/* Plain-English funnel summary */}
      <section className="flex flex-col gap-[var(--space-3)]">
        <h3 className={SECTION_TITLE}>Summary</h3>
        <p className="text-sm leading-relaxed text-[var(--site-fg)]">{insights.summary}</p>
      </section>

      {/* Distribution across scenarios with one-line definitions */}
      <section className="flex flex-col gap-[var(--space-3)]">
        <h3 className={SECTION_TITLE}>Outcome distribution</h3>
        <ul className="flex flex-col gap-[var(--space-3)]">
          {insights.distribution.map(({ tag, percent, users }) => (
            <li
              key={tag}
              className="flex flex-col gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-3)]"
            >
              <div className="flex items-center justify-between gap-[var(--space-2)]">
                <span className="flex items-center gap-[var(--space-2)] text-sm font-medium text-[var(--site-fg)]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-[var(--radius-full)]"
                    style={{ backgroundColor: SCENARIO_TONE[tag] }}
                  />
                  {SCENARIO_LABEL[tag]}
                </span>
                <span className="text-sm font-medium text-[var(--site-fg)]">
                  {percent}% · {users.toLocaleString()} users
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-[var(--radius-pill)] bg-[var(--site-bg-muted)]"
              >
                <span
                  className="block h-full rounded-[var(--radius-pill)]"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: SCENARIO_TONE[tag],
                  }}
                />
              </div>
              <p className="text-xs leading-relaxed text-[var(--site-fg-muted)]">
                {insights.definitions[tag]}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Where users struggle — single cumulative view */}
      {insights.topFriction || insights.topDropoff ? (
        <section className="flex flex-col gap-[var(--space-3)]">
          <h3 className={SECTION_TITLE}>Where users struggle</h3>
          <ul className="flex flex-col gap-[var(--space-3)]">
            {insights.topFriction ? (
              <li className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-3)]">
                <AlertTriangle
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-[2px] shrink-0 text-[var(--node-color-friction)]"
                />
                <div className="flex min-w-0 flex-col gap-[var(--space-1)]">
                  <span className={SECTION_TITLE}>Top friction</span>
                  <span className="text-sm text-[var(--site-fg)]">
                    {insights.topFriction.label}
                  </span>
                </div>
              </li>
            ) : null}
            {insights.topDropoff ? (
              <li className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-3)]">
                <XCircle
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-[2px] shrink-0 text-[var(--node-color-dropoff)]"
                />
                <div className="flex min-w-0 flex-col gap-[var(--space-1)]">
                  <span className={SECTION_TITLE}>Largest drop-off</span>
                  <span className="text-sm text-[var(--site-fg)]">
                    {insights.topDropoff.label}
                  </span>
                </div>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {/* Recommendations — universal across scenarios */}
      <section className="flex flex-col gap-[var(--space-3)]">
        <h3 className="flex items-center gap-[var(--space-2)] text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
          <Lightbulb
            size={12}
            strokeWidth={2}
            aria-hidden="true"
            className="text-[var(--color-action-primary)]"
          />
          Recommendations
        </h3>
        <ol className="flex flex-col gap-[var(--space-3)]">
          {insights.recommendations.map((rec, i) => (
            <li
              key={i}
              className="flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-surface)] p-[var(--space-3)]"
            >
              <span
                aria-hidden="true"
                className="grid h-5 w-5 shrink-0 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-action-primary)_12%,_transparent)] text-xs font-medium text-[var(--color-action-primary)]"
              >
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed text-[var(--site-fg)]">{rec}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
});
InsightsTab.displayName = "InsightsTab";

/* ─── Read-only summary ──────────────────────────────────────────── */

interface SummaryRowProps {
  label: string;
  value: ReactNode;
}

const SummaryRow = memo(function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <div className="flex flex-col gap-[var(--space-1)] border-b border-[var(--site-border)] px-[var(--space-4)] py-[var(--space-3)]">
      <span className={SECTION_TITLE}>{label}</span>
      <div className={VALUE_TEXT}>{value}</div>
    </div>
  );
});
SummaryRow.displayName = "SummaryRow";

const ConfigSummary = memo(function ConfigSummary({ config }: { config: WizardConfig }) {
  const personasValue =
    config.personas.length === 0
      ? "—"
      : config.personas.length === PERSONA_PRESETS.length
        ? "All personas"
        : config.personas.join(", ");

  const ageGroupsValue =
    config.ageGroups.length === 0 ? "—" : config.ageGroups.join(", ");

  const regionsValue = config.global
    ? "Global"
    : config.regions.length === 0
      ? "—"
      : config.regions.join(", ");

  const intentValue = config.intent?.trim() ? config.intent : "—";

  return (
    <dl className="flex flex-col">
      <SummaryRow label="Device type" value={capitalize(config.deviceType)} />
      <SummaryRow
        label="Users"
        value={`${config.userCount.toLocaleString()} simulated`}
      />
      <SummaryRow label="Regions" value={regionsValue} />
      <SummaryRow label="Personas" value={personasValue} />
      <SummaryRow label="Age group" value={ageGroupsValue} />
      <SummaryRow label="Entry context" value={entryLabel(config.entryContext)} />
      <SummaryRow
        label="Primary intent"
        value={
          intentValue === "—" ? (
            <span className="text-[var(--site-fg-muted)]">—</span>
          ) : (
            <span className="whitespace-pre-wrap">{intentValue}</span>
          )
        }
      />
      <SummaryRow label="Traffic mix" value={capitalize(config.trafficMix ?? "mixed")} />
      <SummaryRow
        label="Accessibility-aware"
        value={config.accessibilityAware ? "Yes" : "No"}
      />
    </dl>
  );
});
ConfigSummary.displayName = "ConfigSummary";

/* ─── Editor modal ────────────────────────────────────────────────── */

interface ConfigEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initial: WizardConfig;
  onApply: (next: WizardConfig) => void;
  isResimulating: boolean;
}

const ConfigEditorModal = memo(function ConfigEditorModal({
  isOpen,
  onClose,
  initial,
  onApply,
  isResimulating,
}: ConfigEditorModalProps) {
  const [draft, setDraft] = useState<WizardConfig>(initial);

  // Re-snapshot when the modal opens so the diff baseline is always fresh.
  useEffect(() => {
    if (isOpen) setDraft(initial);
  }, [isOpen, initial]);

  const isDirty = useMemo(() => !configsEqual(draft, initial), [draft, initial]);

  const patch = useCallback(
    (partial: Partial<WizardConfig>) => setDraft((d) => ({ ...d, ...partial })),
    []
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title="Edit configuration">
      <Modal.Body>
        <div className="flex flex-col gap-[var(--space-6)] p-[var(--space-2)]">
          <DeviceField value={draft.deviceType} onChange={(v) => patch({ deviceType: v })} />
          <UserCountField value={draft.userCount} onChange={(v) => patch({ userCount: v })} />
          <RegionsField
            global={draft.global}
            regions={draft.regions}
            onChangeGlobal={(g) => patch({ global: g, regions: g ? [] : draft.regions })}
            onAddRegion={(r) => patch({ regions: [...draft.regions, r] })}
            onRemoveRegion={(r) => patch({ regions: draft.regions.filter((x) => x !== r) })}
          />
          <PersonasField value={draft.personas} onChange={(personas) => patch({ personas })} />
          <AgeGroupsField value={draft.ageGroups} onChange={(ageGroups) => patch({ ageGroups })} />
          <EntryContextField
            value={draft.entryContext}
            onChange={(v) => patch({ entryContext: v })}
          />
          <IntentField value={draft.intent ?? ""} onChange={(v) => patch({ intent: v })} />
          <TrafficMixField
            value={draft.trafficMix ?? "mixed"}
            onChange={(v) => patch({ trafficMix: v })}
          />
          <AccessibilityField
            value={draft.accessibilityAware}
            onChange={(v) => patch({ accessibilityAware: v })}
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <div className="flex w-full items-center justify-between gap-[var(--space-3)]">
          <span className={HINT} aria-live="polite">
            {isDirty
              ? "Unsaved changes — re-simulate to apply."
              : "No changes yet."}
          </span>
          <div className="flex items-center gap-[var(--space-2)]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--gn-btn-radius)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-[var(--site-fg)] transition-colors hover:bg-[var(--site-bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onApply(draft)}
              disabled={!isDirty || isResimulating}
              aria-busy={isResimulating}
              className="inline-flex items-center gap-[var(--space-2)] rounded-[var(--gn-btn-radius)] bg-[var(--color-action-primary)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-white transition-colors hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]"
            >
              <Sparkles
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className={isResimulating ? "animate-pulse" : ""}
              />
              {isResimulating ? "Simulating…" : "Re-simulate"}
            </button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
});
ConfigEditorModal.displayName = "ConfigEditorModal";

/* ─── Editable field components (used inside the modal) ──────────── */

const DeviceField = memo(function DeviceField({
  value,
  onChange,
}: {
  value: WizardConfig["deviceType"];
  onChange: (v: WizardConfig["deviceType"]) => void;
}) {
  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <span className={SECTION_TITLE}>Device type</span>
      <div role="radiogroup" aria-label="Device type" className="flex flex-wrap gap-[var(--space-2)]">
        {DEVICE_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt.value)}
              className={`${CHIP_BASE} ${selected ? CHIP_SELECTED : CHIP_UNSELECTED}`}
            >
              {selected ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : null}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
});
DeviceField.displayName = "DeviceField";

const UserCountField = memo(function UserCountField({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const sliderIndex = useMemo(() => {
    const i = USER_COUNT_STEPS.indexOf(value);
    if (i !== -1) return i;
    let closest = 0;
    let best = Infinity;
    USER_COUNT_STEPS.forEach((v, idx) => {
      const d = Math.abs(v - value);
      if (d < best) {
        best = d;
        closest = idx;
      }
    });
    return closest;
  }, [value]);

  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setText(String(value));
  }, [value, focused]);

  const commit = useCallback(
    (raw: string) => {
      const n = Math.max(1, Math.min(MAX_USERS, parseInt(raw.replace(/[^0-9]/g, ""), 10) || 0));
      if (n === 0) {
        setText(String(value));
        return;
      }
      onChange(n);
      setText(String(n));
    },
    [value, onChange]
  );

  return (
    <div className="flex flex-col gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-3)]">
      <div className="flex items-center justify-between gap-[var(--space-3)]">
        <span className={FIELD_LABEL}>Users</span>
        <div className="flex items-center gap-[var(--space-2)]">
          <Input
            type="text"
            inputMode="numeric"
            value={text}
            onChange={(e) => setText(e.target.value.replace(/[^0-9]/g, ""))}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              setFocused(false);
              commit(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit((e.target as HTMLInputElement).value);
              }
            }}
            aria-label="Number of users"
            className="w-[110px] text-end font-sans text-base font-medium text-[var(--color-action-primary)]"
          />
        </div>
      </div>
      <Slider
        min={0}
        max={USER_COUNT_STEPS.length - 1}
        step={1}
        value={sliderIndex}
        onChange={(idx) => onChange(USER_COUNT_STEPS[idx])}
        aria-label="Simulated user count"
      />
      <div className="flex justify-between text-xs text-[var(--site-fg-muted)]">
        <span>{formatUserCount(USER_COUNT_STEPS[0])}</span>
        <span>{formatUserCount(MAX_USERS)} max</span>
      </div>
    </div>
  );
});
UserCountField.displayName = "UserCountField";

const RegionsField = memo(function RegionsField({
  global,
  regions,
  onChangeGlobal,
  onAddRegion,
  onRemoveRegion,
}: {
  global: boolean;
  regions: string[];
  onChangeGlobal: (next: boolean) => void;
  onAddRegion: (region: string) => void;
  onRemoveRegion: (region: string) => void;
}) {
  const [query, setQuery] = useState("");

  const handleAdd = useCallback(() => {
    const value = query.trim();
    if (!value) return;
    if (regions.some((r) => r.toLowerCase() === value.toLowerCase())) {
      setQuery("");
      return;
    }
    onAddRegion(value);
    setQuery("");
  }, [query, regions, onAddRegion]);

  return (
    <fieldset className="flex flex-col gap-[var(--space-2)]">
      <div className="flex items-center justify-between gap-[var(--space-3)]">
        <legend className={SECTION_TITLE}>Regions</legend>
        <div className="inline-flex items-center gap-[var(--space-2)]">
          <span className="text-xs text-[var(--site-fg)]">Global</span>
          <Switch checked={global} onChange={onChangeGlobal} aria-label="Simulate globally" />
        </div>
      </div>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-[var(--space-3)] flex items-center text-[var(--site-fg-muted)]"
        >
          <Search size={14} strokeWidth={1.75} />
        </span>
        <Input
          type="search"
          placeholder="Add region (e.g. India)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          disabled={global}
          aria-label="Add a region"
          className="ps-[calc(var(--space-3)+18px)] text-sm"
        />
      </div>
      {!global && regions.length > 0 ? (
        <ul aria-label="Selected regions" className="flex flex-wrap gap-[var(--space-2)]">
          {regions.map((r) => (
            <li key={r}>
              <span className={`${CHIP_BASE} ${CHIP_SELECTED}`}>
                {r}
                <button
                  type="button"
                  aria-label={`Remove ${r}`}
                  onClick={() => onRemoveRegion(r)}
                  className="ms-[var(--space-1)] grid h-4 w-4 place-items-center rounded-[var(--radius-full)] hover:bg-[color-mix(in_oklab,_var(--color-action-primary)_20%,_transparent)]"
                >
                  <X size={10} strokeWidth={2} aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </fieldset>
  );
});
RegionsField.displayName = "RegionsField";

const PersonasField = memo(function PersonasField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const all = value.length === PERSONA_PRESETS.length;
  return (
    <fieldset className="flex flex-col gap-[var(--space-2)]">
      <legend className={SECTION_TITLE}>Personas</legend>
      <div role="group" aria-label="Persona selection" className="flex flex-wrap gap-[var(--space-2)]">
        <button
          type="button"
          role="checkbox"
          aria-checked={all}
          onClick={() => onChange(all ? [] : [...PERSONA_PRESETS])}
          className={`${CHIP_BASE} ${
            all
              ? "border-[var(--color-action-primary)] bg-[var(--color-action-primary)] text-white"
              : CHIP_SELECTED
          }`}
        >
          {all ? <Check size={12} strokeWidth={2} aria-hidden="true" className="text-white" /> : null}
          All
        </button>
        {PERSONA_PRESETS.map((persona) => {
          const selected = value.includes(persona);
          return (
            <button
              key={persona}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() =>
                onChange(selected ? value.filter((x) => x !== persona) : [...value, persona])
              }
              className={`${CHIP_BASE} ${selected ? CHIP_SELECTED : CHIP_UNSELECTED}`}
            >
              {selected ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : null}
              {persona}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
});
PersonasField.displayName = "PersonasField";

const AgeGroupsField = memo(function AgeGroupsField({
  value,
  onChange,
}: {
  value: AgeGroup[];
  onChange: (next: AgeGroup[]) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-[var(--space-2)]">
      <legend className={SECTION_TITLE}>Age group</legend>
      <div role="group" aria-label="Age group selection" className="flex flex-wrap gap-[var(--space-2)]">
        {AGE_GROUP_PRESETS.map((g) => {
          const selected = value.includes(g);
          return (
            <button
              key={g}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => onChange(selected ? value.filter((x) => x !== g) : [...value, g])}
              className={`${CHIP_BASE} ${selected ? CHIP_SELECTED : CHIP_UNSELECTED}`}
            >
              {selected ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : null}
              {g}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
});
AgeGroupsField.displayName = "AgeGroupsField";

const EntryContextField = memo(function EntryContextField({
  value,
  onChange,
}: {
  value: EntryContext;
  onChange: (v: EntryContext) => void;
}) {
  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <label htmlFor="config-entry-context" className={SECTION_TITLE}>
        Entry context
      </label>
      <select
        id="config-entry-context"
        value={value}
        onChange={(e) => onChange(e.target.value as EntryContext)}
        className="w-full rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-2)] text-sm text-[var(--site-fg)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
      >
        {ENTRY_CONTEXT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
});
EntryContextField.displayName = "EntryContextField";

const IntentField = memo(function IntentField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <label htmlFor="config-intent" className={SECTION_TITLE}>
        Primary intent
      </label>
      <Textarea
        id="config-intent"
        rows={3}
        resize="vertical"
        placeholder="What are users trying to accomplish?"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
});
IntentField.displayName = "IntentField";

const TrafficMixField = memo(function TrafficMixField({
  value,
  onChange,
}: {
  value: NonNullable<WizardConfig["trafficMix"]>;
  onChange: (v: NonNullable<WizardConfig["trafficMix"]>) => void;
}) {
  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <span className={SECTION_TITLE}>Traffic mix</span>
      <div role="radiogroup" aria-label="Traffic mix" className="flex flex-wrap gap-[var(--space-2)]">
        {TRAFFIC_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt.value)}
              className={`${CHIP_BASE} ${selected ? CHIP_SELECTED : CHIP_UNSELECTED}`}
            >
              {selected ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : null}
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
});
TrafficMixField.displayName = "TrafficMixField";

const AccessibilityField = memo(function AccessibilityField({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-[var(--space-3)]">
      <span className="flex flex-col gap-[var(--space-1)]">
        <span className={FIELD_LABEL}>Accessibility-aware</span>
        <span className={HINT}>
          Include screen-reader and keyboard-only users in the simulation.
        </span>
      </span>
      <Switch
        checked={value}
        onChange={onChange}
        aria-label="Accessibility-aware simulation"
      />
    </div>
  );
});
AccessibilityField.displayName = "AccessibilityField";
