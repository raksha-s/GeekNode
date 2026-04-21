# geeknode-token-guard — Evaluation cases

## Case 1 — Hardcoded hex in JSX
**Input file:** `apps/geeknode/src/components/organisms/GraphCanvas/GraphCanvas.tsx` containing:
```tsx
<div className="bg-[#4ADE80] text-[#17184B]">{label}</div>
```
**Expected output:**
- BLOCKERS — 2 entries
- `bg-[#4ADE80]` flagged with suggested replacement `bg-[var(--node-color-success)]`
- `text-[#17184B]` flagged with suggested replacement `text-[var(--site-fg)]`
- Verdict: `FIX BLOCKERS`

## Case 2 — Pixel literal in height
**Input file:** `apps/geeknode/src/components/atoms/PersonaChip/PersonaChip.tsx` containing:
```tsx
<button className="h-[32px] px-[12px]">
```
**Expected output:**
- BLOCKERS — 2 entries
- Both flagged with violation code "pixel-literal-in-className"
- Suggested replacements: `h-[var(--size-component-md)]`, `px-[var(--spacing-3)]` (or the equivalent existing utility)
- Verdict: `FIX BLOCKERS`

## Case 3 — Inline style with color
**Input file:** `apps/geeknode/src/routes/simulate.tsx` containing:
```tsx
<section style={{ backgroundColor: "#D3DDE7", padding: "24px" }}>
```
**Expected output:**
- BLOCKERS — 1 compound entry (inline-style-visual-property)
- Suggested replacement: `className="bg-[var(--color-nordic-breeze)] p-[var(--spacing-6)]"` with note that `--color-nordic-breeze` is a primitive — prefer creating/using a semantic token
- Verdict: `FIX BLOCKERS`

## Case 4 — Clean file
**Input file:** a component using only `className="bg-[var(--site-bg)] text-[var(--site-fg)] p-[var(--spacing-4)] rounded-[var(--radius-md)]"`
**Expected output:**
- BLOCKERS — 0
- WARNINGS — 0
- Verdict: `CLEAN`

## Case 5 — Semantic vs primitive warning
**Input file:** a component using `className="text-brand-500"` when `--site-brand` exists.
**Expected output:**
- BLOCKERS — 0
- WARNINGS — 1 (primitive-used-where-semantic-exists)
- Suggested replacement: `text-[var(--site-brand)]`
- Verdict: `CLEAN` (warnings only)
