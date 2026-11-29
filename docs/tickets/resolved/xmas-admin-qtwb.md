---
id: tw-qtwb
title: "Xmas admin: delete generated tags that have no gift"
kind: fix
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T02:27:14Z
---

## The ask

The human, 2026-11-28 ~11:40 PM ET via aide (verbatim): "Can I delete generated tags? That might be nice to be able to do."

Today there's no delete anywhere in xmas. On the admin Tags page:

1. **Delete a blank tag**: each blank (unassigned) tag can be deleted, with a confirm.
2. **Delete all blank tags**: one button, with a confirm that states the count.
3. **Tags with a gift can't be deleted** from here (the gift would lose its tag); say why. Deleting gifts is not part of this ticket.
4. **A deleted ID is never issued again.** It may already be written to a sticker, and a reissued ID would point that sticker at a different gift. Keep deleted IDs in the collision check (e.g. a tombstone or a deleted flag) so new public and box IDs avoid them, including the differ-in-2-positions rule.
5. Opening a deleted tag's URL shows the same "no such tag" page as an unknown ID.

Admin-only. Lands on dev; production needs the human's push.

related: tw-cv98, tw-cuv7
