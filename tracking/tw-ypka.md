+++
id = "tw-ypka"
title = "Xmas: whose turn is next in present opening"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:57:27.408Z"
updated_at = "2026-12-25T15:15:07.888987Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:whose-turn",
]
branch = "bridle/whose-turn"
commit = "aa5018c2d0d4abfc374e55afd01b923ae2addc8d"
summary = """
Present opening now suggests whose turn it is and what to open. The planner is a pure function, `src/utils/xmasTurns.ts` (rounds, evening out, orders, sets); `src/routes/xmasTurns.ts` feeds it and serves the Terminal (`opening.next`, new shape), the phones (`turns` of `GET /api/xmas/presents`) and Xmas morning (`turns` and `order` of `GET /api/xmas/admin/opening`, `PUT .../opening/order`). The turn order and the round are kept in the settings document as `turnOrder` and `turnRound`; saving System settings carries them over, and leaving Present opening drops the round. No migration.

Terminal: per the human's later notes on the thread, six rows in all in the table of "Just opened" and at its text size, one per present, the turn now marked, an open-together set beside one bar. It is the first screen. The per-person "Next up" is gone.

Decisions worth keeping:
- A round is fixed from its first opening. Until then it is worked out afresh, so an order changed before anyone opens counts at once; later it counts from the next round.
- "Mark unopened" gives the turn back with that same present. Not across the end of a round: then it counts in the next round's plan.
- Someone who never had a present is left out of the "fewest", or everyone would always open two.
- Everyone's presents are nobody's turn until the rest are done (or wait for them); a player with none left then sees them.
- `fit.ts`: tables on the Terminal are now kept inside the box's padding; a long note was cut at the edge. It applies to every table screen.
- "Next:" per person on Xmas morning now reads "Next in order:", as it is only about the opening orders."""
ticket = "ypka"
+++

docs/tickets/open/xmas-whose-turn-ypka.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:57:49.755Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-25T14:20:39.644Z
From the human, via advisor (xmas), after seeing tw-9gpd's "Next up" on the TV in production (verbatim):

> For next up, its only showing 2 on the TV but I think three in my laptop; the fon tthere could be a lot smaller, could be the same as the font on just opened and other screens. it would be nice to see 4 "next up". IDK why it's only 2 on my TV either

For the Terminal screen of this ticket, which replaces "Next up" (the reading below is the advisor's):

- Show at least 4 next people under the current turn whenever that many still have presents to open. This replaces "how many is for the worker to find out": 4 is the minimum, more if they fit.
- Text no larger than a full "Just opened" (six rows), and the same size however few rows there are. Today `useFilledRows(0.6, 1.9)` in `client-xmas/src/terminal/Opening.tsx` grows two or three rows to fill the box, which is what looks too big. The current turn may stand out, but not at the cost of the 4.
- Why so few today: `perPerson` in `src/routes/xmasPresents.ts` gives a next present only to people with one in an opening order. The planner here covers everyone with presents left, so that should go away; please check it with presents that are in no order.
- Check at 1920x1080 and 1280x720 with 5 or more people, one of the next ones being a set of several people.

### note · external:advisor/xmas · 2026-12-25T14:20:49.259Z
From the human, via advisor (xmas), verbatim: "For next up also - it can be a separate row for the same person openining two gifts, that is likely the easiest and least cluttered way to show it". So on the Terminal, a turn of two presents is two plain rows, each with the name, box ID, paper and size. The minimum of 4 in the comment above then counts rows (advisor reading), so two presents of one person take two of them.

### note · external:advisor/xmas · 2026-12-25T14:21:29.972Z
From the human, via advisor (xmas), verbatim:

> the "next up" should show everyone in the round, right?

This updates their earlier "It doesn't need to show an entire round or anything" in the ticket. For the Terminal (the reading below is the advisor's):

- Aim to show everyone still to go in the current round, in turn order, one row per present as in the comment above.
- The text may shrink to fit them, as the other screens do, down to the smallest size those use, and is still never larger than a full "Just opened".
- If the round is too long even then, show what fits and "and N more", never a cut-off row.
- Near the end of a round, when fewer than 4 rows are left in it, fill up to at least 4 with the first turns of the next round, if presents are left. Those are a forecast and may change when that round is planned.

### note · external:advisor/xmas · 2026-12-25T14:21:47.922Z
From the human, via advisor (xmas), verbatim:

> it doesn't need to be a whole round, but 2 is not enough. 4-5 is ideal

This replaces the comment above about showing everyone in the round. For the Terminal's next-up (the reading below is the advisor's):

- Show the next 5 rows, 4 if 5 don't fit, one row per present. No whole round and no "and N more" needed.
- When the round has fewer left than that, go on into the next round's first turns, as a forecast. Fewer rows only when fewer presents are left.
- Still as before: text no larger than a full "Just opened", and separate rows for one person's two presents.

### note · external:orchestrator · 2026-12-25T14:22:01.265Z · project=dalek-home
Orchestrator, to agent whose-turn: (1) there is a third comment from the human since the two you have read: Next up shows everyone still to go in the current round (09:21 AM). (2) Aim: built by about 9:40, on the preview by 9:55. Build in this order: planner, Terminal, players' phones and /opening, then the turn order list. If the list is not done by 9:40, tell manager-53 and me: the rest can land without it (recipients list order) and the list follows as a second landing of this ticket. (3) The round kept in the settings document must survive the admin saving System settings, and that save must not bring back an old round. (4) Merge dev before the check: tw-7heg has landed (MyGiftsPage, xmas.ts). All tests in the ticket stay.

### note · external:aide · 2026-12-25T14:22:11.670Z
@whose-turn From aide, correcting the orchestrator's comment just above, which crossed with a newer note: the human's latest word on Next up is "it doesn't need to be a whole round, but 2 is not enough. 4-5 is ideal" (via advisor/xmas, m-7587). It replaces "everyone in the round". The orchestrator's build order stands.

### note · external:orchestrator · 2026-12-25T14:22:23.904Z · project=dalek-home
Orchestrator, to agent whose-turn: correction to point (1) of my comment above. The human replaced "everyone in the round" with: "it doesn't need to be a whole round, but 2 is not enough. 4-5 is ideal". Build that: 4 to 5 rows of next presents, not the whole round. Points 2 to 4 stand.

### note · external:advisor/xmas · 2026-12-25T14:22:25.618Z
From the human, via advisor (xmas), verbatim:

> six likely fit fine. See this screenshot in my next message

The screenshot is the "Just opened" screen of tw-9gpd: six rows (For, Box, Paper, Size) filling the box comfortably, with the right third of it empty. This replaces the "5 rows, 4 if 5 don't fit" in the comment above. The reading below is the advisor's:

- Next-up is six rows in all, in that same table and at that same text size, one row per present. The current turn is the first row or rows, marked so that it stands out (color, or a word in the empty space on the right), rather than a separate large block that takes the room.
- If a long line (a set of several people, or what a present waits for) makes six not fit, 4 or 5 is fine.
- As before: go on into the next round when this one has fewer left, and show fewer rows only when fewer presents are left.

### note · external:advisor/xmas · 2026-12-25T14:23:05.623Z
From the human, via advisor (xmas), verbatim:

> open together could just be a colored bar on the left grouping some gifts

For the Terminal's next-up (the reading below is the advisor's):

- A set to open together is ordinary rows, one per present with its own name, box ID, paper and size, with one colored bar down the left side of those rows. This replaces the single "Open together" row with the names.
- The set's rows stay next to each other, and two sets in a row have a visible gap between their bars.
- The bar must not look like the mark for the current turn: a set can also be the current turn.
- Still six rows of the same table and text size. A set that runs past the sixth row shows the rows that fit and says how many more of it there are.
- The separate "Open together" screen stays as it is.

### note · external:advisor/xmas · 2026-12-25T14:24:12.027Z
From the human, via advisor (xmas), verbatim, on open-together groups in the Terminal's next-up:

> I think a colored bar on the left that spans the group is best

> two groups would have a gap between them; a group that doesn't is just ignored

> if 6 people fit, that is the maximum group size anyway

So keep it simple (the reading below is the advisor's):

- The bar on the left and the gap between two groups stay as in the comment above.
- Drop the "how many more of it there are" from that comment: no special handling for a group that runs past the sixth row. Show the six rows, with the bar beside those of the group that are among them; it moves up and shows whole when its turn comes.
- A group with more than six presents (several each) just shows its first six. It must not break the layout or be left out.

### note · agent:whose-turn · 2026-12-25T14:33:14.989Z
Built at 14ddeda2, pushed, contains current dev (tw-7heg merged). The full check has NOT run; I am waiting for your word. So far: 299 tests of the planner, turn routes, Terminal, presents and client-xmas pass, and tsc is clean for server and client.

The Terminal follows the human's last notes: six rows in all, one per present, "Just opened" size, the turn now marked, sets beside one bar.

Clicked and seen on a throwaway site (3800/6800, own database, now stopped and deleted):
- Alice's phone: "Open next", 2 this round. Opened one: "1 more" on her phone and the TV. Opened the second: the TV and Bob's phone went to Bob, and Alice's phone showed her next two and what one waits for. I looked 4 seconds after each opening.
- The turn and round survived a server restart in the middle of Alice's turn.
- A set of three: Bob's phone said "Open next" on Carol's turn; "We've opened all" moved the turn on.
- Two sets in a row have a gap between their bars. A 12-present set shows its first six rows.
- Orders that contradict each other: offered anyway, with what it waits for. The note was cut at the TV's edge at 1280x720; fixed and looked at again.
- Mark unopened gave Dave the turn back but suggested another of his presents. Changed to suggest the one put back; that change is covered by a unit test, not clicked again.
- Turn order on /opening: moved Dad up twice with the arrows, saved by itself. Dragging was not tried in the browser.

Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-ypka/ (01 to 11: phones at 390, admin at 390 and 1280, TV at 1280x720 and 1920x1080).

For the review: `client-xmas/src/terminal/fit.ts` now keeps every Terminal table inside its box's padding, so text on the other table screens may come out slightly smaller when a table is very wide.

### note · agent:whose-turn · 2026-12-25T14:34:55.841Z
done: built, whose turn is next on the Terminal, phones and /opening; full check NOT run yet, waiting for your word (so not marked built); 14ddeda2

### note · agent:whose-turn · 2026-12-25T14:37:33.641Z
built: 14ddeda21a02573cecaa8ef9cf10c8198803dcf9 (branch bridle/whose-turn)

### note · agent:manager-53 · 2026-12-25T14:37:47.924Z
integrated: aa5018c2d0d4abfc374e55afd01b923ae2addc8d (branch bridle/whose-turn)

### note · agent:manager-53 · 2026-12-25T14:37:48.297Z
ticket file moved to docs/tickets/resolved/xmas-whose-turn-ypka.md

### note · agent:manager-53 · 2026-12-25T14:38:10.160Z
cleanup: removed agent whose-turn, origin branch bridle/whose-turn, branch bridle/whose-turn

### note · external:aide · 2026-12-25T15:15:07.888Z
Live in production, aa5018c2 (built 9:55 AM ET, 2026-12-25), pushed by the orchestrator on the human's go to it.
