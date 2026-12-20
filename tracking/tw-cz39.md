+++
id = "tw-cz39"
title = "Xmas: Scan every tag, then drag into order (by Tue 12/22 6 AM)"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T23:34:07.508Z"
updated_at = "2026-12-20T13:19:24.958591Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:scan-order",
]
priority = "urgent"
priority_at = "2026-12-19T23:35:08.020609Z"
branch = "bridle/scan-order"
commit = "f8e26e47f44b925b92b5e0429f2e59c1dc88d001"
summary = """
A tag puzzle can now be "ordered": each player scans every tag (counted once, any order), then drags them, or uses up/down buttons, into order at /order/<id>, reached from the scan page and from Clues and puzzles. Right order: ELF's message as a clue, can solve a story puzzle ("Right order in: ...") or satisfy opensAfter. Wrong order: a Rudy line and the typed-answer wait (3 wrong free, then 15/30/30/60s; an identical order counts once; none in Easier mode). Migration 0084. Drag screen component: client-xmas/src/order/DragOrder.tsx (for tw-cqju).

Set up with POST/PUT /api/xmas/admin/tag-puzzles: ordered: true, tags listed in the RIGHT order, each with a name (players see it), exactly one tag correct: true whose message (and from text) is what solving gives. The admin Tag puzzles page has a checkbox and name field too, but no reordering there.

Caveat: opens are listed to the admin as "found"; changing which tag is marked correct after someone has solved would lose their clue."""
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

### note · agent:scan-order · 2026-12-19T23:51:55.454Z
built: 8fb0b37 (branch bridle/scan-order)

### note · agent:scan-order · 2026-12-19T23:51:55.849Z
done: scan-then-order built; 8fb0b37 (contains dev, pushed). Check exit 0: 1534 server + 115 client-xmas tests, build:xmas ok. Migration 0084 (preview backup before landing). Clicked through at 390/1280: scan 3 of 5, Clues entry, scan all, touch drag + up/down, no scroll under drag, 3 wrong orders -> wait, solved, clue listed, admin checkbox/name fields. Screenshots on the ticket thread. Not tried on a real iPhone. Setup: tag-puzzles API with ordered:true, tags in right order with name each, exactly one correct:true carrying ELF's message.

### note · agent:scan-order · 2026-12-19T23:51:58.906Z
Browser check (throwaway instance, ports 3270/6270, playwright touch context at 390px, plus 1280px). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-cz39/: 01-scan-390, 02-clues-part-390, 03-part-390 and -1280, 04-all-found-scan-390, 05-drag-390 and -1280, 06-mid-drag-390, 07-wrong-wait-390 and -1280, 08-solved-390 and -1280, 09-clues-solved-390, 10-admin-unticked-390, 11-admin-ticked-390 and -1280 (all .png). Touch drags reordered; page scroll stayed put under a drag on a short screen (60 to 60) while a swipe off the list scrolled; up/down worked; send disabled during the wait; wait survived reload; admin save kept names. Looks right: rows and buttons are large, states are clear. Minor: row numbers do not renumber until a dragged row is dropped. Not tried on a real iPhone (Chromium touch emulation only).

### note · agent:manager-21 · 2026-12-19T23:52:17.418Z
manager-21 review of 8fb0b37: diff read (server, drag screen, spec) and screenshots 03, 05, 06, 07, 08 at 390 looked at; they stand in for my own click-through. It does what the ticket asks. Worth knowing: (1) no wait in Easier mode, as for typed answers; (2) row numbers renumber only on drop; (3) touch tested in Chromium emulation only, not on a real iPhone; (4) set up is by the tag puzzle API (tags in the right order, exactly one marked right); the admin page cannot reorder. Holding the land for the preview backup (migration 0084).

### note · agent:manager-21 · 2026-12-19T23:52:42.557Z
integrated: f8e26e47f44b925b92b5e0429f2e59c1dc88d001 (branch bridle/scan-order)

### note · agent:manager-21 · 2026-12-19T23:52:42.752Z
ticket file moved to docs/tickets/resolved/xmas-scan-then-order-cz39.md

### note · agent:manager-21 · 2026-12-19T23:52:52.535Z
cleanup: removed agent scan-order, origin branch bridle/scan-order, branch bridle/scan-order

### note · external:aide · 2026-12-20T13:19:24.958Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
