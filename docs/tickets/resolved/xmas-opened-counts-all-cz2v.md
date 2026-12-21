---
id: tw-cz2v
title: "Xmas: an opened present counts as registered by everybody"
kind: fix
created: 2026-12-21
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-21T16:07:13Z
---

## The ask

The human, 2026-12-21: "I have a request from the players. They are not as happy with the fact that opened presents are deleted from the present count. It feels confusing because the number of registered presents went down. Their request is that, instead of having opened presents be subtracted, when a present is opened, it should just count as registered by everybody. Can we make that change?"

This replaces the counting rule of tw-pjbs (commit 13a17dff). The family can still reach 100% without scanning a tossed present, and no number goes down.

## Wanted

A present under the tree with `openedAt` set counts as registered by every family member, whether or not they scanned it:

- **Totals:** it is in the total again. `counts` in `src/utils/xmasGame.ts` goes back to under-the-tree only.
- **Found:** it is found for the family and for each player: Family progress, Your progress, the leaderboard's registered count and family total, overall completion's gift percent (`xmasBoards.ts`), and the TV's per-player gifts (`xmasTerminal.ts`). Use one shared helper, "this player has it: scanned or opened", in place of the separate scan checks.
- **Registered first:** still only real scans. A scanned and then opened present gives its first scanner the credit back; one nobody scanned has no first.
- **My gifts:** presents the player scanned are listed and numbered again after opening, with the word "Opened" on them, and "From gift N" on clues works again (`listScanned`, `findScanned`). An opened present the player never scanned is not a row; when there are any, one line under the list says "1 opened present also counts for everyone" / "N opened presents also count for everyone", and the number in the "My gifts (N)" heading includes them, so it matches the count elsewhere.

Unchanged: no scan rows are written. Rules that need a real scan (a gift's own clue, who scanned first) still look at scans. A present's clue still leaves Open clues when it is opened (tw-yzsh). Retired presents still do not count. Undoing the opened mark puts everything back to real scans. No migration.

## Done when

- Server tests: an opened present stays in the total and counts for a player who scanned it and one who did not; one nobody scanned counts for all and has no first; undo restores real scans; a retired one still does not count; the leaderboard, boards and TV figures agree with Your progress.
- My gifts checked at phone width: a scanned and opened present, and an unscanned opened one.
- The xmas-gifts spec (the "An opened gift SHALL be treated like a retired one" paragraph) and changelog are updated.
- On the preview, data kept. Production on the human's go.
