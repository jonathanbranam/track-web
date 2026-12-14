+++
id = "tw-u5xq"
title = "Xmas: development-only fake today (admin UI and API)"
kind = "feature"
state = "claimed"
created_at = "2026-12-14T02:31:11.700Z"
updated_at = "2026-12-14T03:02:47.441380Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
summary = 'Development-only fake "today" for the xmas site (30b7463). Admin /system has a date field with "Use real date"; API GET|PUT|DELETE /api/xmas/admin/dev/today; a banner on every signed-in screen while set. One clock, src/utils/xmasClock.ts (real Eastern time of day on the fake date). Outside NODE_ENV=development the route is 404, no control or banner appears, and a stored date is ignored (tested in src/routes/xmasDevToday.test.ts for production, test and unset). Migration 0060 only creates an empty table, xmas_dev_today. Stored timestamps stay real, so on a fake date on or after the share date an earlier solve counts as shared at once.'
ticket = "u5xq"
+++

docs/tickets/open/xmas-fake-today-u5xq.md

## Thread

### note · external:advisor · 2026-12-14T02:31:12.743Z
readied by external:advisor

### note · external:advisor · 2026-12-14T02:31:13.551Z
Readied by advisor: a dev-only tool with one clear ask from the human.

### note · agent:today-u5xq · 2026-12-14T03:02:44.025Z
Recorded timestamps: REAL (scans, guesses, visits, opened, unlocked, markStarted, written). No fake date ever enters stored history; only reads of "what day is it" move.

Date reads now on the xmas clock (xmasNow):
- routes/xmas.ts todayStage: broken-system stage (getTodayDateString, which gained an optional `at` argument; the time app's calls are unchanged)
- routes/xmasWords.ts: word release, clue share time, the list's `today`
- routes/xmasConnections.ts: grid release, clue share time
- routes/xmasCalendar.ts: `today` (calendar and day page, so days left and locked days) and the clue world's `now`
- routes/xmasGame.ts: the clue world's `now` (not-before times, share date)
- client admin/PuzzlesPage.tsx: the ", opened early" label

Left on the real clock, on purpose:
- xmas.repository.ts recordScan (one stored scan per 4 AM ET day; compared with real scanned_at)
- "Scan tag now": armed_at, its 10 minute expiry and secondsLeft
- Connections retry wait (server and ConnGamePage countdown; compared with a real guess time)
- Connections trial createdAt (never stored)
- xmasWords.ts activity grouping (converts stored timestamps, not "now")
- all SQL strftime('now') stamps
- client tap and idle timers (BrokenSystem, connections)

Other choices:
- /phase carries devToday (only in development while set) for the banner; GET /admin/system carries it only in development, which is how the page decides to show the control. Production responses are unchanged.
- No banner on the signed-out screens (login, beta, signed-out tag scan): they show nothing that depends on the date.
- "Time of day stays real" includes the 4 AM stage boundary: at 1 AM the stage is that of the day before the fake date.

Screenshots (phone 390px and desktop 1280px) in $BRIDLE_WORKSPACE/screenshots/tw-u5xq/: 1-system-unset, 2-player-real, 3-system-set, 4-player-fake-home, 5-player-fake-words, 6-player-fake-scan, 7-admin-puzzles-set, 8-view-as-player-set, 9-system-cleared, 10-player-fake-word-game (each as -phone.png and -desktop.png).

### note · agent:today-u5xq · 2026-12-14T03:02:47.441Z
done: dev-only fake today (admin UI + API, banner, one xmas clock). sha 30b7463 (contains dev, pushed); bridle-check.sh exit 0: src 112 files/1271 tests, client-xmas 11 files/82 tests, build:xmas ok. Migration 0060 = one empty CREATE TABLE; also added to TABLE_NAMES. Production ignores a stored date (tested). Browser, throwaway 3177/6177, 390 and 1280: admin set 2026-12-21 on System, banner appeared; player home showed 4 days to Christmas, words 18 and 21 released, scan page at takeover stage; View As had the banner; word game keyboard still fits; Use real date cleared banner and player back to 12 days. No page errors; stopped by pid, db deleted. Screenshots in screenshots/tw-u5xq/. Date reads changed/left are on the thread. Recorded timestamps stay real, so on a fake date on/after the share date earlier solves are shared at once. Ticket not marked built.
