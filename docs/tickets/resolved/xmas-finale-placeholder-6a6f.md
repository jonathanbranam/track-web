---
id: tw-6a6f
title: "Xmas finale: a placeholder finale on the preview to play through (due Wed 12/23 noon)"
kind: chore
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-7j5b, tw-5jzg, tw-hpsd]
related: []
resolved: 2026-12-22T18:22:53Z
---

## The ask


Load a placeholder finale on the preview, so the human can play the whole thing through from start to end and change it. After the systems list, test mode and pictures tickets are on the preview (filed together with this one, 2026-12-22).

- The eight systems of "Sequence, draft 1" in order, with obvious fake answers (TEST1, TEST2, ...), one hint each, a placeholder picture for the display and the test pattern, a short test mode sequence, and a fake trunk code at the end.
- The last step is a scan in order of six memory modules (six test tags).
- Post on this thread the steps to run it: how to connect a TV, the fake answers, and how to reset it and play again.
- The preview only, never production.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.



## Build notes (orchestrator)

- Systems in order: POWER, LAMPS, SOUND, WIRING, SELF-TEST, DISPLAY, MECHANICAL, MEMORY. At least two are open at once early on; SELF-TEST uses test mode; MEMORY is the scan in order. If advisor/finale has posted a different layout on this thread, use theirs.
- This only ADDS to the preview (rule dev-servers): no wipe, no re-seed, no reset of players or play history, no change to finale games already there. Look at what is there first and say on the thread what you added.
- Leave the preview's finale switch and restore switch as they are. Turning the finale on is a step for the human in the written instructions, as is resetting it.
- First play the whole thing from start to end on a throwaway instance with the same content, loaded by the same script or requests, including a reset and a second play.
- Build order: tw-7j5b, then tw-5jzg, then tw-hpsd, then tw-6a6f. The first three share xmasPuzzleStep.ts, PuzzleStep.tsx and RemotePage.tsx, so they run one after another.
- Avoid a migration: finale game settings are already JSON. If you find you need one, say so on this thread before you build it (the human must back up production first).
- The design note in the notes repo may not be readable from this machine. This ticket is enough for v1; choose the simplest thing where it is silent and say what you chose on the thread.
- Click it through on your own throwaway instance, never on the preview: the human plays there.
