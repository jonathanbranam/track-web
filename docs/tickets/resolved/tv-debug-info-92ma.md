---
id: tw-92ma
title: "xmas TV: a faint (i) by the board's controls opens a debug popup (resolution, version)"
kind: feature
created: 2026-12-23
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T14:59:12Z
---

## The ask

The human, to the aide, 2026-12-23 morning ET, verbatim: "I have one more small request if we can get it in this morning as a verification - Can we add an unobstrusive button in the terminal that is like a faint (i) or (?) in a circle that I can press to get some debug info about the terminal itself? It doesn't have to be everywhere, maybe something on the leaderboard near the forward, pause, back controls. We could put some basic debug popup there. Just have it pop up, show the info and clicking anywhere outside the popup dismisses it."

"The main thing I really want to veriy is the reported resolution on the TV. We could also include basic debug like the version and commit info that we have in admin, if that's easy enough."

**Due: this morning, 2026-12-23.** It is for checking the real TV before the finale on 12-24 (no pushes to `main` that day).

## What to build

- On the TV's board (`/terminal`), a faint (i) in a circle beside the previous / pause / next buttons (`.tv-controls`, `ScreenButton` in `client-xmas/src/terminal/Board.tsx`). Fainter than those buttons, and it must not move or shrink them or the board. Only there, not on the finale's screens.
- Pressing it opens a small popup. A press anywhere outside closes it. (Aide's suggestion: Escape closes it too, if that is simple.)
- In the popup, big enough to read from the couch:
  - **Resolution**, first and largest: the page's size (`innerWidth` x `innerHeight`), the screen's (`screen.width` x `screen.height`), `devicePixelRatio`, and the page size multiplied by it. Read live, so it follows a resize.
  - **Version**: commit, commit time and build time from `/api/version`, as the Admin app shows them, times in US Eastern. If that request fails, the resolution still shows.
  - The browser's user agent, small (aide's suggestion; leave it out if it gets in the way).
- Client only: no new route, no migration. Nothing about puzzles, answers or players in it.

## Check

- On a throwaway instance's `/terminal`, at 1920x1080 and 1280x720: the popup opens, its numbers match the window, a press outside closes it, and the three buttons still work.
- The board looks the same as before apart from the new mark. Screenshots of both.

## Landing and release (aide)

- The human is testing the finale on the preview's TV page now: hold this in its branch, off `dev`, until the aide says the preview is clear.
- `main` and `dev` had the same code at 260c206e. No production go yet: the aide asks the human.
