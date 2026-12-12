---
id: tw-5p33
title: "Xmas admin: link gifts that must be opened together"
kind: feature
created: 2026-12-12
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3gsy]
resolved: 2026-12-12T22:20:37Z
---

## The ask

The human, 2026-12-12 via advisor (verbatim): "I need a new feature for this, and that's that some of the gifts are related or the same and need to be opened at the same time. I needed a flag or somehow a way to link gifts together. For example, I have three gifts for three boys that all need to be opened together. Right now, the important thing is just adding the connections between them. I guess it's like, for a gift, it can list an array of other gifts that should be opened at the same time."

### What to build

Record the connections, and let the admin see and edit them. "This" is the Christmas site (client-xmas, `src/routes/xmas.ts`).

- Each gift has a list of the other gifts to open with it, empty by default.
- The link goes both ways, and the linked gifts are one set: linking A to B and C means each of the three lists the other two. Adding a gift to a set links it to all of them; removing it unlinks it from all of them. (Advisor's reading of "all need to be opened together".)
- Any gifts can be linked, whoever they are for, with or without a tag.
- Admin gift page: an "Open together with" list (name and recipient, each opening that gift), with a way to add gifts (search, as elsewhere in the admin) and remove them.
- Admin Gifts list: a small mark on linked gifts.
- Admin API: every gift returned includes the array of linked gift ids, and the gift PATCH can set it. It works with the API token as the other gift admin routes do (tw-3gsy), because the Notes Aide loads gift data that way. Unknown ids and the gift's own id are refused with a clear message.
- Deleting a gift takes it out of its set. Retiring keeps the link.
- Existing gifts and their data are untouched by the migration. Production and the preview hold the human's real content.
- Update `openapi.yaml`, and `llm-context.md` if it describes the gift fields.

### Not in this ticket

No change for players: nothing shown on the scan page or My gifts, and no effect on clues, scans or unlocks. The human said the connections are what matters right now. No links in the JSON import either.
