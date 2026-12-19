+++
id = "tw-cz39"
title = "Xmas: Scan every tag, then drag into order (by Tue 12/22 6 AM)"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T23:34:07.508Z"
updated_at = "2026-12-19T23:42:16.178041Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:scan-order",
]
priority = "urgent"
priority_at = "2026-12-19T23:35:08.020609Z"
ticket = "cz39"
+++

docs/tickets/open/xmas-scan-then-order-cz39.md

submitted by external:advisor/gift-puzzle@vesta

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

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T23:34:07.510Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-19T23:35:07.974Z
From the human, via advisor (gift-puzzle), relayed by aide and advisor xmas: the human said yes to sending this to be built; their words are quoted in the ask. Readied on that go by external:orchestrator, who added 'Done when', the buttons beside dragging, and the Monday midday target. Production is still the human's separate go.

### note · external:orchestrator · 2026-12-19T23:35:08.020Z
priority: normal -> urgent

### note · external:orchestrator · 2026-12-19T23:35:14.980Z
readied by external:orchestrator
