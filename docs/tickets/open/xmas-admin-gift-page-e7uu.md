---
id: tw-e7uu
title: "Xmas admin gift page: Replace tag goes below the details, between Clue and Retire"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The human, 2026-12-06 ~4:45 PM ET via aide (verbatim): "also, it's great to have "Scan" button at the top, but after it is scanned and the button changes to "Replace tag" that should go below the properties; after "clue" and before "retire" buttons"

Follows tw-a4vf (Edit then the tag block at the top). In `client-xmas/src/admin/GiftDetail.tsx` the tag block sits at the top in both states: untagged shows the Link a tag / Scan block, tagged shows one collapsed "Replace tag" button.

The ask:
- **Untagged gift**: no change. Edit, then the Scan / Link a tag block, stay at the top.
- **Tagged gift**: the collapsed "Replace tag" button (and the block it opens) moves below the properties, between "Clue in this present" and "Retire present".
- Scanning a tag on an untagged gift: once it links, the page shows the tagged layout (Replace tag down between Clue and Retire).
- Retired gifts: keep whatever Replace tag does today for them; don't add it where it isn't now.
- Check in a browser at phone size (390x844), both an untagged and a tagged gift.
