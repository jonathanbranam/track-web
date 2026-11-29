---
id: tw-4xyq
title: "Xmas admin: filter the Gifts list by person and by text"
kind: fix
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T02:10:31Z
---

## The ask

The human, 2026-11-28 ~10:50 PM ET via aide (verbatim): "looking good; additional ticket: add a dropdown that deafults to \"All\" and allows filtering to a specific persons gifts only when selected. also simple text filter that searches over all of the text in the item; id, gift name, paper, etc. there won't be more than 80 of these or so no need for any index or anything just a text search will be plenty fast"

On the admin Gifts list:

1. **Person dropdown**, default **All**. Picking a person shows only that person's gifts. Include an entry for gifts with no recipient yet (they can be recorded before the recipient is decided, tw-z74n).
2. **Text filter**: a plain, case-insensitive substring match over all of a gift's text: box ID, public ID, what it is, wrapping paper, recipient, note. Filters as you type.
3. Both filters combine. Client-side over the loaded list: no server query, no index (about 80 gifts).

Admin-only; players unaffected. Lands on dev; production needs the human's push.

related: tw-cv98, tw-z74n
