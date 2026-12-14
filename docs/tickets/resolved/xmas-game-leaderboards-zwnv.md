---
id: tw-zwnv
title: "Xmas: leaderboards for the daily puzzles and Connections"
kind: feature
created: 2026-12-14
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bb6h]
resolved: 2026-12-14T04:02:56Z
---

## The ask

The human, 2026-12-13 ~10:50 PM ET, in the aide session (verbatim):

> there should be a leaderboard for the games puzzles and connections as well

Context: the xmas player site already has a leaderboard for gifts (per-person "gifts under the tree registered" / "registered first", on the game page, `client-xmas/src/game/GamePage.tsx`). The daily puzzles (Daily Word, `client-xmas/src/words/`) and Connections (`client-xmas/src/connections/`) have none.

The human's answers, 2026-12-13 ~10:55 PM ET, in the aide session (verbatim):

> something to build tomorrow anyway; please create a ticket for it; main thing is to show progress; who has completed the puzzles; then it can show "first solve" and "fewest mistakes" as well. It's fine to have one leaderboard per game, but I want to see an "overall completion" somewhere showing: % of games complete and % gifts registered.

Ask:

1. One leaderboard per game: the daily word puzzles, and Connections.
2. Each board's main purpose is progress: who has completed which puzzles (per player, puzzles completed out of those released so far).
3. Each board also shows "first solve" and "fewest mistakes".
4. An "overall completion" view somewhere on the player site, showing per player (or for the family): % of games complete and % of gifts registered. The gift % uses the same under-the-tree count as the progress bar (tw-zy3s).

Not urgent: the human wants it built tomorrow. Production push needs the human's go as usual.
