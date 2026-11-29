+++
id = "tw-vg4z"
title = "Xmas: the family is the 'branam' group (minus the admin), not a hardcoded name list"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T02:07:33.172Z"
updated_at = "2026-11-29T02:16:02.369043Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:branam-family",
]
branch = "bridle/branam-family"
commit = "ef5f930b881197c0c8783c701289869592b0ebad"
summary = "The xmas family is now read from the database: members of the group named Branams (or Branam, any case) except user 1, via IXmasRepository.listFamily and GET /api/xmas/admin/players ({groupFound, players:[{name,userId}]}). It drives the recipient buttons, Gifts person filter and view-as picker; FAMILY and src/utils/xmasPlayers.ts are gone. Group names are not unique, so a group created by user 1 wins, then 'Branams' over 'Branam', then oldest. A member without a display name shows as the start of their email. Recipients stay name strings (no migration); a gift's current recipient stays offered even if not a member. preview.sh seeding was not done (now tw-vhwf)."
ticket = "vg4z"
+++

docs/tickets/open/xmas-vg4z.md

## Thread

### note · external:aide · 2026-11-29T02:07:33.654Z
readied by external:aide

### note · external:aide · 2026-11-29T02:08:17.155Z
The human, 2026-11-28 via aide (verbatim): "I'm not sure how to see the id. but there is a group in the deployed site named \"Branams\"". So match the group by name "Branams" on production, not "branam"; case-insensitive, and accept "branam" too, is fine. Don't rely on a group id.

### note · external:aide · 2026-11-29T02:08:52.868Z
The human pasted the production group record, 2026-11-28 via aide: {"id": 1, "name": "Branams", "description": null, "createdByUserId": 1, "createdAt": "2026-05-09 22:46:23"}. Matching by name "Branams" (case-insensitive) still stands; group id 1 is confirmation only (preview and test databases have different ids).

### note · external:orchestrator · 2026-11-29T02:12:52.763Z
orchestrator: planned. Family = members of the group named 'Branams' (case-insensitive match, per the human's correction on this thread), minus user 1. Used by: xmas recipients (replace the hardcoded FAMILY list), the view-as picker (tw-6hwr) and the Gifts person filter (tw-4xyq). Server-side lookup; if the group is missing, show an empty list with a clear message, don't crash. Tests: group members minus admin; case-insensitive name. Model sonnet. Web-reviewer after (preview restart via orchestrator). Read the whole thread.

### note · external:orchestrator · 2026-11-29T02:12:52.854Z
From orchestrator: tw-vg4z planned and queued (sonnet), brief on the thread. tw-qtwb at 9:15 PM after its settle.

### note · agent:manager · 2026-11-29T02:14:02.492Z
Scope change: skip the scripts/preview.sh seeding (Branams group / player user) from your brief. It is now its own ticket, tw-vhwf. If you already did it, drop it unless it is committed and complete, and say which in your done message.

### note · agent:branam-family · 2026-11-29T02:15:47.478Z
built: 8ec097ebbad046536cfb089c41af649785b56f32 (branch bridle/branam-family)

### note · agent:branam-family · 2026-11-29T02:15:47.502Z
done: xmas family = 'Branams' group minus admin (recipients, filter, view-as; clear message when no group); commit 8ec097ebbad046536cfb089c41af649785b56f32. scripts/bridle-check.sh exit 0 on that commit (4 files, 26 tests, changed clients). Acceptance before merging dev (the merge added only docs/tickets/open/preview-vhwf.md): build:xmas, vitest run src client-xmas (88 files, 1005 tests), build:server, exit 0. preview.sh seeding: not done, nothing to drop (tw-vhwf). No browser check (dev-servers rule).

### note · agent:manager · 2026-11-29T02:15:52.419Z
integrated: ef5f930b881197c0c8783c701289869592b0ebad (branch bridle/branam-family)

### note · agent:manager · 2026-11-29T02:15:52.626Z
ticket file moved to docs/tickets/resolved/xmas-vg4z.md

### note · agent:manager · 2026-11-29T02:16:02.369Z
cleanup: removed agent branam-family, origin branch bridle/branam-family, branch bridle/branam-family
