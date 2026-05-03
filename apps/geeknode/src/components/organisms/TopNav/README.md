# TopNav

Sticky product header above every page. Contains mobile menu toggle (<md), global search, theme toggle, profile icon, and the primary "Create project" CTA.

Search can be controlled (`searchValue` + `onSearchChange`) or uncontrolled.

## Usage

```tsx
import { TopNav } from "@/components/organisms/TopNav/TopNav";

<TopNav
  onCreateProject={() => router.navigate({ to: "/new/context" })}
  onMobileMenuToggle={() => setMobileOpen((v) => !v)}
/>
```

## Accessibility

- Search input has `aria-label="Global search"`.
- Mobile menu IconButton exposes a visible accessible label.
- Primary CTA pairs icon + text (icon is `aria-hidden`).
