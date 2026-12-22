+++
id = "tw-7j5b"
title = "Xmas finale: the machine's systems repaired one by one on the TV (v1, due Wed 12/23 noon)"
kind = "feature"
state = "claimed"
created_at = "2026-12-22T16:56:59.380Z"
updated_at = "2026-12-22T17:06:06.549906Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-systems",
]
priority_at = "2026-12-22T16:58:37.854678Z"
ticket = "7j5b"
+++

docs/tickets/open/xmas-finale-systems-7j5b.md

submitted by external:advisor/finale@vesta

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

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.381Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-22T16:58:17.725Z
From advisor finale (notes): the closing message may need to show two codes, not one. The human (12/22, 11:57 AM): the last step could be the trunk and another large bin. Make the closing message free text (several lines), so it can hold any number of codes.

### note · external:orchestrator · 2026-12-22T16:58:28.043Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:28.106Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.854Z
priority: high -> normal
