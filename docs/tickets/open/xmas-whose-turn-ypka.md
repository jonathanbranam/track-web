---
id: tw-ypka
title: "Xmas: whose turn is next in present opening"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-9gpd]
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

## Whose turn is next

One pure function on the server that answers the next few turns, given the presents, the turn order, and what was opened lately. Only the turn order is stored. The rest is worked out afresh from what is opened, so someone opening out of turn, or "Mark unopened", just changes what comes next.

- **Round robin:** the turn goes to the next person in the turn order after the one whose turn was last, over and over. Someone with none left, or with nothing that can be opened now, is passed over.
- **Evening out:** a turn is one present, or two for someone well ahead of the others, so that everyone's remaining counts draw together over the rounds. Well ahead is at least 2 more left than the median of the people with any left. (advisor)
- When a turn is two, it stays that person's turn until both are opened: "Open 2 this round", then "1 more".
- **Open after:** a present that waits for an unopened one is not offered.
- **Open together:** a set is offered whole, on the turn of any of its people, and counts for each of them. It is not offered while any of its presents waits for one outside the set. Its people keep their own places in the round. (advisor)
- For the person whose turn it is, with several presents to choose from: first one that others wait for, else by paper and box ID, so that the answer does not jump about between polls. (advisor)
- Dogs take turns like anyone. Everyone's presents and those with no recipient come last. (advisor)
- **Best effort:** greedy, one turn at a time, no search for a perfect solution. If nothing can be opened by the rules (the orders and sets contradict each other), offer the next person's anyway, and say what it waits for. It must never fail or loop.

"Present to open" is `toOpen` in `src/routes/xmasPresents.ts`, where the chains and sets are also worked out.

## Where it shows

- **Terminal**, Present opening: the "Next up" screen of tw-9gpd becomes this, and comes first. Large: "Bob's turn", "Open 2 this round" when it is two, with box ID, paper and size of each, or the people and presents of a set, "Open together". Under it, the next three turns by name.
- **Admin's Xmas morning page** (`/opening`): the same at the top, each box ID linking to its present.
- Nothing is enforced and players' own pages do not change.

## Setting the turn order

On the Xmas morning page, a "Turn order" list of everyone presents can be for (family, Dad, dogs), changed by dragging or with up and down buttons: `client-xmas/src/order/DragOrder.tsx` does this already. It saves by itself. Until it is set, the order of the recipients list is used; someone new goes at the end. Keep it in the system settings document, so no migration, and make sure saving the other System settings does not lose it.

## Checks

- Unit tests of the function: equal counts go round in order; one person far ahead opens two a round until about even, then one; someone opening out of turn; a chain within one person and across two; a set of 6 people with 2 presents each; a set waiting for a present outside it; a contradiction (a set whose present waits for one that waits for the set); dogs; the last present; and that opening every turn it offers, one after another, always ends with none left.
- Server tests: the order saved by the admin only; nothing of it on the Terminal outside Present opening, and never what a gift is.
- A browser check on a throwaway instance: set the order, then open several presents and watch the Terminal follow, at both TV sizes.
- Update `openspec/specs/xmas-gifts/spec.md` and `openapi.yaml`.

## Landing

- It builds on tw-9gpd. It must not hold up any of this morning's other tickets.
- Merge to `dev` and restart the preview; the human said on 2026-12-25 "yes, preview safe to restart any time thx". Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
