+++
id = "tw-xaem"
title = "Xmas finale: the TV falls back to the ordinary status board while the finale is on"
kind = "bug"
state = "planned"
created_at = "2026-12-20T13:53:02.427Z"
updated_at = "2026-12-20T14:03:08.915325Z"
created_by = "external:advisor/xmas"
watchers = ["external:aide"]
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
