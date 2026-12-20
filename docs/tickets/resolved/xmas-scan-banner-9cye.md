---
id: tw-9cye
title: "Xmas gift scan page: put the clue banner at the top"
kind: fix
created: 2026-12-20
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T14:49:11Z
---

## The ask

From the human, via advisor (gift-puzzle), 2026-12-20 9:36 AM Eastern, looking at a screenshot of `/g/<publicId>` on the preview (a player at phone size, after scanning a box that has a message for them):

> The only issue here is the gift scan page that clue banner is at the bottom and hard to notice

And, 2026-12-20:

> On a phone that is likely off screen below the fold

**Wanted on production today:** the boxes go under the tree today and the family scans them tonight.

### What is wrong

"A clue is waiting for you. Read it." is below the whole GIFTNET card (`GiftLinks` in `client-xmas/src/player/GiftView.tsx`, used by `ScanPage.tsx`). At the top there is only the small general "1 new clue. Tap to see." banner, above "3 new games to play".

### What to build

- When the scan opened a clue for this player, show "A clue is waiting for you. Read it." above the GIFTNET card, and make it stand out. Not at the bottom as well. The home link stays where it is.
- Don't also show the general "1 new clue" banner on that page for that same clue, so there is one clear thing to tap. If there are other new clues too, or if leaving it out needs more than a small change, keep the general banner and say so on the thread.
- A gift with no clue for the player looks exactly as it does now, and nothing hints that a clue exists (also when a present's clue still waits for a puzzle, tw-pwva).
- The same holds for a scanned place clue, if it uses the same link: the link goes on top there too.
- Client only: no server change, no migration.

### Done when

- A test for the page's order and for the gift without a clue, in the way client-xmas tests are written now.
- A browser check at 390x660 (iPhone Safari with its toolbars showing), with the "new games" banner above it: the clue banner is fully visible without scrolling. Also a gift without a clue, before and after: the same. Screenshots named on the thread. Use a throwaway instance; on the preview, the player Bob has a clue at `/g/rkpm` and none at `/g/vghx`.
- The xmas-gifts spec and the changelog updated.
- On dev and the preview, data kept. Production is the human's separate go.

Model: Sonnet. Small: one worker, no extra options.
