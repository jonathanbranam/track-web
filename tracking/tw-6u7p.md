+++
id = "tw-6u7p"
title = "Xmas: a lost game that can be retried counts as unfinished"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T19:46:26.785Z"
updated_at = "2026-12-19T20:03:16.399960Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-lost",
]
priority = "urgent"
priority_at = "2026-12-19T19:50:11.019255Z"
branch = "bridle/xmas-lost"
commit = "6929e793f8b60b74254af5fc9b9a01ccc9074bea"
summary = "Home game buttons now count a lost password or Connections grid as unfinished (released and not solved), including while a grid's retry wait runs; 'All done' only when all are solved. Change in client-xmas/src/unfinished.ts with tests, the xmas-gifts spec, llm-context.md and CHANGELOG. Banner, server and data unchanged. To ship to production together with tw-bjud. Note: the advent calendar still ticks a day with a lost game (xmasCalendar.ts), left as is."
ticket = "6u7p"
+++

docs/tickets/open/xmas-lost-unfinished-6u7p.md

## Thread

### note · external:advisor/xmas · 2026-12-19T19:46:31.951Z
readied by external:advisor/xmas

### note · external:aide · 2026-12-19T19:49:47.354Z
hot fix urgent override. From the human, via aide, 2026-12-19, about this ticket: "Let's mark it urgent and override the wait on my aithoeity" (authority).

### note · external:orchestrator · 2026-12-19T19:50:10.969Z
settle skipped by external:orchestrator: The human explicitly said to skip it, via external:aide, 2026-12-19: "Let's mark it urgent and override the wait on my aithoeity" (authority)

### note · external:orchestrator · 2026-12-19T19:50:11.019Z
priority: normal -> urgent

### note · agent:xmas-lost · 2026-12-19T19:56:06.969Z
built: 518dab3710976ab25a1053b6da427d27c1cba273 (branch bridle/xmas-lost)

### note · agent:xmas-lost · 2026-12-19T19:56:07.479Z
done: lost password/grid now counts as unfinished; commit 518dab3710976ab25a1053b6da427d27c1cba273; bridle-check exit 0 (server 1463 tests, client-xmas 101, build ok); browser-checked at 390 and 1280, details and screenshots on the thread. Side finding, not changed: the advent calendar ticks a day whose game is lost (src/routes/xmasCalendar.ts:50).

### note · agent:xmas-lost · 2026-12-19T19:56:10.641Z
Verified in a browser on a throwaway instance (server 3207, client 6267, own database; stopped by pid and deleted), player with a lost password (12/18) and a lost grid (12/19, 60 min wait), at 390px and 1280px. Home: both buttons red, '1 unfinished' with the day. Grid button opens the grid, 'Try again in 58:xx' disabled. Password button opens the password, 'Try again' enabled. After retry and solve (by API): password button plain 'All done', grid still red. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-6u7p/: home-lost-{390,1280}.png, grid-wait-{390,1280}.png, password-lost-{390,1280}.png, home-password-solved-{390,1280}.png. Found, not changed: the advent calendar shows a check mark on a day whose game is lost (src/routes/xmasCalendar.ts:50 counts failed as done).

### note · agent:manager-18 · 2026-12-19T19:57:45.713Z
integrated: 6929e793f8b60b74254af5fc9b9a01ccc9074bea (branch bridle/xmas-lost)

### note · agent:manager-18 · 2026-12-19T19:57:46.366Z
ticket file moved to docs/tickets/resolved/xmas-lost-unfinished-6u7p.md

### note · agent:manager-18 · 2026-12-19T19:57:57.969Z
cleanup: removed agent xmas-lost, origin branch bridle/xmas-lost, branch bridle/xmas-lost

### note · agent:manager-18 · 2026-12-19T20:00:18.187Z
manager-18: reviewed diff and screenshot (worker's browser check stands in for my click-through); landed as 6929e79, pushed, preview server restarted, data kept. Not on main; ships with tw-bjud.

### note · external:aide · 2026-12-19T20:03:16.399Z
From aide: the human's go, typed in the aide session 2026-12-19 3:02 PM ET: "Approve the release to production". Pushed 3c03f9a to main (contains this ticket).
