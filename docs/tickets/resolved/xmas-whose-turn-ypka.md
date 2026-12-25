---
id: tw-ypka
title: "Xmas: whose turn is next in present opening"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-9gpd]
related: [tw-9gpd]
resolved: 2026-12-25T14:37:47Z
---

## The ask

In Present opening the Christmas app should say whose turn it is and which present to open, going round the family.

The human, 2026-12-25 (Christmas morning, verbatim):

> ok, last request, maybe it should go in the terminal rebuild ticket, is that still waiting? hasn't started?
>
> basic round-robin that tries to keep everyone's remaining gifts the same, and respects ordering and "open together" it's an algorithmic, best-effort solve (the solve may be impossible, which is fine). Ordering is set somewhere in admin (the easiest place to set i think)..

The terminal ticket (tw-9gpd) had started, so this is separate and builds on it. It is only of use while presents are being opened, today. Keep it basic. Details marked (advisor) are not the human's words.

Then, a few minutes later (verbatim):

> ordering is also best effort, so it will tell someone to open 2 gifts this round to try to even things out

> e.g if 3 people have 2, 3, 4 gifts each, it would take 2 rounds to open all gifts, trying to keep max of two at once for any person

## Whose turn is next

One pure function on the server that answers the next few turns, and each person's own next one, given the presents, the turn order, and the current round.

**A round is fixed when it starts; only the presents suggested in it are updated.** The human first said "everything has to be re-evaluated when someone opens a gift", then settled on: "maybe the round should be fixed? I think the only thing I was worried is if Alice is supposed to open gift ABC and then she opens it early for some reason, what happens? I would maybe fix a round and only update the possible gifts to open".

- Fixed for the round: who is in it, in which order, and how many each opens. The next round is planned from what is left when this one is done.
- Updated on every opening and "Mark unopened": which presents are suggested. One already suggested stays while it is unopened and can still be opened, so that it does not change while someone fetches it.
- Any present someone opens in the round counts toward their number, before their turn or on it, suggested or not. Alice opens ABC early: with one to open she is done and passed over when her turn comes; with two, she is offered one more. If she opens more than her number, she is done for this round and the next one's plan takes it into account.
- "Mark unopened" on one opened in this round gives that turn back.
- Stored: the turn order, the round's plan, and what was opened in it. If the plan is lost, a new round starts.

- **Round robin:** the turn goes to the next person in the turn order after the one whose turn was last, over and over. Someone with none left, or with nothing that can be opened now, is passed over.
- **Evening out:** a turn is one present, or two at most, so that everyone finishes in about the same round. When a round starts, work out how many rounds are left: half of the most anyone has, rounded up, or the fewest any person has (dogs aside) if that is more. Each person's turn in that round is what they have left divided by the rounds left, rounded up. (the formula is the advisor's; it must give the human's example)
  - 2, 3, 4: 2 rounds. Round one: 1, 2, 2. Round two: 1, 1, 2.
  - 3, 3, 3: 3 rounds, one each.
  - 4, 10: 5 rounds; the first opens 1 a round and is done after four, the second 2 a round.
- A set may take someone over two in a round; that is fine.
- When a turn is two, it stays that person's turn until both are opened: "Open 2 this round", then "1 more".
- **Open after:** a present that waits for an unopened one is not offered.
- **Open together:** a set is offered whole, on the turn of any of its people, and counts for each of them. It is not offered while any of its presents waits for one outside the set. Its people keep their own places in the round. (advisor)
- **Which present:** the human, 2026-12-25: "for the "picking gift" for a person, it should know the number of remaining rounds and try to pick gifts that are ordered for that person". So, for each present or set the person could open now, count the rounds that what waits for it still needs (its longest "open after" chain, through other people's presents too; two of one person's own can go in one turn) and compare with the rounds left. The one with the least room to spare goes first. On a tie, one in an order for that person before one in no order, then by paper and box ID, so that the answer does not jump about between polls. Presents in no order fill the turns that are left. (how it is worked out is the advisor's)
  - Someone with 4 presents and 4 rounds left, 3 of them in an order: the 3 are started at once and the loose one comes last.
  - A chain that needs more rounds than are left is started at once and runs over; that is fine.
- Dogs take turns like anyone. Everyone's presents and those with no recipient come last. (advisor)
- **Best effort:** greedy, one turn at a time, no search for a perfect solution. If nothing can be opened by the rules (the orders and sets contradict each other), offer the next person's anyway, and say what it waits for. It must never fail or loop.

"Present to open" is `toOpen` in `src/routes/xmasPresents.ts`, where the chains and sets are also worked out.

## Where it shows

- **Terminal**, Present opening: the "Next up" screen of tw-9gpd becomes this, and comes first. Large: "Bob's turn", "Open 2 this round" when it is two, with box ID, paper and size of each, or the people and presents of a set, "Open together". Under it, smaller, the next few turns, each with the name and the box ID, paper and size of what is suggested, so that people can find theirs while they wait. The human: "when "bobs next" it shows the next people and their box id, paper, and size on the screen? That's perfect". How many is for the worker to find out: "the terminal can just show the next N people where that is what the worker discovers fits. It doesn't need to show an entire round or anything." Readable from the sofa comes before more people, and none is cut off; a set of several people among the next ones is "Open together" with the names.
- **Admin's Xmas morning page** (`/opening`): the same at the top, each box ID linking to its present.
- **Players' phones** (the human, 2026-12-25: "and how does this get to the players? on the terminal and on their phone?", and "yep, keep things moving so people can prep. also on their own phone it should list their "next gift(s) to open" so they can prepare"): at the top of the home page in Present opening, above their presents, kept up by the list's own polling, a box that is always there while they have any left:
  - It lists what is suggested for their own next turn, whoever's turn it is now: each present by box ID, paper and size, linking to its page, or the people and presents of a set. "2 this round" when it is two.
  - Headed "Open next" and made to stand out when it is their turn; before that "Your next gift to open" ("gifts" for two or a set), with whose turn it is now, and "You're next" when that is so.
  - If their next one still waits for another person's present, it is listed all the same, with what it waits for.
  - Everyone in a set sees it as their turn. No banner on other pages. View As shows what that player gets.
- A set for two or more people leads to "Begin opening together" (tw-rmtc) through its present page, if that has landed; nothing more is needed here.
- **Only a suggestion.** The human: "should be both. and they can still do wahtever they want it's just a suggestion: "Open next" but they can ignore it of course". Nothing is enforced and nothing warns or asks because a present was not the suggested one. Opening another of one's own presents counts as that turn just as well, and the round goes on from there. The rest of one's presents stay listed below as always.

## Setting the turn order

On the Xmas morning page, a "Turn order" list of everyone presents can be for (family, Dad, dogs), changed by dragging or with up and down buttons: `client-xmas/src/order/DragOrder.tsx` does this already. It saves by itself. Until it is set, the order of the recipients list is used; someone new goes at the end. Keep it in the system settings document, so no migration, and make sure saving the other System settings does not lose it.

## Checks

- Unit tests of the function: equal counts go round in order; 2, 3 and 4 are done in 2 rounds, 3, 3 and 3 in 3 rounds of one each, 4 and 10 in 5; never more than two a turn except in a set; someone opening the suggested one before their turn, with one and with two to open; opening more than their number; the round's numbers not changing in the middle of it; marking one unopened; and someone opening another of their own than the one suggested; a chain within one person and across two, each finished within the rounds left when it can be; two chains, the tighter one first; a chain longer than the rounds left; a set of 6 people with 2 presents each; a set waiting for a present outside it; a contradiction (a set whose present waits for one that waits for the set); dogs; the last present; and that opening every turn it offers, one after another, always ends with none left.
- Server tests: the order saved by the admin only; nothing of it on the Terminal outside Present opening, and never what a gift is.
- A browser check on a throwaway instance: set the order, then open several presents and watch the Terminal, at both TV sizes, and two players' phones follow, each with its own next presents before, on and after its turn, all changing within a few seconds of any present being opened.
- Update `openspec/specs/xmas-gifts/spec.md` and `openapi.yaml`.

## Landing

- It builds on tw-9gpd. It must not hold up any of this morning's other tickets.
- Merge to `dev` and restart the preview; the human said on 2026-12-25 "yes, preview safe to restart any time thx". Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
