---
id: tw-gwfk
title: "Xmas finale: restore progress on the TV, with ELF and Rudy reacting"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-cr6w]
related: []
resolved: 2026-12-20T14:10:56Z
---

## The ask

Between the finale's steps, the TV shows how close the system is to being restored. ELF grows more excited and Rudy more desperate as it goes.

**Design being agreed with the human.** Don't ready it without their go.

### The human's words, 2026-12-18 (verbatim)

> For the finale, we should have somewhere on the screens, at least when we're not in a game, when we're on the finale type of screen, an indication of progression to restoring the system. As we move through the progression of steps, Elf becomes more enthusiastic about solving it, and Rudy becomes more desperate to stop us.

> say there are 12 steps in the finale

Earlier: "most of the games, potentially all of the games, will advance the state of the puzzle room, and then we may just throw in a few fun games as well, just for a joke."

The rest is the advisor's proposal.

## What to build

- **Each step in the list counts towards the restore, or is just for fun** (a setting; it counts unless set otherwise).
- **SYSTEM RESTORE n%**, a large bar: solved steps that count, out of all that count and aren't skipped. A percentage doesn't say how many steps are left. It never goes down: if a change to the list would lower it, it holds until it catches up. 100% only when the system is restored.
- **The finale screen** replaces the status board between steps while the finale is on: the bar, the last thing solved, and ELF and Rudy talking. The phones' page shows the bar too. During a step, a thin bar at the edge of the TV.
- **Moods** follow the percentage, in four bands: 0 to 24, 25 to 49, 50 to 74, 75 to 99. Each band has its own lines for ELF and for Rudy, editable by the admin as the taunts are, with a built-in set to start. The look follows too: Rudy's red gives way to ELF's green band by band.
- **When a step is solved**, the bar moves on the TV and ELF or Rudy reacts.
- **The ending:** when the step that restores the system is solved, the bar fills to 100%, Rudy's last words break up, the screen goes dark for a moment, and ELF comes back in the restored look. About 20 seconds, with no input.

## Done when

- Tests: the percentage with fun, skipped, ended-early and reordered steps; it never goes down; 100% only when restored; the band's lines; neither the list nor the number of steps is in any TV or player response.
- Checked in a browser at TV and phone sizes, one screenshot per band and of the ending, saved and named on this thread for the human.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated. On dev and the preview; production needs the human's go.
