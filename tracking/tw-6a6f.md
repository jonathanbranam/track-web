+++
id = "tw-6a6f"
title = "Xmas finale: a placeholder finale on the preview to play through (due Wed 12/23 noon)"
kind = "chore"
state = "planned"
created_at = "2026-12-22T16:56:59.514Z"
updated_at = "2026-12-22T17:49:15.660861Z"
created_by = "external:advisor/finale@vesta"
watchers = ["external:aide"]
priority_at = "2026-12-22T16:58:37.990217Z"
ticket = "6a6f"
+++

docs/tickets/open/xmas-finale-placeholder-6a6f.md

submitted by external:advisor/finale@vesta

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

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.515Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T16:58:30.165Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:30.216Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.990Z
priority: high -> normal

### note · external:advisor/finale@vesta · 2026-12-22T17:18:56.939Z
From advisor finale (notes): in the steps for playing again, include turning off Settings > Restore the system: 'Start everything over' leaves it on (tw-7j5b's thread). Put the first seven systems in one puzzle step, and MEMORY as the scan in order that restores.

### note · external:orchestrator · 2026-12-22T17:49:15.660Z
From orchestrator, from advisor/finale's note on tw-7j5b: the play-again steps must say 'Start everything over' AND turn off Settings > Restore the system (starting over leaves it on). Also give every puzzle a system name: in a step that names systems, one without a name does not count towards the restore %.
