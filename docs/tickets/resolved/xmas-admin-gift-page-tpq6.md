---
id: tw-tpq6
title: "Xmas admin gift page: link or replace a tag by typing its ID, not only by scanning"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T20:13:04Z
---

## The ask

The human, 2026-12-06 ~2:05 PM ET (verbatim):

> edit: to the site; I want to be able to link a tag by typing instead of scanning b/c I may do some of this on my laptop and I wrote the tag IDs directly on the tag stickers.

What to do (admin gift page, `client-xmas/src/admin/TagPanel.tsx`, both "Link a tag" and the collapsed "Replace tag" block):

- Next to "Scan tag now", add a text field for the tag ID with a "Link" button. Enter submits too.
- The ID is the one written on the sticker: the short code in the tag's URL (`/g/<id>`, for example `djxa`). Ignore case and surrounding spaces. A pasted full tag URL should work too.
- Use the same rules as linking by scan: an unknown ID, or a tag already on another gift, gets a clear message and changes nothing. Reuse the server path the scan flow ends in (or a small admin endpoint beside it), so the two can't disagree.
- Works on a laptop browser. Browser-check at desktop width and at 390x844.
- If an endpoint is added or changed, update `openapi.yaml`.

### Also: a "Tag location" field (added before claim)

The human, 2026-12-06 ~2:15 PM ET (verbatim), then "add to the same ticket if it hasn't started":

> also - I can use notes for this, but would like a specific field for "where the tag is located" on the box for reference. I'll use notes for now then move those comments into the new field

What to do:

- Add an optional free-text field "Tag location" to each gift (for example "bottom left, under the bow"). Store it in a new nullable column, added by a migration in `src/db.ts`.
- Admin only: editable in the gift's Edit form and shown on the admin gift page near the tag. Never sent to players or shown to them.
- Include it wherever the admin already sees and edits gift fields (gift list or JSON export, if it has the other fields). It needn't be added to the JSON import.
- Backups pick up the new column automatically (the export covers every table); check the existing table/column test still passes.
- Update `openapi.yaml` if the gift schema there lists fields.
- The human moves their notes into this field by hand, so no data migration from notes.
