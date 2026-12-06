---
id: tw-ezdk
title: "Xmas admin: one New gift button that opens a page with every way to add a gift"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-e7uu]
related: [tw-e7uu]
resolved: 2026-12-06T22:45:19Z
---

## The ask

The human, 2026-12-06 ~5:10 PM ET via aide (verbatim): "ok. hrm.. I have used the import so i haven't had to mess with those; I feel like there should just be one button for a new present/gift whatever that opens a new page, not inline, and then supports all of the options"

The aide proposed the design below; the human, ~5:15 PM ET: "ok, then release e7uu and file a new ticket for the new present/gift flow; thanks!"

Today the top of `client-xmas/src/admin/GiftListPage.tsx` has three inline controls: **New present** (toggles a "Tag ID or link" box; Open goes to `/g/<publicId>`, where a blank tag offers New present), **New gift (no tag)** (inline `GiftForm`), and **Import JSON** (inline `ImportGifts`).

The ask:
- Replace all three with **one "New gift" button** on the Gifts list that navigates to a new page (e.g. `/gifts/new`), not inline.
- That page offers, clearly labelled:
  1. **Has a tag**: type the tag ID or its `https://xmas.branam.us/g/` link (today's New present behaviour: unknown -> "No such tag"; blank tag -> its new-present form; tag already in use -> opens it).
  2. **No tag yet**: the gift form (today's New gift (no tag)); on save, open the new gift's page as today. A tag can be linked later with Scan on the gift page.
  3. **Import JSON**: today's ImportGifts, moved here; after import, a way back to the list.
- Back from `/gifts/new` returns to the list with its filters (tw-xb9j keeps them in the URL).
- Lands after tw-e7uu (which removes Box ID Look up from the same file); rebase on it.
- Check at phone size (390x844): each of the three paths works end to end; the list page shows only the one button above the filters.
