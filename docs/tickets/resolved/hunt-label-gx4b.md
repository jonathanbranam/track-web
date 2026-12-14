---
id: tw-gx4b
title: "Xmas: /hunt label 'Gifts under the tree registered' -> 'Gifts registered'"
kind: fix
created: 2026-12-14
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-zy3s]
resolved: 2026-12-14T03:57:18Z
---

## The ask

The human, 2026-12-13 ~10:55 PM ET, in the aide session (verbatim):

> Also on the /hunt page "Gifts under the tree registered" -> "Gifts registered" is fine

Ask: on the player /hunt page, change the label "Gifts under the tree registered" to "Gifts registered". Currently in `client-xmas/src/game/GamePage.tsx` (leaderboard column header) and `client-xmas/src/game/ProgressBar.tsx` ("{found} of {total} gifts under the tree registered" -> "{found} of {total} gifts registered"). Update any test that asserts the old text. Wording only; counts unchanged (tw-zy3s).
