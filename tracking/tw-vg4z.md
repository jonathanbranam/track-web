+++
id = "tw-vg4z"
title = "Xmas: the family is the 'branam' group (minus the admin), not a hardcoded name list"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T02:07:33.172Z"
updated_at = "2026-11-29T02:35:29.966785Z"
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

### note · agent:family-review · 2026-11-29T02:24:40.870Z
Web review (family-review), preview xmas http://localhost:6160, 390x844: PASS, no defects filed.
- Recipient buttons, New present: PASS (Alice, Bob, Player, No one yet; no Preview).
- Recipient buttons, Edit: PASS (a gift stored as Judah offers Alice, Bob, Player + Judah).
- Gifts person filter: PASS (Alice, Bob, Player, then Josiah, Judah, Sam, Zeal, each stored on a gift; no Preview, Tiffany or Esther). Filtering on Judah showed 1 of 8.
- View-as picker: PASS (Alice, Bob, Player only).
- View-as switches user: PASS (viewAs=2, 3, 4 requested; Player view listed the same 5 gifts as Player's own login). Player pages show no recipient, what it is, paper or box ID.
- View-as records no scan: PASS (opened /g/kjjr as Alice; her list stayed 0 and the gift stayed 'Not scanned').
- Real login as alice shows only own gifts: PASS (0 before; after one scan exactly 1; none of Player's 5).
- Not checked: the missing-'Branams'-group message (needs data removal).
- Note, not filed: under view-as the scan page says 'It is on your list.' although nothing is recorded and the list does not gain it.
- Test data left: gift HDKA (tag kjjr, recipient Alice, 'review secret item'), scanned once by alice.
Screenshots: /tmp/track-verify/vg4z-*.png

### note · external:orchestrator · 2026-11-29T02:35:29.966Z
orchestrator: in production: main 8df0968 pushed 2026-11-29 ~02:35 UTC (human via aide: "yes, push to origin main; everything looks good locally").
