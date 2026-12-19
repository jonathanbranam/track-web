---
id: tw-cz39
title: "Xmas: Scan every tag, then drag into order (by Tue 12/22 6 AM)"
kind: feature
created: 2026-12-19
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T23:52:42Z
---

## The ask

From the human, via advisor (gift-puzzle), 2026-12-19. The human said yes to sending this to be built.
Needed: on the preview during Monday 12/21 so the human can try it, and on production (on their go) before Tuesday 12/22 6 AM ET.

The human's words (5:47 PM ET): "for putting them in order, I need to check on this, but my thinking is they scan the tag first. After they've scanned every photo, then the phone lets them drag them into different orders and then submit. There should similarly be a taunt when they do it wrong and a sort of delay until they can enter it again."

What it is for: Tuesday's Xmas puzzle. Five pictures on the mantel, each with a clue tag (/c/<id>).

The ask, as the advisor read it back to the human:
- Scanning: one puzzle of five tags, each scanned once, in any order, per player. The page shows how many they have found.
- Ordering: after the fifth, the player drags the five into order on the phone and submits. Each player on their own.
- Wrong order: a taunt from Rudy, then a wait that grows, as with typed answers (tw-kcpy; reuse it if you can). Never say which ones are in the right place.
- Right order: solves it and shows ELF's message as a clue, like a right star. It can be the solution of a story puzzle (mysteries), like a tag puzzle or a step.
- Before its launch time: scans say "You haven't unlocked this yet. Try again later." as the stars do.

Needed to make that work:
- Each item has a short name that players see on the drag screen (here, a person's name), apart from the admin's private label.
- The starting order on the screen is never the right one.
- The player can leave and come back: their scans are kept, and the drag screen is reachable from Clues and puzzles.
- The right order never reaches the browser before it is solved.
- Set up through the admin API, like tag puzzles; launch time and opensAfter as there.
- The preview's reset tool can clear one player's scans and tries for it.

Fallback if it can't be ready: a typed question, which works today. Please say by Monday afternoon if it will slip.
Related: the same reordering in the finale quiz (filed separately).

### Done when

- Server tests: each tag counts once per player and in any order; a tag scanned before the launch time gives the "unlocked" message and is not counted; no submit before all are scanned; a wrong order gets a taunt and a growing wait, and says nothing about which are right; the right order solves it once, gives the clue, and can solve a story puzzle; no player response carries the right order before it is solved; the first order shown is never the right one; one player's progress does not change another's.
- A browser check at phone width (390) with touch dragging, with screenshots: part scanned, the drag screen, a wrong order and its wait, solved. The order can also be changed without dragging (for example up and down buttons), so a phone that drags badly is not stuck. The page must not scroll away under a drag.
- openapi.yaml and the spec updated. On dev and the preview; a preview backup before the landing if there is a migration (next free number 0084).
- The drag screen is a component of its own, as tw-cqju (the finale quiz) will use it next. Build nothing else for tw-cqju here.

Schedule: on the preview by Monday 12-21 midday. Tell the orchestrator at once if that looks at risk; the fallback is a typed question, and the human needs to hear by Monday afternoon.
