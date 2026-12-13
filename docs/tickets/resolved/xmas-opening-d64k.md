---
id: tw-d64k
title: "Xmas: present-opening mode (third phase)"
kind: epic
created: 2026-12-13
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-13T19:50:02Z
---

## The ask

Build the present-opening mode for the Christmas site (client-xmas): a third
phase on `/system`, after Pre-launch and Live, switched on by hand on Christmas morning.

The human, 2026-12-13 (verbatim):

> working on the xmas site - we haven't built the "opening presents" UI actually I realized. So, we should scope that out. It would be enabled as the final mode I guess as part of system restored, or a second mode even. give me your thoughts on the code and flow.
>
> Here are some ideas:
>
> * generally we go round robin through the family to open presents
> * I could set the order or maybe it is just free-flow
> * everyone should see "X presents remaining to open"
> * admin (I) want to see a view of number of remaining presents per person
> * scanning now means "I'm about to open this"
> * Anyone can now also type in the BOX ID to look up a present and to click "opening"
> * we should have a sense of the size of a box, maybe XS, S, M, L, XL? to help people find presents quicker. Or just S M L?
>
> for opening, there a few constraints
>
> * some presents are related or spoilers and must be opened by several people at once, or by a single person together; we've built something for this
> * other presents should be opened in a specific order (1, 2, 3). Usually that means "one person, several presents in this order"  but it can be generic between people
> * when someone scans or types the BOX ID to open a present, it should give a warning about any of these conditions
> * e.g. "you need to open box ID ABCD first, wrapped in <paper> paper."
> * e.g. "this gift should be opened at the same time as the following: <person> <id> <paper>

Then, on the advisor's proposal:

> Good. a third switch is good, I agree.
>
> there is no "recipient" on the box. It's paper + box ID; that's a key concept for this entire project!!
>
> Puzzle boxes would all be opened before now. Or, if not, it means I gave up on the puzzle so NBD. ignore it

## Design agreed in conversation (advisor proposal, human agreed)

- **Phase:** a third phase `opening` next to `prelaunch` and `live`, switched by hand at
  `/system`, not by the stage dates. While it is on, the opening UI replaces games and clues.
- **A box is known by its paper and box ID only.** No recipient is on the box. Every place
  that points at a present names its paper and box ID (and size).
- **Privacy rule changes in this phase only:** the "No gift details for players" requirement
  is relaxed while the phase is `opening`: players may see box ID, paper, size and recipient.
  The spec should say so explicitly.
- **Size:** new gift field, S / M / L (advisor's recommendation; the human floated XS-XL, can
  revisit). Editable on the admin gift page and gift form.
- **Opened:** `opened_at` and `opened_by` on the gift, not a new status (status stays the
  buying-to-wrapping pipeline). Undo from the gift page.
- **Order:** `open_after` (one earlier gift per gift) on the admin gift page; chains give
  1, 2, 3 for one person or across people.
- **Scan or type a box ID** (any logged-in family member) lands on the present: recipient,
  paper, size, box ID, and an Open button. Warnings come before the button:
  - "You need to open box ID ABCD first, wrapped in <paper> paper."
  - "This gift should be opened at the same time as the following: <person> <id> <paper>"
- **Warnings, not blocks:** opening anyway takes one confirm.
- **Open-together sets** (tw-5p33, `openWith`): opening one asks to mark the whole set opened.
- **My unopened presents:** each player gets a list of their own unopened presents by
  paper, size and box ID, which is how they find them under the tree.
- **Everyone sees "N presents remaining to open"** for the family; refresh by polling every
  few seconds, no websockets.
- **Admin view:** remaining per person (dogs included), with each person's next-in-order.
- **Turn order:** free-flow; the admin calls turns from the admin view. No enforced
  round-robin.
- **Out of scope:** puzzle/clue boxes (all opened before this, or the puzzle was abandoned);
  the separate "whose gift is whose" finale.

Christmas is 2026-12-25: this has to be on production and rehearsed on the preview before then.
Do not reset or reseed the preview's content (rule dev-servers).
