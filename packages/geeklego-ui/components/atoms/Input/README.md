# Input

Single-line text input atom for the Geeklego design system. Provides four visual variants, three sizes, full WCAG 2.2 AA accessibility, icon slots, and loading/error states. Designed to be composed with the `Label` atom and future `FormField` molecule.

---

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'default' \| 'filled' \| 'flushed' \| 'unstyled'` | `'default'` | Visual style. Each uses a fundamentally different strategy ��� not just color shifts. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height and typography scale. |
| `error` | `boolean` | `false` | Activates error border and sets `aria-invalid="true"`. |
| `isLoading` | `boolean` | `false` | Shows spinner in right slot; disables input interaction. |
| `leftIcon` | `ReactNode` | ��� | Icon node at the left edge. Decorative (`aria-hidden`). |
| `rightIcon` | `ReactNode` | ��� | Icon node at the right edge. Replaced by spinner when `isLoading`. |
| `wrapperClassName` | `string` | ��� | Extra classes for the outer `<div>` wrapper. |
| `className` | `string` | ��� | Extra classes for the inner `<input>` element. |
| `id` | `string` | auto | DOM id for label association. Auto-generated via `useId()` if not provided. |
| `disabled` | `boolean` | ��� | Native disabled attribute. Also sets `aria-disabled`. |
| `required` | `boolean` | ��� | Native required attribute. Also sets `aria-required`. |
| `type` | `string` | `'text'` | Native input type (`text`, `email`, `password`, `url`, `tel`, `number`, `search`). |
| `placeholder` | `string` | ��� | Placeholder text (not a substitute for a visible label). |

All native `InputHTMLAttributes<HTMLInputElement>` are supported (except `size`, which is reserved for the visual size prop).

---

## Tokens Used

All tokens are defined in `design-system/geeklego.css` under `/* Input ��� generated 2026-03-20 */`.

| Token | Value | Purpose |
|---|---|---|
| `--input-height-sm/md/lg` | `--size-component-sm/md/lg` | Wrapper height per size |
| `--input-px-sm/md/lg` | `--spacing-component-sm/md/lg` | Horizontal padding |
| `--input-radius` | `--radius-component-md` | Border radius |
| `--input-text` | `--color-text-primary` | Typed text color |
| `--input-text-placeholder` | `--color-text-tertiary` | Placeholder color |
| `--input-text-disabled` | `--color-text-disabled` | Text color when disabled |
| `--input-bg` | `--color-bg-primary` | Default variant background |
| `--input-bg-hover` | `--color-state-hover` | Default variant hover background |
| `--input-bg-disabled` | `--color-bg-secondary` | Disabled background |
| `--input-border` | `--color-border-default` | Default border color |
| `--input-border-hover` | `--color-border-strong` | Hover border color |
| `--input-border-focus` | `--color-border-focus` | Focus border color |
| `--input-border-error` | `--color-border-error` | Error border color |
| `--input-border-disabled` | `--color-border-subtle` | Disabled border color |
| `--input-filled-bg` | `--color-bg-secondary` | Filled variant background |
| `--input-filled-bg-hover` | `--color-bg-tertiary` | Filled hover background |
| `--input-filled-bg-focus` | `--color-bg-primary` | Filled focus background |
| `--input-shadow` | `none` | Resting shadow |
| `--input-shadow-hover` | `none` | Hover shadow |
| `--input-icon-color` | `--color-text-tertiary` | Icon color |
| `--input-icon-size-sm/md/lg` | `--size-icon-xs/sm/md` | Icon size per input size |
| `--input-icon-offset-sm/md/lg` | `--size-component-xs/sm/md` | Input padding when icon present |

---

## Variants

| Variant | Visual strategy |
|---|---|
| **`default`** | Outlined border at rest. Hover: subtle bg tint + border darkens. Focus-within: border turns focus color. |
| **`filled`** | Muted background, no border at rest. Hover: bg deepens. Focus-within: bg goes white, border appears. |
| **`flushed`** | Border-bottom only, no side/top borders, no border-radius. Editorial / minimalist feel. |
| **`unstyled`** | No border, no background. Blank slate for custom wrappers. |

---

## Sizes

| Size | Height | Typography | Use case |
|---|---|---|---|
| `sm` | 32px | `text-body-sm` | Compact forms, filter bars, inline editing |
| `md` | 40px | `text-body-md` | Standard forms (default) |
| `lg` | 48px | `text-body-lg` | Prominent hero search, sign-in forms |

---

## States

| State | Visual treatment |
|---|---|
| Default | Resting style per variant. No shadow in light/dark. |
| Hover | Two-property change: bg tint + border color shift. |
| Focus-visible | Inset focus ring (2px focus color box-shadow) + border color shift. |
| Error | Border locked to error color. `aria-invalid="true"` announced by screen readers. |
| Loading | Spinner replaces rightIcon. Input is non-interactive. `aria-busy="true"`. |
| Disabled | Muted bg + text. No hover/focus. `cursor-not-allowed`. |

---

## Accessibility

**Semantic element:** `<input>` (native form control ��� implicit `textbox` role)

**Required label association:**
```tsx
// Always associate with a visible label via htmlFor + id
<label htmlFor="email">Email address</label>
<Input id="email" type="email" />

// Or use aria-label when no visible label (e.g. search bars)
<Input type="search" aria-label="Search" />
```

**ARIA attributes:**

| Attribute | When | Value |
|---|---|---|
| `aria-required` | Required fields | `"true"` |
| `aria-invalid` | Error state | `"true"` |
| `aria-describedby` | Error state | ID of error message element |
| `aria-busy` | Loading state | `"true"` |
| `aria-disabled` | Disabled or loading | `"true"` |

**Keyboard interaction:**

| Key | Action |
|---|---|
| `Tab` | Move focus to/from input |
| Any printable key | Type into input |
| `Enter` | Submit form (if inside `<form>`) |
| `Backspace` / `Delete` | Remove characters |
| `Home` / `End` | Move cursor to start / end |
| `Ctrl+A` | Select all |

**Screen reader announcement:**
- Default: `"[label text], edit text"` (or placeholder if no value)
- Error: `"[label text], edit text, invalid entry"` ��� error message announced via `role="alert"`
- Loading: `"[label text], edit text, busy"`
- Disabled: `"[label text], dimmed, edit text"`

**Icon slots:** Left and right icons are wrapped in `aria-hidden="true"` spans ��� they are purely decorative and do not affect the accessible name of the input.

**Error message pattern:**
```tsx
<Input
  id="email"
  type="email"
  error
  aria-describedby="email-error"
/>
<p id="email-error" role="alert" className="text-body-sm" style={{ color: 'var(--color-status-error)' }}>
  Please enter a valid email address.
</p>
```

---

## Usage

```tsx
import { Input } from '../atoms/Input/Input';
import { Search, Mail } from 'lucide-react';

// Basic
<Input placeholder="Enter your name" />

// Email with label
<label htmlFor="email">Email</label>
<Input id="email" type="email" placeholder="you@example.com" />

// Search with icon
<Input
  type="search"
  aria-label="Search"
  placeholder="Search���"
  leftIcon={<Search size="var(--input-icon-size-md)" />}
/>

// Error state with message
<Input
  id="email"
  type="email"
  error
  aria-describedby="email-err"
  defaultValue="not-valid"
/>
<p id="email-err" role="alert">Invalid email address.</p>

// Loading state
<Input placeholder="Checking availability���" isLoading />

// Disabled
<Input defaultValue="USR-00412" disabled aria-label="Account ID, read-only" />

// Filled variant
<Input variant="filled" placeholder="Search���" />

// Flushed variant
<Input variant="flushed" placeholder="Your message" />

// Large size
<Input size="lg" placeholder="Search everything���" />
```

**With FormField (when available):**
```tsx
// FormField (L2 Molecule) composes Label + Input + error/hint text
<FormField label="Email" error="Invalid email">
  <Input type="email" />
</FormField>
```