export interface ThemeToggleProps {
  /** Accessible label announced by screen readers. Swapped on theme change so the control always describes its *next* action. */
  labelToLight?: string;
  labelToDark?: string;
  className?: string;
}
