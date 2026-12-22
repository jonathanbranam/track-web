---
id: tw-5jzg
title: "Xmas finale: pictures on the TV (v1, due Wed 12/23 noon)"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-22T17:48:24Z
---

## The ask


Pictures on the TV during a finale step. Two puzzles in the draft need one: a broken score display (dead segments), and a test pattern that a paper viewfinder lines up with. Named by the advisor from the human's puzzles; the human approved building it on 2026-12-22.

Advisor's proposal for v1:

- The admin API takes a picture (PNG or SVG) for a finale puzzle, and can replace it. The advisor makes the pictures.
- The TV shows it large. For the viewfinder it is shown at an exact, repeatable size: full screen, or a set share of the screen's width, never cropped, never rescaled by other content, nothing over it. The paper card is cut to match.
- Whatever is on the TV can be brought back: from the Remote, any picture already reached can be shown again.
- Pictures not reached yet are not fetchable by players or the TV (no guessable public URL).

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.



## Build notes (orchestrator)

- Show an SVG only as an image (`<img>`), never inline, and refuse other file types and very large files with a clear message.
- The picture route checks each time that its puzzle has been reached: refused to players and the TV before that, whatever the address.
- Replacing a picture shows on an open TV without a manual reload.
- State on the thread the exact size rule for the viewfinder picture (share of screen width), so the paper card can be cut to match.
- Build order: tw-7j5b, then tw-5jzg, then tw-hpsd, then tw-6a6f. The first three share xmasPuzzleStep.ts, PuzzleStep.tsx and RemotePage.tsx, so they run one after another.
- Avoid a migration: finale game settings are already JSON. If you find you need one, say so on this thread before you build it (the human must back up production first).
- The design note in the notes repo may not be readable from this machine. This ticket is enough for v1; choose the simplest thing where it is silent and say what you chose on the thread.
- Click it through on your own throwaway instance, never on the preview: the human plays there.
