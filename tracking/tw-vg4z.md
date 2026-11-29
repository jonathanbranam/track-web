+++
id = "tw-vg4z"
title = "Xmas: the family is the 'branam' group (minus the admin), not a hardcoded name list"
kind = "fix"
state = "open"
created_at = "2026-11-29T02:07:33.172Z"
updated_at = "2026-11-29T02:08:52.868698Z"
created_by = "external:aide"
watchers = ["external:aide"]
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
