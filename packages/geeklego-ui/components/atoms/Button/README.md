# Button

**Level:** Atom (L1)
**Dependencies:** None

## Description

A versatile button atom with six visual variants, five sizes, loading/disabled states, and optional leading/trailing icons. Each variant uses a fundamentally different visual strategy ��� filled with shadow (primary, destructive), filled muted with border reveal on hover (secondary), transparent with visible border (outline), invisible until hover (ghost), and inline text (link). Fully token-driven with automatic light and dark theme support.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link'` | `'primary'` | Visual style |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Height and typography scale |
| `isLoading` | `boolean` | `false` | Shows spinner, preserves dimensions, disables interaction |
| `leftIcon` | `ReactNode` | ��� | Icon rendered before the label |
| `rightIcon` | `ReactNode` | ��� | Icon rendered after the label |
| `iconOnly` | `boolean` | `false` | Square button; hides label visually, uses it as `aria-label` |
| `children` | `ReactNode` | ��� | Button label (required; used as `aria-label` when `iconOnly`) |
| `disabled` | `boolean` | `false` | Disables interaction |
| `className` | `string` | ��� | Additional CSS classes |

## Tokens Used

| Token | Resolves to | Used for |
|---|---|---|
| `--button-radius` | `--radius-component-md` | Border radius |
| `--button-gap` | `--spacing-component-xs` | Gap between icon and label |
| `--button-primary-bg` | `--color-action-primary` | Primary background |
| `--button-primary-bg-hover` | `--color-action-primary-hover` | Primary hover background |
| `--button-primary-bg-active` | `--color-action-primary-active` | Primary active background |
| `--button-primary-text` | `--color-text-inverse` | Primary text color |
| `--button-primary-shadow` | `--shadow-sm` | Primary resting shadow |
| `--button-primary-shadow-hover` | `--shadow-md` | Primary hover shadow lift |
| `--button-secondary-bg` | `--color-action-secondary` | Secondary background |
| `--button-secondary-bg-hover` | `--color-action-secondary-hover` | Secondary hover background |
| `--button-secondary-bg-active` | `--color-action-secondary-active` | Secondary active background |
| `--button-secondary-text` | `--color-text-primary` | Secondary text color |
| `--button-secondary-border` | `transparent` | Secondary resting border |
| `--button-secondary-border-hover` | `--color-border-default` | Secondary hover border (appears on hover) |
| `--button-outline-bg` | `transparent` | Outline background |
| `--button-outline-bg-hover` | `--color-state-selected` | Outline hover background |
| `--button-outline-bg-active` | `--color-state-highlight` | Outline active background |
| `--button-outline-text` | `--color-text-primary` | Outline text color |
| `--button-outline-border` | `--color-border-default` | Outline resting border |
| `--button-outline-border-hover` | `--color-action-primary` | Outline hover border |
| `--button-ghost-bg` | `transparent` | Ghost background |
| `--button-ghost-bg-hover` | `--color-action-secondary` | Ghost hover background |
| `--button-ghost-bg-active` | `--color-action-secondary-hover` | Ghost active background |
| `--button-ghost-text` | `--color-text-primary` | Ghost resting text color |
| `--button-ghost-text-hover` | `--color-text-primary` | Ghost hover text color |
| `--button-destructive-bg` | `--color-action-destructive` | Destructive background |
| `--button-destructive-bg-hover` | `--color-action-destructive-hover` | Destructive hover background |
| `--button-destructive-bg-active` | `--color-action-destructive-active` | Destructive active background |
| `--button-destructive-text` | `--color-text-inverse` | Destructive text color |
| `--button-destructive-shadow` | `--shadow-sm` | Destructive resting shadow |
| `--button-destructive-shadow-hover` | `--shadow-md` | Destructive hover shadow lift |
| `--button-link-text` | `--color-action-primary` | Link text color |
| `--button-link-text-hover` | `--color-action-primary-hover` | Link hover text color |
| `--button-link-text-active` | `--color-action-primary-active` | Link active text color |
| `--button-bg-disabled` | `--color-action-disabled` | Disabled background |
| `--button-text-disabled` | `--color-text-disabled` | Disabled text color |
| `--button-border-disabled` | `transparent` | Disabled border |
| `--button-height-{xs..xl}` | `--size-component-{xs..xl}` | Height per size |
| `--button-px-{xs..xl}` | `--spacing-component-{sm..xl}` | Horizontal padding per size |

## Variants

| Variant | Visual Strategy | Description |
|---|---|---|
| `primary` | Filled bg + resting shadow; shadow lifts on hover | High-emphasis main action ��� demands attention |
| `secondary` | Filled muted bg; border appears on hover | Supports primary without competing |
| `outline` | Transparent bg + visible border; bg fills on hover | Visible but lightweight — secondary emphasis |
| `ghost` | Fully transparent; bg + primary text appear on hover | Hides until needed — tertiary emphasis |
| `destructive` | Filled error bg + resting shadow; shadow lifts on hover | Signals danger ��� impossible to miss |
| `link` | No bg, no border; underline appears on hover | Inline text action ��� blends with prose |

## Sizes

| Size | Height | Typography |
|---|---|---|
| `xs` | 24px (`--size-component-xs`) | `.text-button-xs` |
| `sm` | 32px (`--size-component-sm`) | `.text-button-sm` |
| `md` | 40px (`--size-component-md`) | `.text-button-md` |
| `lg` | 48px (`--size-component-lg`) | `.text-button-lg` |
| `xl` | 56px (`--size-component-xl`) | `.text-button-xl` |

## States

| State | Behaviour |
|---|---|
| Default | Resting appearance. Primary/destructive have shadow. |
| Hover | Background shifts. Shadow lifts (primary/destructive). Border appears (secondary). Text shifts to primary colour (ghost). Two properties always change. |
| Focus-visible | Focus ring appears via `.focus-ring`. No other change. |
| Active/pressed | Background darkens beyond hover. Shadow flattens (primary/destructive). |
| Disabled | Muted bg + text. No shadow. No hover/active. `cursor-not-allowed`. |
| Loading | Centered spinner via absolute positioning. Invisible ghost content preserves dimensions exactly ��� no layout shift. `aria-busy="true"`. |

## Accessibility

- Semantic `<button>` element
- `aria-disabled` set when disabled or loading (omitted when false)
- `aria-busy` set when loading (omitted when false)
- `aria-label` automatically set from `children` string when `iconOnly` is true
- `focus-visible:focus-ring` for keyboard navigation
- Icon slots and spinner include `aria-hidden="true"`
- Hidden label in icon-only mode uses `<span className="sr-only">` as additional fallback
- Touch targets meet 44��44px minimum at `md` size and above

### Keyboard Interaction

| Key | Action |
|---|---|
| Tab | Moves focus to the button |
| Enter | Activates the button |
| Space | Activates the button |

## Usage

```tsx
import { Button } from '../../atoms/Button/Button';
import { Plus, ArrowRight, Trash2, Settings } from 'lucide-react';

// Standard
<Button variant="primary" size="md">Save changes</Button>

// With icon
<Button variant="outline" size="sm" leftIcon={<Plus size="var(--size-icon-sm)" />}>
  Add item
</Button>

// Icon only ��� children provides the accessible label
<Button variant="ghost" size="md" iconOnly leftIcon={<Settings size="var(--size-icon-md)" />}>
  Settings
</Button>

// Destructive
<Button variant="destructive" leftIcon={<Trash2 size="var(--size-icon-md)" />}>
  Delete account
</Button>

// Loading ��� preserves dimensions
<Button variant="primary" isLoading>Saving���</Button>

// Continue with right icon
<Button variant="secondary" rightIcon={<ArrowRight size="var(--size-icon-md)" />}>
  Continue
</Button>
```