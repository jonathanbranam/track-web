---
id: tw-uj63
title: "Xmas admin: retire an entire assigned present (and un-retire)"
kind: feature
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-qtwb, tw-cv98]
resolved: 2026-11-29T02:49:27Z
---

## The ask

The human, 2026-11-28 ~9:45 PM ET via aide (verbatim), after the tw-qtwb push: "ah, it's looking pretty good, but I should be able to "retire" an entire assigned present as well"

tw-qtwb added Retire for tags (reserved forever, un-retire possible). Extend that to a whole assigned present, in the xmas admin:

1. **Retire a present**: on the present (its Edit view, or its row in the Gifts list), a Retire action with a confirm.
2. **What retiring does**: the present and its record (what it is, recipient, paper, scan history) are kept, not deleted. Its tags become retired the same way as tw-qtwb's tag Retire (IDs reserved forever, never reissued), and scanning either of its tags behaves as a retired tag does today.
3. **Where it disappears**: a retired present no longer shows on players' pages, or in the admin's default Gifts list; the admin can still find it (e.g. a "Retired" filter or section).
4. **Un-retire** restores the present and its tags exactly as before.

Follow tw-qtwb's existing retire model; don't invent a second one. Admin-only. Lands on dev; production needs the human's push.

Assumptions (aide's, not the human's; the human may correct on the thread): items 2-4 above.

related: tw-qtwb, tw-cv98
