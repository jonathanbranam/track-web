---
id: tw-4krn
title: "Xmas admin: show the scanned tag's ID on the 'Link this tag to this gift?' screen"
kind: fix
created: 2026-12-07
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-07T01:33:32Z
---

## The ask

The human, 2026-12-06 ~8:15 PM ET via aide (verbatim): "also after scanning a tag as admin on the "link tag to this gift" i would like it to show the tag id as well as the box ID"

In `client-xmas/src/admin/AdminGiftPage.tsx` (the armed branch, "Link this tag to this gift?"), after the admin taps Scan on a gift and then scans a blank tag, the screen shows the gift's box ID large, its note/recipient, and (if replacing) the old tag's ID, but not the ID of the tag just scanned (`publicId`).

The ask:
- Show the scanned tag's ID (`publicId`) on that screen alongside the box ID, clearly labelled so the two aren't confused (e.g. "Tag ABCD -> Box XY12", or the box ID large with "Tag ABCD" just under the heading). Monospace, readable at a glance.
- Keep the existing "Replaces tag ..." line for the old tag.
- Check at phone size (390x844) with an armed gift opened on a blank tag (typed /g/<id> link is fine; note that a physical scan wasn't tried).
