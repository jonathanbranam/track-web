---
id: tw-9zcm
title: "Xmas admin: scanning a clue tag shows which tag it was"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-22T14:48:34Z
---

## The ask

The human, 2026-12-22 9:35 AM ET, checking the five picture tags on the mantel by scanning each signed
in as admin: "When I scan myself I don't see which tag I scanned".
(Filed by advisor/gift-puzzle, human via advisor; triage asked for by aide.)

Today an admin scan of a clue tag in a puzzle (client-xmas/src/pages/CluePage.tsx, AdminClueTag) marks
it written and redirects to /tag-puzzles?puzzle=<id> with nothing saying which tag was scanned.

- After an admin scan, show which tag it was: its ID, its label and its player-facing name (for an
  ordered puzzle), for example by highlighting that tag's row on the tag puzzle page or a short "You
  scanned: Judah picture, mantel (SHAD)" line at the top.
- Nothing changes for players.

Normal priority. Useful now: the human is checking that each tag is on the right picture (production
tag puzzle 3, Pictures on the mantel) and will do the same for later puzzles. On production by the
evening of Wed 12/23 (no pushes on 12/24), on the human's go.

## Scope

Small, client-xmas admin only; no migration expected. tw-wzg6 also changes the Tag puzzles page, so
build on a dev that has it.

## How to verify

- Scanning one tag, then another of the same puzzle, names each in turn (not the first one still).
- A tag with no player-facing name reads sensibly; an ordinary visit to the page shows no line.
- Both type checks and the project check pass.
- Clicked through at phone width as admin on a throwaway instance before landing, with a
  screenshot; a player's scan of the same tag is unchanged.
