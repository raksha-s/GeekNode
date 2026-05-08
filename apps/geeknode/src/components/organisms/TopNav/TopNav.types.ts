export interface TopNavProps {
  /** Current search value (controlled). Omit for uncontrolled. */
  readonly searchValue?: string;
  readonly onSearchChange?: (value: string) => void;
  /** Called when the "Create Project" CTA is activated. */
  readonly onCreateProject?: () => void;
  /** Hide the "Create Project" CTA. Used on the dashboard empty state where
   *  a primary centered CTA already exists. */
  readonly hideCreateButton?: boolean;
  /** Extra classes on the outer `<header>`. */
  readonly className?: string;
}
