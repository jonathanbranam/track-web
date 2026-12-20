---
id: tw-pjbs
title: "Xmas: an opened present drops out of the gift counts and the scanned list"
kind: fix
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T23:40:11Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-20 about 6:25 PM ET. The family is opening and throwing away puzzle-solution presents, so nobody can reach 100%. Not urgent: the human, "This is not urgent." Normal priority.

### The human's words (verbatim)

> I'm saying people are opening their solution presents and then tossing them so we need a solution for that. A present that has been opened needs to be removed from the list so people can hit 100%. Also those gifts should properly be marked opened if they aren't.

> Yeah, it's no problem. I can definitely mark them open through the API, and we can fix that up. That's not a problem. The main thing is that I just want, when a present is opened, just delete it from the scanned list. I don't care, doesn't matter. I just want it removed from the scanned list. It doesn't need to be registered anymore because it's been opened.

Marking the opened presents is the human's, over the existing admin API (`POST /api/xmas/admin/gifts/:id/opened`). Not part of this ticket.

### What to build

A present with an opened time (`openedAt` set) is treated like a retired one for every gift count and scanned list, for everyone:

- Not counted in "Family progress", "Your progress", the share that starts the puzzle, the leaderboard's gift figures (registered, registered first, family totals, numbered first finds) or overall completion's gift percent: neither in the total nor in anyone's found count, whether or not they scanned it.
- Not shown on a player's My gifts list (their scanned presents) or wherever else a player's scanned gifts are listed and numbered.
- It follows the opened mark as it is now: un-marking it (`DELETE .../opened`) brings it back.

Keep the scan rows in the database: hide and don't count, don't delete. Nothing else changes: clues already received stay received, the present page and opening still work, and the admin's gift pages still show its scans.

Check that no clue label ("From gift 3") breaks when a numbered gift drops out of the list.

### Done when

- Server tests: an opened present leaves both totals and the player's count; a player who had scanned it drops it too; un-marking restores it; a retired present unchanged.
- On dev and the preview, data kept. To production on the human's go.
