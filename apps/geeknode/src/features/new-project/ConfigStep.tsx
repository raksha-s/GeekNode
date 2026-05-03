import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, X, Search } from "lucide-react";
import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";
import { Slider } from "@/components/atoms/Slider/Slider";
import { Textarea } from "@/components/atoms/Textarea/Textarea";
import { Input } from "@/components/atoms/Input/Input";
import { Switch } from "@/components/atoms/Switch/Switch";
import { Accordion } from "@/components/molecules/Accordion/Accordion";
import {
  useWizardStore,
  PERSONA_PRESETS,
  USER_COUNT_STEPS,
  AGE_GROUP_PRESETS,
  ENTRY_CONTEXT_OPTIONS,
  type AgeGroup,
  type EntryContext,
} from "@/stores/wizard";
import { WizardLayout } from "./WizardLayout";

const DEVICE_OPTIONS = [
  { value: "mobile", label: "Mobile" },
  { value: "tablet", label: "Tablet" },
  { value: "desktop", label: "Desktop" },
];

const TRAFFIC_OPTIONS = [
  { value: "organic", label: "Organic" },
  { value: "paid", label: "Paid" },
  { value: "mixed", label: "Mixed" },
];

const CHIP_BASE = [
  "inline-flex items-center gap-[var(--space-2)]",
  "rounded-[var(--radius-full)] border px-[var(--space-3)] py-[var(--space-1)]",
  "text-[var(--text-sm)] transition-colors outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
].join(" ");

const SECTION_LABEL = "text-[var(--text-sm)] font-medium text-[var(--site-fg)]";
const HINT_TEXT = "text-[13px] text-[var(--site-fg-muted)] opacity-70";

const MAX_USERS = 100_000;

function formatUserCount(n: number): string {
  if (n >= 1000) return `${Math.round(n / 1000).toLocaleString()}K`;
  return n.toLocaleString();
}

export const ConfigStep = memo(function ConfigStep() {
  const navigate = useNavigate();
  const config = useWizardStore((s) => s.config);
  const setConfig = useWizardStore((s) => s.setConfig);

  const sliderIndex = useMemo(() => {
    const i = USER_COUNT_STEPS.indexOf(config.userCount);
    if (i !== -1) return i;
    let closest = 0;
    let best = Infinity;
    USER_COUNT_STEPS.forEach((v, idx) => {
      const d = Math.abs(v - config.userCount);
      if (d < best) {
        best = d;
        closest = idx;
      }
    });
    return closest;
  }, [config.userCount]);

  const handleUserSlider = useCallback(
    (idx: number) => setConfig({ userCount: USER_COUNT_STEPS[idx] }),
    [setConfig]
  );

  const [userCountText, setUserCountText] = useState<string>(String(config.userCount));
  const [userCountFocused, setUserCountFocused] = useState(false);
  useEffect(() => {
    if (!userCountFocused) setUserCountText(String(config.userCount));
  }, [config.userCount, userCountFocused]);
  const commitUserCountText = useCallback(
    (raw: string) => {
      const n = Math.max(1, Math.min(MAX_USERS, parseInt(raw.replace(/[^0-9]/g, ""), 10) || 0));
      if (n === 0) {
        setUserCountText(String(config.userCount));
        return;
      }
      setConfig({ userCount: n });
      setUserCountText(String(n));
    },
    [config.userCount, setConfig]
  );

  const togglePersona = useCallback(
    (p: string) => {
      const has = config.personas.includes(p);
      setConfig({
        personas: has ? config.personas.filter((x) => x !== p) : [...config.personas, p],
      });
    },
    [config.personas, setConfig]
  );

  const allPersonasSelected = config.personas.length === PERSONA_PRESETS.length;
  const toggleAllPersonas = useCallback(() => {
    setConfig({ personas: allPersonasSelected ? [] : [...PERSONA_PRESETS] });
  }, [allPersonasSelected, setConfig]);

  const toggleAgeGroup = useCallback(
    (g: AgeGroup) => {
      const has = config.ageGroups.includes(g);
      setConfig({
        ageGroups: has ? config.ageGroups.filter((x) => x !== g) : [...config.ageGroups, g],
      });
    },
    [config.ageGroups, setConfig]
  );

  const [regionQuery, setRegionQuery] = useState("");
  const addRegion = useCallback(
    (raw: string) => {
      const value = raw.trim();
      if (!value) return;
      if (config.regions.some((r) => r.toLowerCase() === value.toLowerCase())) return;
      setConfig({ regions: [...config.regions, value] });
      setRegionQuery("");
    },
    [config.regions, setConfig]
  );
  const removeRegion = useCallback(
    (r: string) => setConfig({ regions: config.regions.filter((x) => x !== r) }),
    [config.regions, setConfig]
  );

  const canContinue = config.personas.length > 0 && config.ageGroups.length > 0;

  const advancedItems = useMemo(
    () => [
      {
        id: "advanced",
        title: "Advanced options",
        content: (
          <div className="flex flex-col gap-[var(--space-6)]">
            <div className="flex flex-col gap-[var(--space-2)]">
              <label htmlFor="wizard-entry" className={SECTION_LABEL}>
                Entry context
              </label>
              <p className={HINT_TEXT}>Where users land when the simulation begins.</p>
              <select
                id="wizard-entry"
                value={config.entryContext}
                onChange={(e) => setConfig({ entryContext: e.target.value as EntryContext })}
                className="w-full rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-2)] text-[var(--text-sm)] text-[var(--site-fg)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
              >
                {ENTRY_CONTEXT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-[var(--space-2)]">
              <label htmlFor="wizard-intent" className={SECTION_LABEL}>
                Primary intent
              </label>
              <Textarea
                id="wizard-intent"
                rows={3}
                placeholder="What are users mostly trying to accomplish? e.g. Complete a checkout, find a product, sign up…"
                value={config.intent ?? ""}
                onChange={(e) => setConfig({ intent: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-[var(--space-3)]">
              <span className={SECTION_LABEL}>Traffic mix</span>
              <div
                role="radiogroup"
                aria-label="Traffic mix"
                className="flex flex-wrap gap-x-[var(--space-8)] gap-y-[var(--space-2)]"
              >
                {TRAFFIC_OPTIONS.map((opt) => {
                  const selected = (config.trafficMix ?? "mixed") === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className="inline-flex cursor-pointer items-center gap-[var(--space-2)] text-[var(--text-sm)] text-[var(--site-fg)]"
                    >
                      <input
                        type="radio"
                        name="traffic-mix"
                        value={opt.value}
                        checked={selected}
                        onChange={() =>
                          setConfig({ trafficMix: opt.value as "organic" | "paid" | "mixed" })
                        }
                        className="h-4 w-4 cursor-pointer accent-[var(--color-action-primary)]"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-[var(--space-3)]">
              <span className="flex flex-col">
                <span className={SECTION_LABEL}>Accessibility-aware</span>
                <span className={HINT_TEXT}>
                  Include users relying on screen readers and keyboard nav.
                </span>
              </span>
              <Switch
                checked={config.accessibilityAware}
                onChange={(checked) => setConfig({ accessibilityAware: checked })}
                aria-label="Accessibility-aware simulation"
              />
            </div>
          </div>
        ),
      },
    ],
    [config.intent, config.trafficMix, config.accessibilityAware, config.entryContext, setConfig]
  );

  const onNext = useCallback(() => navigate({ to: "/new/running" }), [navigate]);
  const onBack = useCallback(() => navigate({ to: "/new/context" }), [navigate]);

  return (
    <WizardLayout
      currentStep={1}
      onBack={onBack}
      onNext={onNext}
      nextLabel="Run simulation"
      nextDisabled={!canContinue}
    >
      <div className="flex flex-col gap-[var(--space-8)] rounded-[var(--radius-lg)] border border-[var(--site-border)] bg-[var(--site-surface)] p-[var(--space-8)] shadow-[var(--shadow-md)] md:p-[var(--space-10)]">
        <div className="flex flex-col gap-[var(--space-1)]">
          <h1 className="font-display text-[2rem] leading-[1.15] tracking-tight text-[var(--site-fg)] md:text-[2.25rem]">
            Custom Settings
          </h1>
        </div>

        {/* Device type — borderless, with breathing room between options */}
        <div className="flex flex-col gap-[var(--space-3)]">
          <span className={SECTION_LABEL}>Device type</span>
          <div
            role="radiogroup"
            aria-label="Device type"
            className="flex flex-wrap gap-x-[var(--space-8)] gap-y-[var(--space-2)]"
          >
            {DEVICE_OPTIONS.map((opt) => {
              const selected = config.deviceType === opt.value;
              return (
                <label
                  key={opt.value}
                  className="inline-flex cursor-pointer items-center gap-[var(--space-2)] text-[var(--text-sm)] text-[var(--site-fg)]"
                >
                  <input
                    type="radio"
                    name="device-type"
                    value={opt.value}
                    checked={selected}
                    onChange={() =>
                      setConfig({ deviceType: opt.value as "mobile" | "tablet" | "desktop" })
                    }
                    className="h-4 w-4 cursor-pointer accent-[var(--color-action-primary)]"
                  />
                  {opt.label}
                </label>
              );
            })}
          </div>
        </div>

        {/* Number of users — slider + editable input */}
        <div className="flex flex-col gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] p-[var(--space-4)]">
          <div className="flex items-center justify-between gap-[var(--space-3)]">
            <span className={SECTION_LABEL}>Number of users</span>
            <div className="flex items-center gap-[var(--space-2)]">
              <Input
                type="text"
                inputMode="numeric"
                value={userCountText}
                onChange={(e) => setUserCountText(e.target.value.replace(/[^0-9]/g, ""))}
                onFocus={() => setUserCountFocused(true)}
                onBlur={(e) => {
                  setUserCountFocused(false);
                  commitUserCountText(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitUserCountText((e.target as HTMLInputElement).value);
                  }
                }}
                aria-label="Number of users"
                className="w-[110px] text-end font-display text-[var(--text-xl)] text-[var(--color-action-primary)]"
              />
              <span className="text-[var(--text-xs)] text-[var(--site-fg-muted)]">users</span>
            </div>
          </div>
          <Slider
            min={0}
            max={USER_COUNT_STEPS.length - 1}
            step={1}
            value={sliderIndex}
            onChange={handleUserSlider}
            aria-label="Simulated user count"
          />
          <div className="flex justify-between text-[13px] text-[var(--site-fg-muted)] opacity-70">
            <span>{formatUserCount(USER_COUNT_STEPS[0])}</span>
            <span>{formatUserCount(MAX_USERS)} max</span>
          </div>
        </div>

        {/* Regions — header with inline Global toggle */}
        <fieldset className="flex flex-col gap-[var(--space-3)]">
          <div className="flex items-center justify-between gap-[var(--space-3)]">
            <legend className={SECTION_LABEL}>Regions</legend>
            <div className="inline-flex items-center gap-[var(--space-2)]">
              <span className="text-[var(--text-sm)] text-[var(--site-fg)]">Global</span>
              <Switch
                checked={config.global}
                onChange={(checked) =>
                  setConfig({ global: checked, regions: checked ? [] : config.regions })
                }
                aria-label="Simulate globally"
              />
            </div>
          </div>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-[var(--space-3)] flex items-center text-[var(--site-fg-muted)]"
            >
              <Search size={16} strokeWidth={1.75} />
            </span>
            <Input
              type="search"
              placeholder="Search and add a region (e.g. India, Brazil)…"
              value={regionQuery}
              onChange={(e) => setRegionQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addRegion(regionQuery);
                }
              }}
              disabled={config.global}
              aria-label="Search and add a region"
              className="ps-[calc(var(--space-3)+20px)]"
            />
          </div>
          {!config.global && config.regions.length > 0 ? (
            <ul
              role="list"
              aria-label="Selected regions"
              className="flex flex-wrap gap-[var(--space-2)]"
            >
              {config.regions.map((r) => (
                <li key={r}>
                  <span
                    className={`${CHIP_BASE} border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)] text-[var(--color-action-primary)]`}
                  >
                    {r}
                    <button
                      type="button"
                      aria-label={`Remove ${r}`}
                      onClick={() => removeRegion(r)}
                      className="ms-[var(--space-1)] grid h-4 w-4 place-items-center rounded-[var(--radius-full)] hover:bg-[color-mix(in_oklab,_var(--color-action-primary)_20%,_transparent)]"
                    >
                      <X size={12} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </fieldset>

        {/* Personas */}
        <fieldset>
          <legend className={`mb-[var(--space-2)] ${SECTION_LABEL}`}>Personas</legend>
          <div
            role="group"
            aria-label="Persona selection"
            className="flex flex-wrap gap-[var(--space-2)]"
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={allPersonasSelected}
              onClick={toggleAllPersonas}
              className={`${CHIP_BASE} ${
                allPersonasSelected
                  ? "border-[var(--color-action-primary)] bg-[var(--color-action-primary)] text-white"
                  : "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_8%,_transparent)] text-[var(--color-action-primary)] hover:bg-[color-mix(in_oklab,_var(--color-action-primary)_14%,_transparent)]"
              }`}
            >
              {allPersonasSelected ? (
                <Check size={14} strokeWidth={2} aria-hidden="true" className="text-white" />
              ) : null}
              All
            </button>
            {PERSONA_PRESETS.map((persona) => {
              const selected = config.personas.includes(persona);
              const tone = selected
                ? "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)] text-[var(--color-action-primary)]"
                : "border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-fg)] hover:border-[var(--color-action-primary)]";
              return (
                <button
                  key={persona}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => togglePersona(persona)}
                  className={`${CHIP_BASE} ${tone}`}
                >
                  {selected ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : null}
                  {persona}
                </button>
              );
            })}
          </div>
          {config.personas.length === 0 ? (
            <p className={`mt-[var(--space-2)] ${HINT_TEXT}`}>
              Pick at least one persona to continue.
            </p>
          ) : null}
        </fieldset>

        {/* Age Group */}
        <fieldset>
          <legend className={`mb-[var(--space-2)] ${SECTION_LABEL}`}>Age group</legend>
          <div
            role="group"
            aria-label="Age group selection"
            className="flex flex-wrap gap-[var(--space-2)]"
          >
            {AGE_GROUP_PRESETS.map((group) => {
              const selected = config.ageGroups.includes(group);
              const tone = selected
                ? "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)] text-[var(--color-action-primary)]"
                : "border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-fg)] hover:border-[var(--color-action-primary)]";
              return (
                <button
                  key={group}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => toggleAgeGroup(group)}
                  className={`${CHIP_BASE} ${tone}`}
                >
                  {selected ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : null}
                  {group}
                </button>
              );
            })}
          </div>
          {config.ageGroups.length === 0 ? (
            <p className={`mt-[var(--space-2)] ${HINT_TEXT}`}>
              Pick at least one age group to continue.
            </p>
          ) : null}
        </fieldset>

        <Accordion items={advancedItems} mode="single" variant="bordered" />
      </div>
    </WizardLayout>
  );
});
