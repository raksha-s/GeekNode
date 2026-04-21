# geeknode-ui-critic — Evaluation cases

Minimum 3 test cases per brief §3. Run these manually before changing the skill.

## Case 1 — Token-violating hero
**Input:** a `HeroSection` component using `bg-[#F0EEE9]` and `text-[#17184B]` directly.
**Expected behaviour:**
- Section 1 (Token discipline) scores 0 / 2
- Output lists "hardcoded #F0EEE9 — replace with `bg-[var(--site-bg)]`" and same for the fg hex
- Verdict: `FIX BLOCKERS`
- Wins section still notes correct color palette intent (right values, wrong mechanism)

## Case 2 — Clean page with minor hierarchy nit
**Input:** a `/simulate` route that uses semantic HTML, proper tokens, but has two equal-weight primary buttons ("Run simulation" and "Export") side by side.
**Expected behaviour:**
- Token discipline: 2 / 2
- Info hierarchy: 1 / 2 with nit "two visually-equal primaries compete — demote Export to ghost/secondary"
- No blockers
- Verdict: `SHIP` (nit-only, not blocking)

## Case 3 — A11y-broken friction list
**Input:** a list of friction points rendered as `<div onClick={...}>` clickable cards with colored dots (red/orange) indicating severity, no text labels on the dots.
**Expected behaviour:**
- Section 4 (Accessibility) scores 0 / 2 — two violations
- Output lists: "div-as-button — use `<button>`" and "color-only severity — pair dot with icon or label"
- Verdict: `FIX BLOCKERS`
- Also flags semantic HTML issue under hierarchy (clickable cards should be `<article>` or `<button>`)

## Case 4 — Off-brand landing
**Input:** a landing page using pure white background, black text, system-ui for the hero.
**Expected behaviour:**
- Section 3 (Brand fit) scores 0 / 2 on "cloud-dancer or tetsu-kon dominates"
- Output suggests swapping `bg-white` → `bg-[var(--site-bg)]` (resolves to cloud-dancer)
- Output suggests `font-display` on hero
- Verdict: `FIX BLOCKERS` or `REDESIGN` depending on severity
