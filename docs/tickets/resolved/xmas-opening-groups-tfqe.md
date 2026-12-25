---
id: tw-tfqe
title: "Xmas: show opening order and open-together groups on a player's present list"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-25T13:39:39Z
---

## The ask

On a player's home page in the Christmas app, "Your presents to open" should show which presents are in an opening order and which are to be opened together.

The human, 2026-12-25 (Christmas morning, verbatim):

> let's make some quick updates to the preview for me to test out; I've got some sample data there for present opening.
>
> On the players home it should give an indication that the gift is in an order. Show the number of the gift in order and sort gifts that should be opened in order together (like a group by). Show an indication that this is part of an "open together" group and a count of them by Name. (Bob: 2, Alice: 1)

Then, a few minutes later (verbatim):

> also - add a next and prev on each present. The order is the same as the page.

They want to use it today, so keep it small: this list, and Prev and Next on the present page.

## What to build

The list is `client-xmas/src/player/OpeningList.tsx`, fed by `GET /api/xmas/presents` in `src/routes/xmasPresents.ts`. Today each present has only box ID, paper, size and recipient, sorted by paper and then box ID.

**In an order** ("open after" chains):

- Each present that is in an order shows its number in that order, e.g. "Number 2 in order".
- The number is its place in the whole chain, counting other people's presents and ones already opened, so it does not change as presents are opened. Retired gifts are passed over, as `chain()` does. The first of a chain is number 1 and is marked too.
- Presents of the same chain are listed next to each other, lowest number first, visibly as one group. Two gifts may follow the same one: they get the same number and stay in the same group.
- Presents in no order keep today's sorting. Ordered groups come first.

**Open together** (`openWith`):

- Each present in an open-together set shows that it is, with a count per person, e.g. "Open together: Bob: 2, Alice: 1".
- The count covers the set's presents not yet opened, including this one, so the viewer's own name is in it. Once this is the only one left unopened, the line goes.
- Everyone and no recipient are counted under the names the present page uses for them.

**Presents still locked for the viewer.** Outside Present opening the same list shows presents unlocked early. There it must not give away anything about a locked present: no names, box IDs, or per-person counts of locked ones. Showing neither mark whenever the chain or set holds a present locked for the viewer is enough. In Present opening everything is unlocked, so this does not come up.

**Prev and Next on the present page** (`client-xmas/src/player/PresentPage.tsx`):

- A present on the viewer's own list has Prev and Next, which go to the present before and after it on that list, in exactly the order the home page shows (use the server's order, don't sort again).
- No Prev on the first and no Next on the last.
- After "I've opened it" the present leaves the list, but Prev and Next on that page still go to its old neighbours that are still to open, so the viewer can carry on down the list.
- A present that is not on the viewer's list (someone else's, or opened before the page was loaded) has neither.

## Not in this ticket

The Terminal, the present page's warnings and buttons for opening, and the admin's Xmas morning page stay as they are. No migration.

## Checks

- Server tests: numbers across two people's presents, with an opened one and a retired one in the chain; grouping and sorting; counts by name, and after one of the set is opened; nothing about locked presents outside Present opening; View As gives the same as the player gets.
- A browser check at phone width on a throwaway instance: the list, and Prev and Next through the whole list, also straight after opening one.
- Update "Present opening" in `openspec/specs/xmas-gifts/spec.md`, and `openapi.yaml`.

## Landing

- Merge to `dev` and restart the preview, so the human can test it there. Tell the aide when it is up.
- The human has their own sample data on the preview for this: do not reset, seed or change it (rule dev-servers).
- Production waits for the human's go after they have tested it.
