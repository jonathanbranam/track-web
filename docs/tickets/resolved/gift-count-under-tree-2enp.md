---
id: tw-2enp
title: "Xmas: gift counts mean gifts under the tree so far, not all gifts"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T01:26:32Z
---

## The ask

The human, 2026-12-05 via aide (verbatim):

> the total gift count is somewhat deceiving. The gift count will continue to rise as I scan and create more gifts, so anywhere we show a count it would be "count of gifts under the tree" and not "count of all gifts"

Reword every player-facing total so it reads as gifts under the tree so far, e.g. the progress bar's "{found} of {total} presents found" (`client-xmas/src/game/ProgressBar.tsx`) becomes something like "{found} of {total} gifts under the tree found". Check any other place a player sees a total (game page, hunt). Wording only; the math is unchanged.
