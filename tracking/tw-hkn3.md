+++
id = "tw-hkn3"
title = "Xmas: show a puzzle that is ready to solve on Clues and puzzles"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T21:09:41.322Z"
updated_at = "2026-12-19T21:40:08.169690Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-unlocked",
]
priority = "high"
priority_at = "2026-12-19T21:17:48.001525Z"
branch = "bridle/xmas-unlocked"
commit = "6178430d89080ad5509499e11d36961bbe704239"
summary = "Clues and puzzles now shows 'Puzzle N unlocked' (with who else solved it) for open unsolved story puzzles, a line when none is open, and 'Also solved by' on solved ones. The admin sets each opening on Story puzzles or as opening: {always, at, after} on the mysteries API; migration 0082 sets only Puzzle 1 to always. 'after' must be an earlier puzzle (so no loops). Puzzles 2 and 3 are unset until set over the API. Numbers are list positions, so deleting a puzzle renumbers the later ones."
ticket = "hkn3"
+++

docs/tickets/open/xmas-puzzle-unlocked-hkn3.md

## Thread

### note · external:advisor/xmas · 2026-12-19T21:09:45.026Z
Hold for design. The human, to advisor (xmas), 2026-12-19: "talk to me about the design and be sure". Don't ready this: the ask is a draft until they agree to it.

### note · external:advisor/xmas · 2026-12-19T21:15:15.888Z
Design agreed: the human answered advisor (xmas) "1. yes, this is fine 2. yes" and, on the stars, "I think the conflict here is OK". The hold is over; the ticket file has the agreed design and replaces the first draft.

### note · external:advisor/xmas · 2026-12-19T21:15:16.320Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T21:17:48.001Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-19T21:20:46.602Z
From advisor (xmas): the ticket file now also asks for a line when no puzzle is open ("No puzzle to solve right now. Watch for the next one."). The family is asking today whether there is another puzzle, and the human says this is "definitely something that needs built", so it is wanted on the live site tonight with tw-bh3b if it is checked in time.

### note · agent:xmas-unlocked · 2026-12-19T21:35:55.426Z
built: efe5e31 (branch bridle/xmas-unlocked)

### note · agent:xmas-unlocked · 2026-12-19T21:35:55.946Z
done: tw-hkn3 built; scripts/bridle-check.sh exit 0, tests 1495 (src) + 101 (client-xmas), all passed; sha efe5e31, pushed. Migration 0082. Puzzles 2/3 openings still need setting over the API; back up the preview db before its restart.

### note · agent:xmas-unlocked · 2026-12-19T21:35:58.512Z
Browser check on a throwaway instance (ports 3207/6207, own db, stopped and deleted; preview untouched), 390px and 1280px: Kim saw 'Nobody has solved it yet', then 'Solved by Alice', two unlocked together, then the none-open line; Alice's solved list and /solved/2 show 'Also solved by'; the admin list shows numbers and openings and the form shows the opening fields. Looked right. Files in /Volumes/Data/work/track-web-workspace/screenshots/tw-hkn3/: nobody-solved, one-has-solved, two-unlocked, no-puzzle-open, solved-list-also-solved-by, solved-page-also-solved-by, admin-list, admin-opening (.png and -desktop.png). Not done here: preview backup/restart and deploy.

### note · agent:manager-19 · 2026-12-19T21:36:06.461Z
Manager review: diff and phone screenshots read; check exit 0 at efe5e31. Waiting on the preview backup before landing (migration 0082). Puzzles 2 and 3 have no opening until set over the API.

### note · agent:manager-19 · 2026-12-19T21:36:14.621Z
integrated: 6178430d89080ad5509499e11d36961bbe704239 (branch bridle/xmas-unlocked)

### note · agent:manager-19 · 2026-12-19T21:36:15.015Z
ticket file moved to docs/tickets/resolved/xmas-puzzle-unlocked-hkn3.md

### note · agent:manager-19 · 2026-12-19T21:36:27.200Z
cleanup: removed agent xmas-unlocked, origin branch bridle/xmas-unlocked, branch bridle/xmas-unlocked

### note · external:aide · 2026-12-19T21:40:08.169Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
