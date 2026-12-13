---
id: tw-pw8m
title: "Xmas: admin unlocks a present early; recipient Everyone"
kind: feature
created: 2026-12-13
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-cxmj, tw-kesc]
related: [tw-d64k]
resolved: 2026-12-13T12:52:54Z
---

## The ask

Admin-only: let presents be opened before Christmas, one at a time, by unlocking them.
Builds on the opening mode (parent tw-d64k) and slightly changes it (see "Effect on the
opening mode" below).

The human, 2026-12-13 (verbatim):

> great, so this is a separate ticket but will build and maybe inform/change the design here slightly. Some presents will be actually opened before Christmas. This is an admin-only feature. I see two approaches:
>
> 1. As the admin, I can mark a present as "opened" any time same as the user doing it.
> 2. admin can "unlock" a present marking it ready to be opened. That will make the present show up for the recipient when they are logged in "You have an unlocked present"
> 3. whenever a present is unlocked, the recipient can see the Box ID, paper, and size
> 4. I think this adds a need for "recipient: any/all" option. I will use that for clue boxes and other presents that are general. Then I can unlock a clue/puzzle gift for anyone to open rather than needing to pick a specific recipient.

## Design (advisor proposal from the human's points)

- **Mark opened (admin, any time, any phase):** a "Mark opened" button on the admin gift page,
  beside the Undo from slice tw-v6xw. Sets `opened_at` / `opened_by` as a player's Open does.
- **Unlock (admin, any time, any phase):** an "Unlock" toggle on the admin gift page, stored per
  gift (`unlocked_at`, nullable; locking again clears it).
- **What an unlocked present does:** its recipient, when logged in, gets a banner "You have an
  unlocked present" (reuse the existing new-since-last-visit banner) and sees it in their
  presents list with box ID, paper and size. Its present page (scan or typed box ID) works for
  them as in the opening phase: details, warnings (open-after, open-together) and Open.
- **Nobody else learns anything.** For anyone but its recipient, an unlocked present behaves
  exactly as today before the opening phase (the broken-system page; no gift details).
- **Recipient "Everyone":** a recipient choice for general presents and clue/puzzle boxes. An
  unlocked Everyone present shows to every family member, and any of them may open it.
  In the admin per-person view (tw-kesc) Everyone is its own row; family counts count it once.
  It must not be confused with "no recipient" (an unassigned gift), which stays as it is.
- **Effect on the opening mode:** one idea, "unlocked", drives the present page and the player's
  list. The opening phase means every present is unlocked for its recipient; a per-gift unlock
  does the same for one present earlier. Presents already opened early do not count as remaining.

## Open questions

None blocking. Sizes stay S / M / L.
