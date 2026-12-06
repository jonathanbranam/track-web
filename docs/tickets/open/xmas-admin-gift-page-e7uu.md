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

### Tweak 2: status stands out in the Gifts list

The human, 2026-12-06 ~4:55 PM ET via aide (verbatim): "can we have a different style in the gift list for status; i'm not sure the easiest here; maybe just a color or highlight on status? I'm usually looking for different statuses when I'm skimming the list"

Today each card in the Gifts list (`client-xmas/src/admin/GiftCard.tsx`) shows `Status: <label>` in plain grey text like the other lines.

- Show the status as a colored pill/badge so each of the six statuses (`STATUSES` in `client-xmas/src/admin/logic.ts`) is told apart at a glance while skimming. Default chosen by the aide: one distinct color per status, progressing roughly from "not started" to "done" (e.g. Not purchased red/grey, Ordered amber, Delivered blue, In hand teal, Wrapped violet, Under the tree green), readable on the dark card.
- Keep the label text (color is an aid, not the only cue). Put the color map in one place so the gift page and PickGift can reuse it later; using it there too is fine but not required.
- Check at phone size (390x844) with a list showing several statuses.
