---
id: tw-7j5b
title: "Xmas finale: the machine's systems repaired one by one on the TV (v1, due Wed 12/23 noon)"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-22T17:31:26Z
---

## The ask


The finale's TV shows a pinball machine (GIFTNET) whose systems are repaired one by one. The human, 2026-12-22: "the progress on the TV could show the machines systems being repaired one by one."

Advisor's proposal for v1:

- A list of systems on the TV, each FAULT until its puzzle is solved, then OK, with a short repair moment when it changes. Draft names, all settings: POWER, LAMPS, SOUND, WIRING, SELF-TEST, DISPLAY, MECHANICAL, MEMORY.
- It extends what exists (the restore screen and SYSTEM RESTORE n%, puzzle steps with symbols and hints). Each system is tied to a puzzle or a game; the simplest mapping is yours to choose.
- **Two or more puzzles are open at once.** Only one game is on the TV at a time today, so the list must work while several systems are being repaired in parallel. A system can also wait on others (not open yet).
- **What each repaired system gave stays readable** on the TV and on the phones for the rest of the finale, so a clue shown once is never lost.
- The last step restores the system and then shows a closing message with a code (the trunk's lock). The trunk is opened last. The code is a secret until then.
- The Remote can mark any system repaired and show its hints.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.



## Build notes (orchestrator)

- Suggested mapping, simplest first: no separate list to keep. A puzzle in a `puzzle` game, and any other finale game, may have an optional system name in its settings; the systems list is those, in order. So one puzzle step can hold several systems open at once, and MEMORY can be a `scan-order` game in the same list.
- A puzzle may wait on others in its step (a list of symbols). Until then its system shows as FAULT and not open yet, and nothing else of it (clue, hint) is sent.
- What each solved system gave shows on the TV with the list and on the phones' /play for the rest of the finale, also while another game is on.
- The closing message and its code must not be in any TV or player response before the system is restored. It stays on the TV after the restore moment, and a reload shows it again.
- Finales without system names look and work as now.
- Build order: tw-7j5b, then tw-5jzg, then tw-hpsd, then tw-6a6f. The first three share xmasPuzzleStep.ts, PuzzleStep.tsx and RemotePage.tsx, so they run one after another.
- Avoid a migration: finale game settings are already JSON. If you find you need one, say so on this thread before you build it (the human must back up production first).
- The design note in the notes repo may not be readable from this machine. This ticket is enough for v1; choose the simplest thing where it is silent and say what you chose on the thread.
- Click it through on your own throwaway instance, never on the preview: the human plays there.
