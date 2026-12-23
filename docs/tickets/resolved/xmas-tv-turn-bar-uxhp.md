---
id: tw-uxhp
title: "Xmas TV: a bar at the bottom that fills until the next screen"
kind: feature
created: 2026-12-22
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-hbmf]
resolved: 2026-12-23T01:21:16Z
---

## The ask

The human, 2026-12-22 about 6:36 PM ET, via aide, verbatim: "One more request for the leaderboard terminal. Simple and not critical: have a bar at the bottom that slowly fills on each page when unpaused; it is syncrhonized with the screen switch, so players can see how long until the next screen switch."

### Today

The everyday TV board (`client-xmas/src/terminal/Board.tsx`, `useTurns`) switches panels at `turns.until`: 20 s by itself (`PANEL_MS`), 60 s after a button or arrow key (`HAND_MS`), and a paused screen moves on after 5 minutes (`PAUSE_MS`), all in `terminal/logic.ts`. Nothing on screen shows how long is left.

### Wanted

- A thin bar along the bottom of the board, on every panel. It starts empty when a panel comes up, fills steadily and is full exactly when the screen switches.
- It runs off the same `turns` timing that switches the panel, not a timer of its own, so it is right after previous/next by hand (60 s) too.
- Paused: no filling bar. On Play it starts again from empty, for whatever time that panel then has.
- Only one panel: no bar.
- Quiet: it doesn't cover or move anything, and the panels still fit with no scrolling. Only the everyday board, not the finale screens.

### Done when

- A test that the bar's length of time matches the turn's: by itself, after a hand change, paused, and after Play.
- Looked at on a throwaway instance at 1920x1080 and 1280x720.
- On dev and the preview. Low priority, not critical: it must not hold up the finale work. Production on the human's go.
