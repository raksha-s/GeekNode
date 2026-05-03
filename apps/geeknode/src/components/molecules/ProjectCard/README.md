# ProjectCard

Compact card representing a single GeekNode project on the dashboard.

## Anatomy

- **Thumbnail** — themed dot-grid background with display-italic initials placeholder. Acts as the primary "open" affordance (full-area button).
- **Bookmark toggle** — pill-button overlaid top-end, `aria-pressed` reflects state.
- **Title** — single-line truncate, `text-base` medium weight.
- **Metadata row** — relative `lastModified` timestamp + optional scenario `Badge`.
- **Action menu** — `MoreHorizontal` trigger opens a `DropdownMenu` of `actions` (Rename, Duplicate, Delete, etc.). Click bubbling is stopped so menu interactions don't trigger `onOpen`.

## Props

| Prop | Type | Notes |
|---|---|---|
| `project` | `Project` | From `useProjectsStore`. |
| `onOpen` | `(id) => void` | Fired by thumbnail click + Enter/Space. |
| `onToggleBookmark` | `(id) => void` | Fired by bookmark toggle. |
| `actions` | `ProjectCardAction[]` | Rendered as DropdownMenu items. `destructive` styles in danger color. |

## Tokens used

- Surface: `--site-surface`, `--site-bg-muted`
- Foreground: `--site-fg`, `--site-fg-muted`
- Border / shadow: `--site-border`, `--shadow-sm`, `--shadow-md`
- Action: `--color-action-primary`
- Spacing: `--space-1` … `--space-4`
- Radius: `--radius-md`, `--radius-lg`, `--radius-full`
- Type: `--text-xs`, `--text-base`, `--text-4xl`, `font-display`

## Accessibility

- Thumbnail is a `<button>` with `aria-label="Open project {name}"`.
- Bookmark toggle exposes `aria-pressed`.
- Menu trigger has descriptive `aria-label`.
- All interactive elements show a visible focus ring via `--color-action-primary`.
