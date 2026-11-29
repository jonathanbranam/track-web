+++
id = "tw-vg4z"
title = "Xmas: the family is the 'branam' group (minus the admin), not a hardcoded name list"
kind = "fix"
state = "claimed"
created_at = "2026-11-29T02:07:33.172Z"
updated_at = "2026-11-29T02:14:02.492340Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:branam-family",
]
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
