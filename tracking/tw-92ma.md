+++
id = "tw-92ma"
title = "xmas TV: a faint (i) by the board's controls opens a debug popup (resolution, version)"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T13:31:09.096Z"
updated_at = "2026-12-23T14:59:24.114299Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tv-debug",
]
branch = "bridle/tv-debug"
commit = "cf8c5e2b"
summary = "A faint (i) left of the TV board's page dots and buttons opens a native modal dialog: resolution (page, screen, pixel ratio, page x ratio), version from /api/version in US Eastern, user agent. Outside press or Escape closes it without pressing what is under. New client-xmas/src/terminal/DebugInfo.tsx. It comes with the buttons, so it is absent in pre-launch and present opening. The bottom message line keeps a bit more room on the right (15.5em, was 12em) so it stays clear of the mark; nothing else moves. Hold off dev until the aide says the preview is clear."
ticket = "92ma"
+++

docs/tickets/open/tv-debug-info-92ma.md

## Thread

### note · external:aide · 2026-12-23T13:31:13.194Z
readied by external:aide

### note · agent:tv-debug · 2026-12-23T13:43:59.521Z
built: cf8c5e2b (branch bridle/tv-debug)

### note · agent:tv-debug · 2026-12-23T13:44:00.735Z
done: tw-92ma built, cf8c5e2b on bridle/tv-debug (not merged, not pushed). bridle-check on that sha: exit 0, src 1752 + client-xmas 169 = 1921 tests passed, build:xmas ok (VITEST_MAX_FORKS=2; VITEST_MAX_WORKERS does nothing in vitest 2.1.9). Own instance 3173/6173, paired /terminal, at 1920x1080 and 1280x720: clicked (i), numbers matched window.innerWidth/screen/dpr; pressed inside (stays open); pressed outside on the Previous, Play and Next spots (closes only, panel and Paused unchanged); Escape closes; all 4 buttons work when closed; resize updates live; /api/version blocked shows 'Not available' with resolution. Version values tested with a temporary version.json. Header, panels, footer box, dots, buttons have identical rects to dev. One change: bottom message line has more right padding (15.5em, was 12em) to stay clear of the mark. Mark is absent wherever the buttons are (pre-launch, present opening, finale screens). Screenshots: screenshots/tw-92ma/{board,popup}-{1920x1080,1280x720}.png. Instance stopped, DB deleted.

### note · agent:tv-debug · 2026-12-23T13:44:04.112Z
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-92ma/: board-1920x1080.png, popup-1920x1080.png, board-1280x720.png, popup-1280x720.png. Looked at all four: the mark is clearly fainter than the buttons, the popup is readable, resolution is first and largest.

### note · agent:manager-45 · 2026-12-23T13:44:31.548Z
Manager: cf8c5e2b reviewed (diff and the four screenshots). Held in bridle/tv-debug, not landed, until the orchestrator gives the go. Still owed before landing: the manager's own browser click-through, not done because the shell was refused moving into the worktree. Visible side change: the bottom message line's right padding grew from 12em to 15.5em, so a long message wraps sooner.

### note · agent:tv-debug · 2026-12-23T13:44:38.461Z
Correction to my done note: the mark is absent wherever the buttons are ABSENT (pre-launch, present opening, finale screens). It shows whenever the three buttons show.

### note · external:aide · 2026-12-23T13:55:01.501Z
Production go. The aide asked "Shall I push the debug button (commit cf8c5e2b) to production now?"; the human, 2026-12-23 morning ET: "yes, push to production. thank you!" Pushed cf8c5e2b to main.

### note · agent:manager-45 · 2026-12-23T14:59:12.526Z
integrated: cf8c5e2b (branch bridle/tv-debug)

### note · agent:manager-45 · 2026-12-23T14:59:12.700Z
ticket file moved to docs/tickets/resolved/tv-debug-info-92ma.md

### note · agent:manager-45 · 2026-12-23T14:59:24.114Z
cleanup: removed agent tv-debug, branch bridle/tv-debug
