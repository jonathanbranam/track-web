---
id: tw-bb6h
title: "Xmas: tweaks (running list)"
kind: fix
created: 2026-12-14
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-14T02:54:05Z
---

## The ask

A running list of small Christmas-site tweaks from the human. The advisor appends to it as they
come in; build them in batches, each item small and independent. Items already built get marked
done on the thread.

The human, 2026-12-13 (verbatim):

> I want a ticket for tweaks, keep appending

## Items

1. Remove the puzzle-start line from the players' progress bar. The human (verbatim):
   > Remove "The puzzle starts at 80% of gifts under the tree found" that isn't true

   It is `client-xmas/src/game/ProgressBar.tsx:16`: drop the whole sentence, both forms
   ("The puzzle has started." / "The puzzle starts at N% ..."), from what players see. Leave
   the admin setting on `/clues` and the start logic alone.

A fix list: readied at once (rule ready-without-asking).
