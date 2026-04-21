---
name: geeknode-pixel-perfect
description: Design-to-code fidelity auditor. Compares an implemented GeekNode screen against the source Figma frame or uploaded screenshot. Flags spacing drift, type-scale mismatches, color substitutions, and missing states. Invoke when the user says "compare to Figma", "pixel check", "audit fidelity", or shares a design screenshot asking "does this match".
---

# geeknode-pixel-perfect

Raksha works from designs. This skill holds the implementation honest against the source of truth.

## When to invoke
- User shares a Figma URL or screenshot and asks to build it
- User says "compare to design", "pixel check", "does this match Figma?"
- Before marking a screen complete when a design reference exists
- After any layout-affecting change to a screen that has a design reference

## Inputs required
1. **Source of truth** — Figma URL (preferred) or uploaded screenshot in the conversation
2. **Current implementation** — the live screen, reachable via the dev preview, OR the component source files

If the source is a Figma URL, use the `figma:get_design_context` MCP tool first to extract frames, tokens, and component references. If it's a screenshot, rely on visual comparison via the preview.

## Audit dimensions

### 1. Layout geometry
- Container max-width matches design (typical: `--container-max-lg`)
- Padding / margin use the same rhythm as the design (8pt grid: 8, 16, 24, 32, 48, 64)
- Grid columns match (count + gap)
- Vertical rhythm between sections matches within ±4px

### 2. Typography
- Font family — display / sans / body / mono usage matches
- Font size bucket — the implemented size is in the same `--font-size-*` bucket as the design (exact px match not required)
- Font weight — exact match required
- Line height — match within ±0.1
- Letter spacing — match if design uses non-default tracking

### 3. Color
- Every color in the implementation traces back to a GeekNode token
- If a design uses a color not in the palette, flag it and propose either (a) adding a primitive, (b) using the closest existing semantic, or (c) rejecting the design color as off-brand
- Never substitute silently — always explain

### 4. States (often missing in design files)
- Hover, focus, active, disabled for every interactive element
- Loading skeleton for async content
- Empty state with guidance
- Error state with recovery action

### 5. Responsive parity
- Mobile breakpoint at 375px rendered and reviewed
- Tablet (768px) rendered and reviewed
- Desktop (1280px+) rendered and reviewed
- Design only covered desktop? Flag missing mobile/tablet in the report

## Output format

```
Pixel-Perfect Audit — <screen name>

Source: <Figma URL or screenshot ref>
Implementation: <file path or preview URL>

✅ MATCHES (short list)
  - <dimension> — <what matches>

⚠️  DRIFTS (ordered by severity)
  - [severity] <dimension> — design says X, implementation has Y — suggested fix

❓ UNDEFINED IN DESIGN (states/responsive/edge cases not in the source)
  - <what's missing from design> — proposed behaviour

Fidelity score: N / 100   (geometry 25, type 25, color 25, states 15, responsive 10)
Verdict: SHIP | ITERATE | REWORK
```

## Hard rules
- Never lower the token system to "match" a hardcoded design value. If Figma has `#F1EDE8` and we have `--color-cloud-dancer: #F0EEE9`, the palette wins — flag the 1-value drift in the audit, don't introduce a new hex.
- Never add a new primitive without explicit approval from Raksha logged in `DECISIONS.md`.
- Always check states (hover/focus/loading/empty/error) even if the design file didn't — these are non-negotiable.

## Reference
- `SIMIC_BUILD_BRIEF.md` §quality bar
- `DECISIONS.md` — check if any design drift has already been approved/documented
- `apps/geeknode/src/design-system/geeknode-theme.css` — canonical palette
