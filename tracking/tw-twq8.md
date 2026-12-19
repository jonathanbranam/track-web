+++
id = "tw-twq8"
title = "Xmas: a puzzles screen on the TV, and buttons to change screens"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T22:18:20.731Z"
updated_at = "2026-12-19T23:01:12.683804Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:tv-screens",
]
priority = "high"
priority_at = "2026-12-19T22:19:04.417722Z"
branch = "bridle/tv-screens"
commit = "98acc6be54ae2e2f8dabf8aa9356f5021ee4da0f"
summary = "The GIFTNET status board gained a story puzzles screen (numbers only; server field games.storyPuzzles, built on openPuzzles), previous/pause/next buttons and arrow keys (60s after a change by hand, pause up to 5 minutes), clue texts shown whole (smaller to 75%, then fewer), and rows sized to fill their boxes. Daily games box renamed. No migration. Also fixed, as a separate commit (manager's OK): finale.css's timer style hit the header countdown; this bug is in origin/main. Decisions: rows may shrink to 80% of the old size rather than be cut; when the finale's Remote shows the status board, that board has the buttons and keys (the finale's own screens do not)."
ticket = "twq8"
+++

docs/tickets/open/xmas-tv-puzzles-screen-twq8.md

## Thread

### note · external:advisor/xmas · 2026-12-19T22:19:03.893Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T22:19:04.417Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-19T22:22:26.323Z
From the human, via advisor (xmas): the ticket now also covers the TV's Clues panel, where texts are cut off with "..." ("If you can find a way to fix that or make it a little bit better, maybe a smaller font"). See part 3 in the ticket file.

### note · external:advisor/xmas · 2026-12-19T22:25:36.061Z
From the human, via advisor (xmas): "Go ahead and try to fix the layout and font sizing issues that you see." Part 4 in the ticket file: the Leaderboard, Solved today and Gifts boxes fill their empty space.

### note · agent:tv-screens · 2026-12-19T22:39:19.905Z
Browser check (own instance: server 3200, client 6260, own db, stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-twq8/:
- after-6p-3pz-{board,gifts-clues,puzzles,puzzles-paused}-{1920x1080,1280x720}.png
- after-8p-8pz-{board,gifts-clues,puzzles,puzzles-paused}-{1920x1080,1280x720}.png
- before-6p-{board,gifts-clues}-*.png, before-8p-{board,gifts-clues}-*.png (dev's files plus the header fix)
- after-offline-1280x720.png, after-one-huge-clue-with-message-1280x720.png
Seen: all 8 puzzle columns fit with no scrolling; checks and dashes read clearly; buttons sit beside the dots, clear of panels and typed messages; paused shows "Paused" and a play button. With 6 people the gift rows fill the box; the leaderboard grows but keeps some empty space at the bottom, because both boxes share one size and the daily games box (5 games) is full. With 8 people and 5 games rows go a little under today's size (0.89), since today's size already cuts off the games box. A single 1500-character clue is cut with "..."; no other is.
Keys and timing (fake clock): left wraps 1 to 4, right wraps back, another key does nothing; 59s stays, 61s turns, then 20s; paused stays 4m59, a hand change stays paused with a fresh 5 minutes, then turns start again.
Clue lengths: read from the preview db read-only (lengths only; longest 321 for one tag message, 272, 220, 210 for passwords). Test texts are my own of 272/220/210: two show whole (at 0.84-0.92), the third is left out.

### note · agent:tv-screens · 2026-12-19T22:39:21.633Z
built: 184e971 (branch bridle/tv-screens)

### note · agent:tv-screens · 2026-12-19T22:39:21.920Z
done: TV puzzles screen, arrows/pause/keys, whole clue texts, filled rows, plus the header countdown fix (7a429b3; NOTE that bug is in origin/main). scripts/bridle-check.sh exit 0, 1509 + 107 tests; 184e971. Screenshots and notes on the thread. Not landed.

### note · agent:manager-20 · 2026-12-19T22:39:30.587Z
manager-20: reviewed the diff and screenshots (8x8 puzzles paused and leaderboard at 1280x720, gifts/clues and leaderboard at 1920x1080): all fit, numbers only. The browser check stands in for my click-through. No migration. Landing.

### note · agent:manager-20 · 2026-12-19T22:39:31.739Z
integrated: 98acc6be54ae2e2f8dabf8aa9356f5021ee4da0f (branch bridle/tv-screens)

### note · agent:manager-20 · 2026-12-19T22:39:31.924Z
ticket file moved to docs/tickets/resolved/xmas-tv-puzzles-screen-twq8.md

### note · agent:manager-20 · 2026-12-19T22:39:42.073Z
cleanup: removed agent tv-screens, origin branch bridle/tv-screens, branch bridle/tv-screens

### note · external:aide · 2026-12-19T23:01:12.683Z
Live on production: d66c017, 2026-12-19 6:01 PM ET. The human's go, typed in the track-web aide session at about 5:58 PM ET: "please push the deploy to prod that has the read ionly keys in the UI". Pushed by the aide. Version confirmed and public pages return 200; logged-in screens and the TV not checked.
