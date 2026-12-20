---
id: tw-zcwu
title: "Xmas: your own scanning progress beside the family's"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T02:15:19Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> The main screen that shows family progress should also show personal scanning progress

### Today

The player's home page (`client-xmas/src/player/MyGiftsPage.tsx`) has one bar, "Family progress", "N of M gifts registered" (`client-xmas/src/game/ProgressBar.tsx`; the figures come from `progress` in `src/utils/xmasGame.ts` through `src/routes/xmasGame.ts`). The player's own count is only in the "My gifts (N)" heading far below. The TV already shows each member's count, so it does not change.

### What to build

- In the same box, a second bar under the family's: "Your progress", "N of M gifts registered", with its own accessible name, in a different color from the family's.
- M is the same total as the family bar: gifts under the tree, not retired. N is how many of those this player has scanned themselves; a present unlocked by box ID for the family does not count for them. It must agree with the player's gift figure on the leaderboard, so share that count, don't write a second one.
- View As shows the viewed player's. Nothing about which gifts are missing.
- Shown when the family bar is shown. The reveal and the clue rules don't change.
- No migration. Update the spec and `openapi.yaml`.

### Done when

- Server tests: one player's scans count for them only; a scan of a gift not under the tree does not count; a box-ID unlock counts for the family only; the figure agrees with the leaderboard.
- Screenshots at phone width (390): none, some and all registered.
- On dev and the preview, data kept. To production on the human's go.
