---
id: tw-urws
title: "Xmas: player gift counts use only gifts under the tree (Tweak 3)"
kind: fix
created: 2026-12-14
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bb6h]
---

## The ask

Tweak 3 from the tw-bb6h running list, cut as its own ticket because tw-bb6h was already integrated (Tweaks 1-2 live on production 0b5eb41). The site launched tonight; this is urgent.

The human, 2026-12-13, via advisor (verbatim):

> the site should only count gifts in the "under the tree" status; so, players aren't given a different number.

And (verbatim, via advisor): "build that ticket".

Context: production showed players "N of 42" while the admin Gifts list's "Under the tree" filter showed 41. The game's total (`progress()` in `src/utils/xmasGame.ts`, fed by `listPresents()` in `src/repositories/sqlite/xmasGame.repository.ts`) counts every non-retired present that is tagged or failsafe-found, ignoring status.

Change: every player-facing count of presents (progress bar found / total and percent, the puzzle-start share, the leaderboard's per-person "gifts under the tree registered" and "registered first", family registration counts) counts only non-retired gifts whose status is `under_tree`. A registration of a gift not under the tree is still recorded, just not counted. The progress total must equal the admin Gifts list's "Under the tree" count (non-retired). Add a test for that agreement.

Full original text: tw-bb6h thread, advisor comment 2026-12-14T03:28Z.
