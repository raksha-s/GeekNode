import { memo, forwardRef, useCallback } from "react";
import { Check, Globe2 } from "lucide-react";
import { Switch } from "@/components/atoms/Switch/Switch";
import type { RegionMultiSelectProps } from "./RegionMultiSelect.types";

const CHIP_BASE = [
  "inline-flex items-center gap-[var(--space-2)]",
  "rounded-[var(--radius-full)] border",
  "px-[var(--space-3)] py-[var(--space-1)]",
  "text-[var(--text-sm)] transition-colors outline-none",
  "focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
].join(" ");

export const RegionMultiSelect = memo(
  forwardRef<HTMLFieldSetElement, RegionMultiSelectProps>(function RegionMultiSelect(
    { options, value, onChange, global, onGlobalChange, legend, hint, className },
    ref
  ) {
    const toggle = useCallback(
      (region: string) => {
        if (global) return;
        const has = value.includes(region);
        onChange(has ? value.filter((r) => r !== region) : [...value, region]);
      },
      [global, value, onChange]
    );

    return (
      <fieldset ref={ref} className={className}>
        {legend ? (
          <legend className="mb-[var(--space-2)] text-[var(--text-sm)] font-medium text-[var(--site-fg)]">
            {legend}
          </legend>
        ) : null}

        <div className="mb-[var(--space-3)] flex items-center justify-between gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-3)] py-[var(--space-2)]">
          <span className="flex items-center gap-[var(--space-2)] text-[var(--text-sm)] text-[var(--site-fg)]">
            <Globe2
              size={16}
              strokeWidth={1.75}
              className="text-[var(--color-action-primary)]"
              aria-hidden="true"
            />
            Global (all regions)
          </span>
          <Switch
            checked={global}
            onChange={(checked) => onGlobalChange(checked)}
            aria-label="Include all regions"
          />
        </div>

        <div
          role="group"
          aria-label="Region selection"
          aria-disabled={global}
          className="flex flex-wrap gap-[var(--space-2)]"
        >
          {options.map((region) => {
            const selected = !global && value.includes(region);
            const tone = selected
              ? "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_10%,_transparent)] text-[var(--color-action-primary)]"
              : "border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-fg)] hover:border-[var(--color-action-primary)]";
            return (
              <button
                key={region}
                type="button"
                role="checkbox"
                aria-checked={selected}
                aria-disabled={global}
                disabled={global}
                onClick={() => toggle(region)}
                className={`${CHIP_BASE} ${tone} ${global ? "opacity-50" : ""}`}
              >
                {selected ? (
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                ) : null}
                {region}
              </button>
            );
          })}
        </div>

        {hint ? (
          <p className="mt-[var(--space-2)] text-[var(--text-xs)] text-[var(--site-fg-muted)]">
            {hint}
          </p>
        ) : null}
      </fieldset>
    );
  })
);
RegionMultiSelect.displayName = "RegionMultiSelect";
