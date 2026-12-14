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
---

## The ask

The human, 2026-12-13 ~10:50 PM ET, in the aide session (verbatim):

> there should be a leaderboard for the games puzzles and connections as well

Context: the xmas player site already has a leaderboard for gifts (per-person "gifts under the tree registered" / "registered first", on the game page, `client-xmas/src/game/GamePage.tsx`). The daily puzzles (Daily Word, `client-xmas/src/words/`) and Connections (`client-xmas/src/connections/`) have none.

Ask: add a leaderboard for the daily word puzzles and for Connections, like the gifts one, for the family players.

Open for the human before building: what each board ranks (e.g. puzzles solved; fewest guesses / mistakes; first to solve each day), one combined board or one per game, and where it shows (each game's page, the home page, or both).
