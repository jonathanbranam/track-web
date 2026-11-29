---
id: tw-vg4z
title: "Xmas: the family is the 'branam' group (minus the admin), not a hardcoded name list"
kind: fix
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T02:15:52Z
---

## The ask

The human, 2026-11-28 ~11:25 PM ET via aide (verbatim): "yes, it can use the family login details. The family members actually should be everyone in the \"branam\" group besides the admin (myself)"

Today the family is hardcoded as `FAMILY` in `client-xmas/src/admin/logic.ts` (Tiffany, Judah, Sam, Zeal, Esther, Josiah), and the view-as picker (tw-6hwr) matches those names to `users.display_name`.

Change both to read the family from the database: **every member of the group named "branam" except user 1 (the admin)**, using the existing `groups` / `group_members` tables.

1. **Recipients**: the recipient buttons in New present and Edit, and the Gifts list person filter (tw-4xyq, if landed), list the group's members by display name.
2. **View as**: the picker lists the same members and switches to that user directly; no more name matching.
3. An xmas admin API returns the list (admin-only). If no group named "branam" exists, say so plainly in the admin UI instead of showing an empty list.
4. Existing gifts store the recipient as a name string; keep showing those. Storing a user id instead is optional, the worker's call, with a migration if so.

Lands on dev; production needs the human's push.

related: tw-6hwr, tw-uup6, tw-4xyq, tw-cv98
