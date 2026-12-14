---
id: tw-zy3s
title: "Xmas: count only gifts under the tree"
kind: fix
created: 2026-12-14
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bb6h]
resolved: 2026-12-14T03:39:46Z
---

Tweak 3 from tw-bb6h, split out because tw-bb6h is resolved. Urgent: the site launched tonight
(2026-12-13) and players see a different total than the admin.

The human, via advisor, 2026-12-13 (verbatim, tw-bb6h thread 03:28Z):

> the site should only count gifts in the "under the tree" status; so, players aren't given a different number.

## The ask

Production shows players "N of 42" while the admin Gifts list's "Under the tree" filter shows 41.
The game's total (`progress()` in `src/utils/xmasGame.ts`, fed by `listPresents()` in
`src/repositories/sqlite/xmasGame.repository.ts`) counts every non-retired present that is tagged
or failsafe-found, ignoring status.

Every player-facing count of presents counts only non-retired gifts whose status is `under_tree`:
the progress bar's found / total and percent, the puzzle-start share, the leaderboard's per-person
"gifts under the tree registered" and "registered first", and family registration counts. A
registration of a gift not under the tree is still recorded, just not counted.

Acceptance:
- The progress total equals the admin Gifts list's "Under the tree" count (non-retired). Add a
  test for that agreement.
- A test where a registered gift is not `under_tree`: it is stored but not counted.
- `scripts/bridle-check.sh` green.

Model: Sonnet (counting logic shared by several views). Out of scope: admin screens' own counts,
any change to how registrations are stored.
