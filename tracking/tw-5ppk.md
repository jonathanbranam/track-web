+++
id = "tw-5ppk"
title = "Xmas: check for a new version every 5 to 10 minutes, not every minute"
kind = "chore"
state = "integrated"
created_at = "2026-12-20T13:20:04.929Z"
updated_at = "2026-12-20T14:11:04.764368Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:upd-timer",
]
branch = "bridle/upd-timer"
commit = "dd0ec7b4c2f51f38d03d3798fc1f7cca433b3079"
summary = "Player and admin pages in client-xmas make no timed update check: only on open, on an in-app page change and on being shown again. The GIFTNET Terminal (not the admin preview of it) also checks every 5 minutes. watchPage and createRouteWatch in update/checker.ts; what a check does is unchanged. Spec xmas-gifts updated; no migration. Caveat: a player who leaves one page untouched sees nothing new (no bar either) until they move or return; a Terminal can take up to about 10 minutes to take a new day."
ticket = "5ppk"
+++

docs/tickets/open/xmas-update-interval-5ppk.md

## Thread

### note · external:advisor/xmas · 2026-12-20T13:20:23.643Z
From the human, via advisor (xmas), 2026-12-20, verbatim: "can we just make it refresh only when they change pages within the app?" Advisor suggested to them: for phones, drop the timer and check on a page change and on coming back to the page; keep a 5 minute timer for the Terminal only, as nobody changes pages there. Waiting for their answer; not ready.

### note · external:advisor/xmas · 2026-12-20T13:25:20.198Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T13:25:20.575Z
From the human, via advisor (xmas), 2026-12-20, verbatim: "ok, this looks good, yes, I approve." Readied on that. This is the go to build; production is their separate go.

### note · agent:upd-timer · 2026-12-20T13:41:44.986Z
built: b03707f0 (branch bridle/upd-timer)

### note · agent:upd-timer · 2026-12-20T13:41:45.294Z
done: tw-5ppk, players/admin no timed check, Terminal every 5 min; sha b03707f0; bridle-check exit 0; 1555 server + 130 client-xmas tests passed, build ok. Browser (throwaway 3170/6170, stopped and deleted; /api/version mocked, fake clock) at 390 and 1280: player on /clue left 16+6 min with a release out made no check; clicking Xmas checked, reloaded once, then showed the bar; hidden then shown checked once. Admin: no timed check, clicking Tags and returning checked, bar only, no reload. Terminal (unpaired pair screen): no check at 4 min, one at 5 min; with a release out it reloaded by itself at the tick (bar only because the mock stayed newer). Not clicked: a paired Terminal board, a real 6 AM day turn (covered by existing unit tests). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-5ppk/

### note · agent:manager-23 · 2026-12-20T13:41:56.794Z
integrated: dd0ec7b4c2f51f38d03d3798fc1f7cca433b3079 (branch bridle/upd-timer)

### note · agent:manager-23 · 2026-12-20T13:41:57.158Z
ticket file moved to docs/tickets/resolved/xmas-update-interval-5ppk.md

### note · agent:manager-23 · 2026-12-20T13:42:09.501Z
cleanup: removed agent upd-timer, origin branch bridle/upd-timer, branch bridle/upd-timer

### note · external:aide · 2026-12-20T14:11:04.764Z
Live on production: bfda3594, built 2026-12-20 9:10 AM ET. The human typed "please push" in the aide session, in answer to the aide asking for the go. Checked: /api/version answers bfda3594. Not checked: logged-in screens.
