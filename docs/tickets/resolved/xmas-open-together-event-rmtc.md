---
id: tw-rmtc
title: "Xmas: open together as an event on the phones and the Terminal"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-tfqe, tw-d7tt, tw-5p33]
resolved: 2026-12-25T14:07:59Z
---

## The ask

In the Christmas app, opening an "open together" set that is for more than one person becomes a shared moment on the phones and the Terminal (the TV): who needs which gift, everyone presses Ready, a countdown, OPEN.

The human, 2026-12-25 (Christmas morning, verbatim):

> the only other thing is a group "open together" functionality between phones and the terminal. For any "open together" with more than one person, it should be like an event thing where someone starts is "begin opening together" and then the terminal switch to show who needs to find which gifts, then everyone clicks "ready" and then the terminal does a count down from 3 or 5, then says OPEN

They want it today, while presents are being opened. Keep it to what is below. Details marked (advisor) are the advisor's choices, not the human's words; the human can change them.

## The flow

1. **Begin.** In Present opening, the page of an unopened present whose open-together set has unopened presents for two or more people who can press Ready (family players and Dad) shows a "Begin opening together" button above "I've opened it". Anyone in the family may press it. All other sets work as today, and the present page's own "I've opened it" stays as a way round. (advisor)
2. **Find.** The Terminal switches to "Open together": each person with their gifts of the set still to open, by box ID, wrapping paper and size. Whether or not it all fits on the Terminal, the phone of each person in the set gets a banner on every page within a few seconds, "Gift opening together: tap here". It opens a page for this group: their own gifts to find first and largest, then everyone else's by person (box ID, paper, size), who is ready, and a big "I'm ready" button. The one who began goes straight to that page. The banner goes when the event ends.
3. **Ready.** The Terminal marks each person READY as they press.
4. **Countdown.** When everyone is ready the Terminal counts down 5, 4, 3, 2, 1, large, one a second, then says **OPEN!** The phones say to look at the TV, then OPEN. 5 rather than 3 so that the TV, which asks the server about once a second, always has the start of it. (advisor)
5. **After.** At OPEN the whole set is marked opened. The Terminal keeps OPEN! up for about 15 seconds, then goes back to its board by itself. (advisor)

## Fitting on the Terminal

The human, 2026-12-25 (verbatim): "ok, so, for that "open together" IDK if all the people and gifts will fit on the terminal"

The real case, the human again: "One of them on the live site has 6 people with 2 gifts each". That one must fit in full, with box ID, paper and size for all 12 gifts (e.g. 3 cards across, 2 down). The shorter forms below are only for sets bigger than that.

Every person must always be on the screen with their READY mark: nothing cut off, no scrolling, no pages taking turns. The gifts give way first, as the group's page on each phone lists them all in full. (advisor)

- One card per person, in as many columns as fit, readable from the sofa.
- When it all fits: each gift on one short line, box ID, paper and size.
- When it does not: every card drops to box IDs only.
- When that does not fit either: every card shows only how many, e.g. "Alice: 4 gifts", and the screen says "Your gifts are on your phone". Someone who has no phone in the event (dogs, Everyone, no recipient) keeps their box IDs, as no phone lists them.
- All cards use the same form, picked by measuring, not by a fixed number of gifts. `client-xmas/src/terminal/fit.ts` already measures the board this way.
- A long paper name is shortened on the TV, never wrapped over several lines.

The human, on the phones: "We could: 1) measure and test; if it fits them fine 2) either way, the persons phone shoudl get a banner "gift opening together tap here" and that banner will open a page for this open together group showing the gifts."

## Rules (advisor)

- Dogs, Everyone and gifts with no recipient have nobody to press Ready: their gifts are listed on the Terminal and nobody waits for them.
- Someone without a phone at hand must not block it: anyone in the event can press "Start anyway", with one confirm, which goes straight to the countdown.
- Anyone in the event, and the admin, can cancel it before OPEN, with one confirm. Nothing is marked opened. One left alone for 10 minutes ends by itself.
- One event at a time: beginning another says who is already opening together.
- "You need to open box ID ABCD first" still warns on the present page and does not block, as today. Beginning with such a warning takes one confirm.
- Not offered outside Present opening or while the finale is on (the finale has the TV then). If the phase changes or the finale is turned on during an event, the event ends.
- View As sees it and changes nothing.
- With no Terminal connected it still works on the phones, countdown included.

## How (hints, the worker may do better)

- `client-xmas/src/finale/GetReady.tsx` has the finale's ready screens for the TV and the phone. Reuse them or their look; do not build this as a finale game, and do not change the finale.
- The event is short-lived, so it can live in server memory like the pairing codes (`src/utils/xmasPairing.ts`): no table, no migration. A server restart ends it.
- The Terminal asks for its board every 10 seconds, which is too slow to begin. In Present opening it should ask about every 2 seconds, and every second during an event. The server decides when the countdown began and sends the time left, so a TV or phone with a wrong clock still counts right.
- Marking the set opened must happen on the server at OPEN, once, even if no screen asks at that moment or several do.
- The Terminal's answer is an allow-list everyone can see. In Present opening whose present is whose is no longer secret, so names, box IDs, paper and size of this set are fine there, and only during the event.

## Checks

- Server tests: who is offered Begin (two people, one person with two gifts, one person and a dog); ready by all; start anyway; cancel; the time limit; one at a time; the set marked opened exactly once; refused outside Present opening, during the finale, outside the family and under View As; nothing of it in the Terminal's answer otherwise.
- A browser check on a throwaway instance with two players' phones and a Terminal, from Begin to OPEN! and back to the board, and once through cancel. Screenshots at phone width and at TV size (1920x1080 and 1280x720), the TV with a small set (2 people, 3 gifts), the real one (6 people, 2 gifts each, in full), a big one (8 people, 24 gifts) and long paper names.
- Update `openspec/specs/xmas-gifts/spec.md` and `openapi.yaml`.

## Landing

- Goes after tw-tfqe and tw-d7tt, which change the same present page. Neither waits for this one.
- Merge to `dev` and restart the preview, unless the human is testing there at that moment (rule dev-servers). Tell the aide when it is up.
- The human has their own sample data on the preview: do not reset, seed or change it.
- Production waits for the human's go.
