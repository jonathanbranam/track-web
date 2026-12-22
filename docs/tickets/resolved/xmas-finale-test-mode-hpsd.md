---
id: tw-hpsd
title: "Xmas finale: test mode, started from the phones (v1, due Wed 12/23 noon)"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-5jzg]
related: []
resolved: 2026-12-22T18:01:49Z
---

## The ask


A test mode for the finale's pinball machine. The human, 2026-12-22: "I like putting the machine in test mode. [...] The test mode would be something the users engage with through their phones and the right sequence of something (anything) would enable test mode which could then provide a new answer or clue. They can trigger it repeatedly if they don't get the clue on the first play through."

Advisor's proposal for v1:

- On the phones' finale page: the machine's service panel, a few buttons (draft: LEFT FLIPPER, RIGHT FLIPPER, START, COIN). Any family player can enter the sequence, all on one phone. The sequence is a setting.
- Wrong: that phone says so and clears; try again at once. It never locks.
- Right: the TV shows SELF-TEST running, then the test's result (a setting: a picture and/or text) for a set time (draft 5 minutes), with a way to run it again. The phone that started it sees that it is running.
- **It can be started again any number of times,** by anyone, also after its puzzle is solved.
- The result in the draft is a test pattern the family holds a paper viewfinder up to, so the picture must stay still on the TV with nothing drawn over it while it shows.
- It counts as a repaired system (the systems ticket) the first time it runs.
- The Remote can start and stop it.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.



## Build notes (orchestrator)

- The result picture is the finale picture of tw-5jzg, shown under its fixed size rule with nothing drawn over it (no restore bar, jeer line or list) while the result is up.
- The sequence is never sent to a phone; the server checks it. A wrong one starts no wait: the "waits after wrong answers" rule does not apply here.
- Two phones entering the right sequence at once start one run. A run survives a reload of the TV and a server restart.
- Build order: tw-7j5b, then tw-5jzg, then tw-hpsd, then tw-6a6f. The first three share xmasPuzzleStep.ts, PuzzleStep.tsx and RemotePage.tsx, so they run one after another.
- Avoid a migration: finale game settings are already JSON. If you find you need one, say so on this thread before you build it (the human must back up production first).
- The design note in the notes repo may not be readable from this machine. This ticket is enough for v1; choose the simplest thing where it is silent and say what you chose on the thread.
- Click it through on your own throwaway instance, never on the preview: the human plays there.
