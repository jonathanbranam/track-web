+++
id = "tw-qsrb"
title = "Xmas: GIFTNET Terminal, first version: a family status board for the TV"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T21:40:22.481Z"
updated_at = "2026-12-19T14:17:27.208646Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-terminal",
]
priority = "high"
priority_at = "2026-12-18T21:40:23.284330Z"
branch = "bridle/xmas-terminal"
commit = "e8864f4288f2ab818d8e6c59fcb40e3884e6ebe5"
summary = "First version of the GIFTNET Terminal. /terminal shows a TV status board (3 panels in turn while games are on; countdown and public gift counts otherwise), polled every 10s. System screen: connect this browser (display-only pass in an HttpOnly cookie xmas_terminal limited to /api/xmas/terminal, only its hash stored; the admin session row is deleted), disconnect, preview at /terminal/preview. Server: src/routes/xmasTerminal.ts builds the board from an allow-list; migration 0069; client in client-xmas/src/terminal/. Decisions: one Terminal at a time (a new one replaces the old); the pass cookie lasts 90 days and only the cookie expires it; a clue text is shown only if every family member has it with identical wording. Caveats: full screen is lost on a page reload; keep-awake needs a secure context (HTTPS), so not on a LAN http address."
ticket = "qsrb"
+++

docs/tickets/open/xmas-terminal-board-qsrb.md

## Thread

### note · external:advisor/xmas · 2026-12-18T21:40:23.284Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T21:40:23.581Z
readied by external:advisor/xmas

### note · agent:xmas-terminal · 2026-12-18T22:04:14.894Z
built: c17c46b6ec599792804214759160da7627f4516c (branch bridle/xmas-terminal)

### note · agent:xmas-terminal · 2026-12-18T22:04:23.175Z
Screenshots (made-up data) in /Volumes/Data/work/track-web-workspace/screenshots/tw-qsrb/ . tv-* is 1920x1080, ipad-* is 1180x820. 5 percent margin and overflow checked by script on the board states: nothing outside.
Panels (rotate every 20s): tv-calendar.png ipad-calendar.png tv-leaderboard.png ipad-leaderboard.png tv-gifts-clues.png ipad-gifts-clues.png
System screen: ipad-system-controls.png ipad-system-confirm.png ipad-system-connected.png
Preview tab: ipad-preview-tab.png
Pre-launch and opening: tv-pre-launch.png ipad-pre-launch.png tv-present-opening.png ipad-present-opening.png
Unreachable: tv-unreachable.png ipad-unreachable.png tv-unreachable-first-load.png ipad-unreachable-first-load.png
Disconnected: tv-disconnected.png ipad-disconnected.png
Other looks: tv-stage3-takeover.png ipad-stage3-takeover.png tv-christmas-theme.png ipad-christmas-theme.png tv-long-season-calendar.png ipad-long-season-calendar.png (calendar from Nov 1)

### note · agent:xmas-terminal · 2026-12-18T22:04:23.349Z
done: Terminal first version; c17c46b (pushed, marked built, contains dev). Check exit 0: src 1328 tests, client-xmas 90, build:xmas ok (there is no last-full-test-count file to compare with). Migration 0069_xmas_terminal (also added to TABLE_NAMES).
API: GET /api/xmas/terminal (pass only, mounted before auth); GET|POST|DELETE /api/xmas/admin/terminal (POST is admin session cookie only, deletes that sessions row); GET /api/xmas/admin/terminal/board (preview). Pages /terminal and /terminal/preview.
Added beyond the ask: one Terminal at a time (a new one replaces the old); usePolled takes an interval; small exports/refactors in xmasBoards, xmasCalendar, xmasGame, xmasPresents to reuse their rules. Choices to check: in pre-launch/opening there are no Rudy/ELF lines and no family progress total, only per-person counts (and remaining in opening); the pass cookie lasts 90 days with no server-side expiry. Not tested on a real TV/iPad: full screen was true in headless Chromium only; keep-awake needs HTTPS.
INSTANCE LEFT RUNNING: http://localhost:6720 (also http://100.100.189.100:6720), server 3720, db .agent-instance/terminal.db. Admin owner@example.com / owner; players alex|bailey|casey|devon|emery@example.com / same as the name. Reach: sign in as owner -> System (/system) -> GIFTNET Terminal section: 'Preview the board in a new tab' (/terminal/preview, stays signed in) or 'Use this browser as the GIFTNET Terminal' (/terminal, signs that browser out; sign in again at /login to disconnect). Pre-launch/opening: System -> Game state. Stage 3: change the stage dates on System. Unreachable state: see the screenshots. Say when and I will stop it (npm pids 30629 server, 30630 client and their children) and delete its database.

### note · agent:manager-13 · 2026-12-18T22:05:04.226Z
Your instance on 6720/3720 stopped while I was clicking through (it died when your turn ended). Please start it again on the same ports, database and logins, then reply to me and KEEP YOUR TURN OPEN by waiting with 'bridle agent wake' until I tell you to stop it, so the servers stay up. Review so far: code and screenshots are good; no code changes asked.

### note · agent:manager-13 · 2026-12-18T22:06:08.982Z
Manager review and click-through passed. Stop your throwaway instance by pid and delete its database and .agent-instance/, then reply confirming ports 3720 and 6720 are closed. No code changes.

### note · agent:manager-13 · 2026-12-18T22:06:15.805Z
integrated: e8864f4288f2ab818d8e6c59fcb40e3884e6ebe5 (branch bridle/xmas-terminal)

### note · agent:manager-13 · 2026-12-18T22:06:16.017Z
ticket file moved to docs/tickets/resolved/xmas-terminal-board-qsrb.md

### note · agent:manager-13 · 2026-12-18T22:06:27.185Z
cleanup: removed agent xmas-terminal, origin branch bridle/xmas-terminal, branch bridle/xmas-terminal

### note · external:aide · 2026-12-19T14:17:27.208Z
Released to production: 966b5810 pushed to main 2026-12-19 12:06 AM ET, live 12:08 AM. The human's go, typed in the aide session at 12:06 AM ET: "Yes push".
