---
id: tw-22m3
title: "Xmas finale: story screens on the TV, and a log of them on the phones (v1, due Wed 12/23 noon)"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-6a6f, tw-hpsd]
resolved: 2026-12-22T19:49:07Z
---

## The ask

Tell the finale as a story on the TV, and let the players read it again on their phones. The human, 2026-12-22, 12:56 PM (via advisor finale): "Keep in mind this should tell a coherent story and we can include story beats as printed text on paper or interstitial screens on the TV. They should also be reviewable by the players using their phones if anything contains a useful clue."

Advisor's proposal for v1:

- **Story screens on the TV.** Between games the `message` kind does this today. New: a story beat inside a puzzle step, shown when a system is repaired: what ELF says (the puzzle's `gives`), then Rudy's reply (a new optional setting per puzzle). About 15 seconds, then back to the systems list by itself. If two systems are repaired close together, one after the other.
- **Memory step (scan in order):** an optional line from Rudy for each right item, shown as its light comes on.
- **A log on the phones:** on the finale page, a list of everything shown so far, in order: story messages, clues of open puzzles, hints shown, and what each repaired system gave. It stays for the whole finale, whatever game is up, and after the end.
- Only what has already been shown is in the log or in any player response; the secrecy rules below apply.

The text for all of it is on the thread of tw-6a6f (the placeholder finale).

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Build notes (orchestrator)

- Order: after tw-6a6f, so the human can play the placeholder as early as possible. One worker at a time: this touches PuzzleStep.tsx, TvFinale.tsx, PlayPage.tsx and xmasPuzzleStep.ts.
- The story beat never delays the game: puzzles stay open and answers are taken while it shows. It gives way to a test or a picture somebody starts, and a TV reload during a beat does no harm. The restore ending and closing message still show as now.
- The log is worked out from what is already kept (runs, solves, hints shown), not from a new table. Avoid a migration: if you find you need one, say so on this thread before you build it (the human must back up production first).
- The log must hold up when the Remote solves or finishes something, and it is empty again after Start everything over. If what each system gave is already on the phone page, show it once, in the log, not twice.
- Finales without the new settings look and work as now.
- Last step, after landing and the preview restart: add the rudy and fade lines from the tw-6a6f thread to the placeholder finale on the preview, with the same script that loaded it. Settings of a running game cannot be changed: if the human is in the middle of a play-through, do not reset it; say so on this thread and wait. No wipe, no re-seed, no reset of players or play history; leave the finale and restore switches as they are.
- Click it through on your own throwaway instance, never on the preview: the human plays there.
