# BLOCKERS.md

Active blockers only. Each entry: date, owner, what's stuck, next action. Remove when cleared (don't keep stale rows).

| Date | Owner | Blocker | Next action |
|---|---|---|---|
| 2026-05-03 | Raksha | **Phase 10 — replace placeholder OG image.** Favicon was redesigned in the Phase 3 feedback pass (violet square + 4 dots) and is done. `apps/geeknode/public/og-image.svg` (1200×630) is still the placeholder; Raksha will provide a designed asset. `index.html` OG meta tags are already wired — drop the replacement at the same path (if PNG, update the `og:image` reference). | Wait for Raksha's OG asset, then swap the file. |
