# Component Generation Flow — Detailed Reference

When asked to generate a component, follow this sequence every time.

---

## STEP 1 — Read design-system/geeklego.css

Understand what primitives, semantics, and existing component token blocks are present. Note the existing patterns.

## STEP 2 — Classify the component

- What level is it? (L1 atom, L2 molecule, etc.)
- What are its dependencies? Do they exist?
- If dependencies are missing — generate them first, recursively.

## STEP 3 — Define and write component tokens

Open `design-system/geeklego.css`. Find the `GENERATED COMPONENT TOKENS` section. Write a new block:

- Every token must alias a semantic — never a primitive, never hardcoded.
- Add a comment with the component name and generation date.
- Include content flexibility tokens for each text slot:
  - Single-line slots: `--{component}-{slot}-overflow`, `-whitespace`, `-text-overflow` (alias `--content-overflow-label`, etc.)
  - Multi-line slots: `--{component}-{slot}-lines` (alias `--content-lines-description` or `-body`)
  - Container slots: `--{component}-{slot}-max-width`, `--{component}-{slot}-min-width`
- For card-shell components (L2/L3 with header + body): Add `--{component}-min-width: var(--content-min-width-md)`

## STEP 4 — Write the 5 files

| File | Contents |
|---|---|
| `[ComponentName].tsx` | Component implementation using only Tailwind classes + component tokens |
| `[ComponentName].types.ts` | TypeScript props interface |
| `[ComponentName].stories.tsx` | All 8 required stories (see `.claude/references/storybook-stories.md`) |
| `README.md` | Props table, tokens, usage examples, Accessibility section |
| `mock-data.json` | Realistic test data |

## STEP 4.5 — Accessibility audit (mandatory — do not skip)

For every interactive element in the component:

- [ ] Has an accessible name (text content, aria-label, or aria-labelledby)
- [ ] Uses a semantic HTML element (button, a, input, nav, etc.)
- [ ] Has `focus-visible:outline-none focus-visible:focus-ring` on every focusable element
- [ ] Minimum 24x24px CSS (WCAG 2.5.8)
- [ ] Toggle controls: `aria-expanded` on the trigger
- [ ] Panel controls: `aria-controls` + matching `id` on the panel (use `useId()`)
- [ ] Disabled: both `disabled` attribute AND `aria-disabled={true}`
- [ ] Loading: `aria-busy={true}` on the loading container
- [ ] Error form fields: `aria-invalid="true"` + `aria-describedby` pointing to error message
- [ ] Decorative icons: `aria-hidden="true"` on the wrapper span
- [ ] Arrow-navigated groups use `useRovingTabindex` (not individual Tab stops)
- [ ] Overlay components use `useFocusTrap` (Modal, Dialog, responsive Sidebar)
- [ ] Dismissible overlays use `useEscapeDismiss`
- [ ] Floating panels use `useClickOutside`
- [ ] ARIA attribute objects use helpers from `components/utils/accessibility/aria-helpers.ts`
- [ ] README.md Accessibility section has all required fields including keyboard interaction table
- [ ] Accessibility story is written and tagged `['a11y']`

Fix any failure before proceeding. Do not leave accessibility issues as TODOs.

## STEP 4.6 — Performance audit (mandatory — do not skip)

For every component in this generation:

- [ ] Wrapped with `memo(forwardRef(...))` — memo is the outer wrapper
- [ ] `displayName` set after the memo-wrapped declaration
- [ ] Computed className strings use `useMemo` with correct dependency arrays
- [ ] Static className strings with no prop deps hoisted to module scope
- [ ] Internal event handlers (not pass-through props) wrapped with `useCallback`
- [ ] No index-based keys in `.map()` — use id, href, or unique data field
- [ ] List items use `.perf-contain-content` for CSS containment where applicable
- [ ] Off-screen collapsible panels use `.perf-content-auto`
- [ ] No permanent `will-change` — use `.perf-will-change-transform` (hover/focus only)

Fix any failure before proceeding.

## STEP 4.7 — SEO Audit (mandatory — do not skip)

Read `.claude/skills/component-builder/references/seo-guide.md` for full rules.

**Schema.org:**
- [ ] Check `references/schema-org.md` — does this component have a Schema.org mapping?
  - If yes: `schema?: boolean` declared in types file
  - If yes: conditional-spread Microdata implemented in TSX (`itemScope`, `itemType`, `itemProp`)
  - If yes: `<meta>` used for data with no visible DOM equivalent (position, ratingValue, etc.)
- [ ] Does this component wrap children that also have `schema` props? → cascade `schema={schema}` through every intermediary renderer
- [ ] L4+ templates with a page-level schema type → use `<StructuredData data={...} />` conditionally

**Semantic HTML:**
- [ ] Heading-bearing components accept `as?: 'h1'|'h2'|'h3'|'h4'|'h5'|'h6'` — never hardcode a level
- [ ] All `<a>` elements have descriptive visible text (not "click here" / "read more")
- [ ] All `<img>` elements have non-empty `alt` for user-facing images
- [ ] Lists use `<ul>` / `<ol>` — never a `<div>` stack of items
- [ ] Landmark elements used correctly; multiple same-type landmarks have `aria-label`

**README:**
- [ ] If `schema` is supported: README has a "Schema.org" subsection with type, itemProps table, and `schema={true}` usage example

Fix any failure before proceeding to step 5.

## STEP 4.8 — Security Audit (mandatory — do not skip)

Read `.claude/skills/security/SKILL.md` for full rules.

**For every component in this generation that renders `<a href={...}>`:**

- [ ] `sanitizeHref` imported from `'../../utils/security/sanitize'`
- [ ] Every `href` prop passed through `sanitizeHref()` before rendering on `<a>`, wrapped in `useMemo`
- [ ] If the component has an `external` prop or accepts a `target` prop: use `getSafeExternalLinkProps()` instead of `sanitizeHref` alone
- [ ] If `target`/`rel` arrive via `...rest` spread: destructure them explicitly before constructing safe anchor props
- [ ] `safeProps` (or `safeHref`) spread/used before `...rest` in JSX so the sanitized href wins
- [ ] No direct `href={someProp}` on `<a>` — always mediated by a security utility

**For every component that does NOT render `<a href={...}>`:**

- [ ] Confirm no anchor elements present — mark as N/A

**After generation:**
- [ ] Add a row to `.claude/skills/security/references/component-security-audit.md`

Fix any failure before proceeding to step 5. Do not leave security gaps as TODOs.

## STEP 5 — Verify imports

- Imports between components use relative paths only.
- Example: `import { Button } from '../../atoms/Button/Button'`
- No package imports. No aliases. Just relative paths.
