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

## Whose turn is next

One pure function on the server, given the presents to open, the turn order and who opened last, that answers the next few turns. Nothing is stored but the turn order: it is worked out afresh from what is opened, so someone opening out of turn, or "Mark unopened", just changes what comes next.

- A turn is one present, or a whole open-together set, which is one turn for all its people.
- Never offered while something can be opened: a present that waits for an unopened one ("open after"), or a set in which any present waits for one outside the set.
- Of the turns that can be taken, pick the one that leaves everyone's remaining counts closest to each other. In practice that is someone with the most left; a set counts for all its people at once.
- Not the same person twice in a row while another person has a turn that can be taken. (advisor)
- Ties go by the turn order, starting after whoever opened last, so with equal counts it is a plain round robin. (advisor)
- For the person picked, with several presents to choose from: first one that others wait for, else by paper and box ID, so that the answer does not jump about between polls. (advisor)
- Dogs take turns like anyone. Everyone's presents and those with no recipient come last. (advisor)
- Best effort: greedy, one turn at a time, no search for a perfect solution. If nothing can be opened by the rules (the orders and sets contradict each other), offer the person with the most left anyway, and say what it waits for. It must never fail or loop.

"Present to open" is `toOpen` in `src/routes/xmasPresents.ts`, where the chains and sets are also worked out.

## Where it shows

- **Terminal**, Present opening: the "Next up" screen of tw-9gpd becomes this, and comes first. Large: "Bob's turn", with box ID, paper and size, or the people and presents of a set, "Open together". Under it, the next three turns by name.
- **Admin's Xmas morning page** (`/opening`): the same at the top, each box ID linking to its present.
- Nothing is enforced and players' own pages do not change.

## Setting the turn order

On the Xmas morning page, a "Turn order" list of everyone presents can be for (family, Dad, dogs), changed by dragging or with up and down buttons: `client-xmas/src/order/DragOrder.tsx` does this already. It saves by itself. Until it is set, the order of the recipients list is used; someone new goes at the end. Keep it in the system settings document, so no migration, and make sure saving the other System settings does not lose it.

## Checks

- Unit tests of the function: equal counts go round in order; one person far ahead; no two in a row; a chain within one person and across two; a set of 6 people with 2 presents each; a set waiting for a present outside it; a contradiction (a set whose present waits for one that waits for the set); dogs; the last present; and that opening every turn it offers, one after another, always ends with none left.
- Server tests: the order saved by the admin only; nothing of it on the Terminal outside Present opening, and never what a gift is.
- A browser check on a throwaway instance: set the order, then open several presents and watch the Terminal follow, at both TV sizes.
- Update `openspec/specs/xmas-gifts/spec.md` and `openapi.yaml`.

## Landing

- It builds on tw-9gpd. It must not hold up any of this morning's other tickets.
- Merge to `dev` and restart the preview; the human said on 2026-12-25 "yes, preview safe to restart any time thx". Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
