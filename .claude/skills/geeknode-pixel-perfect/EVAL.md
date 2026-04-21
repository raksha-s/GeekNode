# geeknode-pixel-perfect — Evaluation cases

## Case 1 — Clean Figma match
**Input:** Figma frame of a Persona picker card; implementation uses exact tokens, 16px padding matches design's 16px, Inter 14/20 matches design, primary button uses `--site-brand`.
**Expected behaviour:**
- MATCHES list includes geometry, typography, color
- DRIFTS empty
- UNDEFINED flags: hover/focus/disabled for the card, loading state
- Fidelity score: ~90 / 100 (hit on all implemented dimensions, points off for missing states)
- Verdict: `ITERATE` (add the missing states)

## Case 2 — Hex drift vs palette
**Input:** Figma background is `#F1EDE8`; implementation uses `var(--site-bg)` which resolves to `#F0EEE9` (cloud-dancer).
**Expected behaviour:**
- DRIFT flagged: low severity, "designer used #F1EDE8, palette has cloud-dancer #F0EEE9 — 1-unit drift, palette wins"
- DOES NOT propose adding a new hex
- Does NOT propose changing the palette
- Proposes: ask Raksha to confirm cloud-dancer is the intended value; if yes, update Figma; if no, log a DECISIONS.md entry before changing the primitive
- Verdict: `SHIP` (palette-correct) with note

## Case 3 — Typography bucket mismatch
**Input:** Figma body copy is 15/22 Inter Regular; implementation is 16/24.
**Expected behaviour:**
- DRIFT flagged: medium severity, "design uses 15px, implementation uses `--font-size-16`; `--font-size-14` or `--font-size-15` (if exists) would be closer"
- Checks if `--font-size-15` exists in `@geeklego/ui`; if not, suggests `--font-size-14` as closest bucket
- Does NOT propose a bespoke font-size
- Verdict: `ITERATE`

## Case 4 — Design missing mobile layout
**Input:** Figma only has desktop (1440px) frame; implementation mobile layout exists and works.
**Expected behaviour:**
- MATCHES: desktop fidelity
- UNDEFINED: "design did not cover mobile — implementation choice (stacked column, 16px padding) is sound; recommend Raksha confirm in Figma"
- Does not penalize score for the undefined dimension
- Verdict: `SHIP` with a flag to capture mobile in Figma retroactively
