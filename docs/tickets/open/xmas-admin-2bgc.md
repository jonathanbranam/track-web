---
id: tw-2bgc
title: "Xmas admin: a 'Tag location' field on each gift (where the tag sits on the box)"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The human, 2026-12-06 ~2:15 PM ET (verbatim):

> also - I can use notes for this, but would like a specific field for "where the tag is located" on the box for reference. I'll use notes for now then move those comments into the new field

What to do:

- Add an optional free-text field "Tag location" to each gift (for example "bottom left, under the bow"). Store it in a new nullable column, added by a migration in `src/db.ts`.
- Admin only: editable in the gift's Edit form and shown on the admin gift page near the tag. Never sent to players or shown to them.
- Include it wherever the admin already sees and edits gift fields (gift list or JSON export, if it has the other fields). It needn't be added to the JSON import.
- Backups pick up the new column automatically (the export covers every table); check the existing table/column test still passes.
- Update `openapi.yaml` if the gift schema there lists fields.
- The human moves their notes into this field by hand, so no data migration from notes.
