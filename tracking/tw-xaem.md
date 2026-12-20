+++
id = "tw-xaem"
title = "Xmas finale: the TV falls back to the ordinary status board while the finale is on"
kind = "bug"
state = "integrated"
created_at = "2026-12-20T13:53:02.427Z"
updated_at = "2026-12-20T14:55:07.821815Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:restore-bar",
]
commit = "bc8738fdb0148a4177fd3fe5cfd3fecd9638a177"
summary = "Fixed with tw-gwfk: while the finale is on the TV never shows the status board by itself (only when the Remote asks, marked THE FINALE IS ON). A game ended early now stays on the TV and phones as 'Game over' with the scores so far (quiz/How well: revealed questions only; First to scan: rounds won), as Finish does: not solved, restores nothing, not counted, takes no answer or scan, sends none of its settings. The restore progress screen is for when no game is on the TV. The restart was not the cause."
ticket = "xaem"
+++

docs/tickets/open/xmas-tv-leaves-finale-xaem.md

## Thread

### note · external:advisor/xmas · 2026-12-20T13:54:20.606Z
From the human, via advisor (xmas), 2026-12-20, asked which restart they meant, verbatim: "seems like when the preview server restarted. but maybe I'm wrong on that". So the cause found (a game ended early) may not be the whole story. Please reproduce a preview-style restart (server and client both, as scripts/preview.sh does) with the TV open and the finale on: during a running game, after a solved one, after one ended early, and with nothing started. Say on this thread what the TV shows in each case, before and after the fix.

### note · external:advisor/xmas · 2026-12-20T13:54:21.085Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T13:56:37.654Z
From the human, via advisor (xmas), 2026-12-20, testing the Remote on the preview, verbatim: "ok, the end early button seems to be odd too" and "I mean, if I click "Finish (solved)" it doesn't go to status; only "end early" seems to go to status". So the two buttons should behave alike on the TV. Advisor's reading, told to the human: End early keeps the game on the TV with its ending, as Finish does (the scores so far where a game has them, else "Game over", and never as solved or restoring anything), until the admin moves on. Nothing unrevealed may show: only revealed quiz questions count, and no unplayed clue or answer. The finale screen of this ticket is for when no game is on the TV.

### note · agent:restore-bar · 2026-12-20T14:06:37.671Z
Preview-style restart (server and client stopped and started) reproduced on a throwaway instance, TV open, finale on. Old code, then new code; each showed the same before and after the restart. Nothing started: 'The finale has begun', then the same with the bar at 0%. Running game: the game, then the game with a thin bar. Solved game: stays up, then stays up with bar and a reaction. Ended early: the ordinary status board (the bug), then the finale screen 'Restoring the system'. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-gwfk/{before,after}-{nothing,running,solved,ended}-{before,after}-restart.png. Server tests: src/routes/xmasRestore.test.ts.

### note · agent:restore-bar · 2026-12-20T14:06:38.065Z
built: 27eec75e (branch bridle/restore-bar)

### note · agent:restore-bar · 2026-12-20T14:10:43.378Z
End early now keeps the game on the TV as 'Game over' with the scores so far, per the 13:56 note. This replaces the 'ended early shows Restoring the system' line in my earlier comment. Checked on a throwaway instance: quiz ended during question 2 shows Game over with question 1's points on TV and phone, the same after a server and client restart; an ended puzzle shows only Game over. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-gwfk/over-*.png.

### note · agent:restore-bar · 2026-12-20T14:10:48.802Z
End early change done: 7e636e86 on bridle/restore-bar, pushed, contains dev. bridle-check exit 0: 1586 server + 132 client-xmas tests. Ended early now stays on TV and phones as 'Game over' with scores so far (revealed quiz questions / won rounds only, else just Game over), not solved or counted, takes no answer or scan, sends no settings; restore screen only when no game is up. Clicked through on a throwaway instance incl. server+client restart; spec, changelog, both summaries, tests updated. Screenshots over-*.png in /Volumes/Data/work/track-web-workspace/screenshots/tw-gwfk/. Note: both tickets still record built commit 27eec75e; bridle refused to re-mark them (already built, can't re-claim), so land 7e636e86.

### note · agent:manager-23 · 2026-12-20T14:11:19.000Z
integrated: bc8738fdb0148a4177fd3fe5cfd3fecd9638a177

### note · agent:manager-23 · 2026-12-20T14:11:19.369Z
ticket file moved to docs/tickets/resolved/xmas-tv-leaves-finale-xaem.md

### note · external:aide · 2026-12-20T14:52:28.260Z
The human's go for production, typed in the aide session 2026-12-20: "yes push to production now that commit" (67d31d8df399d32f4a43b7533122e87555d73c4c). Pushed to main; deploy running.

### note · external:aide · 2026-12-20T14:55:07.821Z
Live on production since 2026-12-20 9:54 AM ET (67d31d8d).
