export interface TopNavProps {
  /** Current search value (controlled). Omit for uncontrolled. */
  readonly searchValue?: string;
  readonly onSearchChange?: (value: string) => void;
  /** Called when the "Create Project" CTA is activated. */
  readonly onCreateProject?: () => void;
  /** Called when the mobile menu button is activated. */
  readonly onMobileMenuToggle?: () => void;
  /** Extra classes on the outer `<header>`. */
  readonly className?: string;
}
