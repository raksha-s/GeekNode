export interface RegionMultiSelectProps {
  /** Full catalog of selectable regions (preset list). */
  options: readonly string[];
  /** Currently selected regions. Ignored while `global` is true. */
  value: readonly string[];
  /** Fires whenever the selected regions change. */
  onChange: (next: string[]) => void;
  /** When true, all regions are implied and individual toggles are disabled. */
  global: boolean;
  /** Fires when the global toggle flips. */
  onGlobalChange: (global: boolean) => void;
  /** Optional legend rendered as a `<legend>` for the fieldset. */
  legend?: string;
  /** Optional helper text below the group. */
  hint?: string;
  className?: string;
}
