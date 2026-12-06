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
resolved: 2026-12-06T22:40:32Z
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

### Tweak 3: the "Saved" note under Status and Paper

The human, 2026-12-06 ~5:00 PM ET via aide (verbatim): "yes - the "Saved" under status and paper - I don't like it; For one, it never goes away and two it takes up room; I'm not sure bets solution maybe a toast popup or just make it go away after 10 seconds?"

On the gift page (`client-xmas/src/admin/GiftDetail.tsx`, `saved` / `paperSaved`), picking a Status or Paper shows "Saved" on its own line under the dropdown, and it stays until the page changes.

- Default chosen by the aide (simplest of the human's two ideas): no toast. Show "Saved" **inline on the same row** as the field's label or dropdown, so it takes no extra vertical room and nothing shifts, and **clear it after 10 seconds** (the human's number). Picking again restarts the 10 s. Clean up the timer on unmount.
- "Not saved: ..." errors are unchanged: they stay until the next try, since the human must see them.
- Check at phone size (390x844): pick a status, see Saved beside it, gone after ~10 s, no layout jump; same for Paper.

### Tweak 4: remove the Box ID "Look up"

The human, 2026-12-06 ~5:05 PM ET via aide (verbatim), asked "do we need a BOX ID "Look up" any more?" and, after the aide noted the search box already finds a whole box ID (top of the list, Enter opens it, tw-dgth): "it feels duplicative with the search; let's remove it"

- In `client-xmas/src/admin/GiftListPage.tsx`, remove the Box ID input + "Look up" form, its error line, and the highlighted `found` GiftCard, plus the now-unused state/handler (`boxId`, `found`, `lookupError`, `lookUp`) and any imports only they used (e.g. `cleanBoxId`, `adminApi.giftByBoxId` on the client, if nothing else uses them).
- Leave the server route `GET` gift-by-box-id alone (the notes aide's API may use it; it is in llm-context.md / openapi.yaml).
- Known trade-off the human accepted: a retired gift is found by box ID via "Show retired" then search.
- Check at phone size (390x844): the list page has no Box ID field; typing a box ID in search and pressing Enter still opens that gift.
