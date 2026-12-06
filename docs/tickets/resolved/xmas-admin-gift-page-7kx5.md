---
id: tw-7kx5
title: "Xmas admin gift page: paper as an instant-save dropdown, like Status"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T21:24:07Z
---

## The ask

The human, 2026-12-06 ~4:15 PM ET (verbatim):

> i'd like the wrapping paper to be an instant saving dropdown on the main page same as status; do that and then we'll push.

On the admin gift page's details (`client-xmas/src/admin/GiftDetail.tsx`), the Paper row becomes a dropdown that saves as soon as you pick a value, exactly like the Status row: the same "Saving..." / "Saved" text and the same error handling.

- Options: the paper list from `GET /api/xmas/admin/papers` (the nine standard papers plus any in use, lowercase), plus a "no paper" choice. If the gift's current paper isn't in the list, include it.
- New paper names are still typed in the Edit form; the dropdown only picks.
- Retired gifts show the paper as plain text, like Status.
- Browser-check at 390x844: pick a paper, see Saved, reload, and it's kept.

The human wants this in the same push as tw-3gsy and tw-a4vf.
