---
id: tw-xaem
title: "Xmas finale: the TV falls back to the ordinary status board while the finale is on"
kind: bug
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-gwfk, tw-cr6w]
resolved: 2026-12-20T14:11:19Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-20, who is testing the finale on the preview. Needed for the finale, 12/24.

### The human's words, 2026-12-20 about 8:52 AM ET (verbatim)

> also bug report: after a restart, giftnet exited the finale even though the finale is still on

> (testing on the preview site right now)

### What was found (read only, preview database and code)

- The finale was still on (`xmas_finale.is_on = 1`). The game on the screen was the quiz, **ended early** at 8:51:29 ET.
- While the finale is on, `finaleScreen` (`src/utils/xmasFinaleKinds.ts`) answers `board` when the current game was ended early, or when nothing is current and any game has been played. The TV then shows the same status board as on any other day, with nothing to say the finale is on. The spec asks for this ("the status board (when asked for, or after a game is ended early)").
- So to the family it looks as if the finale ended. This is the likely cause.
- The finale's state is in the database, so a server restart alone should not change the screen. The preview's server restarted at 8:48 ET (tw-pwva landing) and the TV browser was paired at 8:49:21. What was on the TV before that restart is not known: the stored runs all start after it.
- Not known: which restart the human means (the preview's server, or "Start over" on the Remote). The advisor has asked.

### What to build

- While the finale is on, the TV never falls back to the ordinary status board by itself. With no game on the screen it shows a finale screen. The status board shows only when the Remote asks for it, and then says that the finale is on.
- tw-gwfk (planned) builds that between-games finale screen. Do this with it, or just before it with the "The finale has begun" screen reworded for later on; don't build two screens.
- The Remote's "On the TV:" line says what is really shown.
- Change the spec to match.

### Done when

- Server tests: finale on with a game ended early, with a played game and nothing current, and after the server restarts: the finale screen each time; the status board only after "Show the status board".
- A browser check of the TV through a server restart, during a game and between games: it comes back to the same finale screen. Screenshots.
- On dev and the preview, data kept. Production is the human's separate go.
