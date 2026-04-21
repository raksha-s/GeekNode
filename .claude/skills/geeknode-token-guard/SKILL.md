---
name: geeknode-token-guard
description: Static audit that blocks hardcoded values from entering GeekNode code. Scans apps/geeknode/src/**/*.{ts,tsx,css} for hex colors, pixel values, and arbitrary Tailwind values that bypass the token system. Invoke when the user asks "run token guard", "check for hardcoded values", "audit tokens", or BEFORE committing any UI change.
---

# geeknode-token-guard

Zero-tolerance enforcement of the design-system token chain: **primitive → semantic → component**. No value should ever appear in a component that hasn't been declared as a token first.

## When to invoke
- Before any commit that touches `apps/geeknode/src/components/**` or `apps/geeknode/src/**/*.css`
- When the user says "token check", "audit tokens", "any hardcoded values?"
- After the component-builder skill generates a new component
- When Phase 2+ begins (canvas, forms, panels all have high hardcoding risk)

## What to scan

Glob: `apps/geeknode/src/**/*.{ts,tsx,css}`

### Hard violations (BLOCK)

1. **Hex colors in code**
   - Regex: `#[0-9A-Fa-f]{3,8}\b` inside `.tsx` or `.ts`
   - Allowed only in: `geeknode-theme.css` (primitive declarations) and `@geeklego/ui/styles` (vendored, not scanned)

2. **Pixel / rem literals in className**
   - Regex: `\b(\d+)(px|rem)\b` inside a `className=` string or string literal
   - Allowed only as `[var(--token)]` — the value comes from the token, not the literal

3. **Arbitrary Tailwind values not wrapped in `var()`**
   - Regex: `\[[^\]]*\]` inside `className=` where the bracket content does NOT start with `var(`
   - Allowed: `bg-[var(--site-bg)]`, `h-[var(--button-height-md)]`
   - Blocked: `bg-[#F0EEE9]`, `h-[40px]`, `text-[16px]`

4. **Inline `style={{ ... }}` with visual properties**
   - Regex: `style=\{\{[^}]*(color|background|padding|margin|font|width|height|border|radius)[^}]*\}\}`
   - Allowed only for non-visual dynamic props (e.g. transforms driven by animation — but prefer Framer Motion props)

5. **Font-family strings in TSX**
   - Regex: `font-family\s*:` inside TSX/TS
   - Must come from `--font-family-*` tokens declared in `geeknode-theme.css`

### Soft violations (WARN)

- Color names from `@geeklego/ui` primitives used directly (e.g. `text-brand-500`) when a semantic token exists (e.g. `text-action-primary`). Prefer the semantic.
- `style={{}}` on any interactive element (even for non-visual props — consider a className or ref instead).

## Output format

```
Token Guard — apps/geeknode/src

BLOCKERS (must fix before commit)
  [file:line] — [violation code] — [snippet]

WARNINGS (consider fixing)
  [file:line] — [violation code] — [snippet]

Clean files: N
Violations: M
Verdict: CLEAN | FIX BLOCKERS
```

Do not modify files. Output report only. If `apply fix` is requested, propose the fix as an edit plan and ask for approval before editing.

## Reference
- `apps/geeknode/src/design-system/geeknode-theme.css` — full token list
- `packages/geeklego-ui/CLAUDE.md` — token chain rules (primitive → semantic → component)
- `SIMIC_BUILD_BRIEF.md` §design-tokens
