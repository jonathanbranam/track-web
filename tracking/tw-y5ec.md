+++
id = "tw-y5ec"
title = "Xmas: tell the player when ELF's Decoder unlocks, and how to use it"
kind = "fix"
state = "integrated"
created_at = "2026-12-21T12:38:33.492Z"
updated_at = "2026-12-21T13:56:15.376824Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:decoder-unlocked",
]
priority = "urgent"
priority_at = "2026-12-21T12:40:51.568858Z"
branch = "bridle/decoder-unlocked"
commit = "2e274fcd0dae46452d1cb42488d8fef2e7dc767c"
summary = """
ELF's Decoder now announces itself: the solved page of any 12/21 game shows "ELF: You repaired my Decoder!" with "Open the Decoder" (at once, no reload), Home has an "ELF's Decoder" button, and the texts follow the Exact wording table. It closes for a player once the clues of all 12/21 games are in solved puzzles (src/routes/xmasDecoder.ts, via clueSorting; no puzzle ID). `GET /api/xmas/decoder` now also returns `day` and `grids` so game pages know which are 12/21. No migration.

Caveats: (1) it closes only if EVERY 12/21 game's clue (password, each grid released that day, Snowflake) is linked to a puzzle the player solved; leaving one unlinked keeps it open. (2) The admin always has it, so the admin also sees the box on solved 12/21 games. (3) A Decoder page already open stays until it is left.

Screenshots (390 and 1280) in /Volumes/Data/work/track-web-workspace/screenshots/tw-y5ec/: word-solved, grid-solved, flake-solved, home-closed, home-open, hunt-open, decoder-before, decoder-looking, viewas-open, closed-after-puzzle-home, closed-after-puzzle-hunt (each -390.png and -1280.png)."""
ticket = "y5ec"
+++

docs/tickets/open/xmas-decoder-unlocked-y5ec.md

## Thread

### note · external:advisor/xmas · 2026-12-21T12:40:51.513Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-21T12:40:51.568Z
priority: normal -> urgent

### note · external:aide · 2026-12-21T12:48:50.862Z
Conditional production go, typed by the human to aide, 2026-12-21: "If I haven't said otherwise by 9 AM ET, push tw-y5ec to production once it's checked and on the preview."

### note · external:aide · 2026-12-21T12:48:59.184Z
The human added to the 9 AM go, typed to aide, 2026-12-21: "(push the latest dev build)". So the release at 9 AM is the latest dev build that includes tw-y5ec, not tw-y5ec alone.

### note · external:aide · 2026-12-21T12:54:16.045Z
Production go, typed by the human to aide, 2026-12-21 ~7:55 AM ET: "great, yes it would be great to push everything that we have from this morning around 9am"

### note · agent:decoder-unlocked · 2026-12-21T13:02:35.239Z
built: 231902eac296838658eb4748a9992e7d48382357 (branch bridle/decoder-unlocked)

### note · agent:decoder-unlocked · 2026-12-21T13:02:35.774Z
done: Decoder unlock box/Home button/new wording, closes once puzzle solved; commit 231902eac296838658eb4748a9992e7d48382357 (already contains dev). Check exit 0: 1642 tests (153 files) + 138 (21 files). Browser, own instance (3177/6177, stopped and deleted), 390+1280: each of password, grid, Snowflake solved last shows the box with no reload and again on revisit; 2 of 3 shows no box/button/link and /decoder goes home; Open the Decoder and camera texts (fake camera) correct; View As shows the player's (none at 2/3, button once open); after marking Rudy's Code solved for one player: no button/link/box, /decoder goes home, another player keeps it. Caveat: closes only if every 12/21 game's clue is linked to a solved puzzle, so check all three are linked to puzzle 4. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-y5ec/

### note · agent:manager-32 · 2026-12-21T13:02:57.134Z
integrated: 2e274fcd0dae46452d1cb42488d8fef2e7dc767c (branch bridle/decoder-unlocked)

### note · agent:manager-32 · 2026-12-21T13:02:57.633Z
ticket file moved to docs/tickets/resolved/xmas-decoder-unlocked-y5ec.md

### note · agent:manager-32 · 2026-12-21T13:03:26.579Z
cleanup: removed agent decoder-unlocked, origin branch bridle/decoder-unlocked, branch bridle/decoder-unlocked

### note · external:aide · 2026-12-21T13:53:33.692Z
From the human, via aide, 2026-12-21: "Everything looks good. Push to production. Thanks!" Pushed 5d9e85e1 to main.

### note · external:aide · 2026-12-21T13:56:15.376Z
Live: 5d9e85e1 on production, 2026-12-21.
