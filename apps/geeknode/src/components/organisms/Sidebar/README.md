# Sidebar

Primary navigation rail. Desktop: sticky 240px column. Mobile (<md): hidden drawer toggled by `mobileOpen`, dismissed via backdrop click or Escape.

Active state is derived from the current route via TanStack Router's `useRouterState`. Exact match for `/`; prefix match for deeper routes.

## Usage

```tsx
import { Sidebar } from "@/components/organisms/Sidebar/Sidebar";
import { FolderKanban, Bookmark, Clock, Trash2 } from "lucide-react";

<Sidebar
  items={[
    { id: "projects", label: "Projects", to: "/", icon: FolderKanban },
    { id: "bookmarked", label: "Bookmarked", to: "/bookmarked", icon: Bookmark },
    { id: "recent", label: "Recent Activity", to: "/recent", icon: Clock },
    { id: "trash", label: "Trash", to: "/trash", icon: Trash2 },
  ]}
/>
```

## Accessibility

- `<aside aria-label="Primary">` wraps the rail.
- Active item is marked with `aria-current="page"`.
- Each link has visible focus (ring on `:focus-visible`).
- Escape closes the mobile drawer when open.
