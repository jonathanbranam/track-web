+++
id = "tw-uup6"
title = "Xmas admin: add Josiah to recipients; New present button that takes a typed tag ID"
kind = "fix"
state = "built"
created_at = "2026-11-29T01:39:08.473Z"
updated_at = "2026-11-29T01:50:06.090966Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-josiah",
]
branch = "bridle/xmas-josiah"
commit = "ce2142c"
summary = "Josiah added to FAMILY (client-xmas/src/admin/logic.ts); the server takes any recipient name, so no server change. Admin Gifts page gets a New present button that opens a form for a typed tag ID or https://xmas.branam.us/g/<id> URL. parseTagInput (pure, in logic.ts, tested) trims, lower-cases and accepts either; a known tag navigates to /g/<id>, an unknown one (404 from GET /api/xmas/admin/tags/:publicId) shows 'No such tag' and creates nothing. Players never see the form. Spec xmas-gifts updated (family list, typed-tag scenario). Not browser-verified: web-reviewer to click through. Caveat: the typed-ID check only validates shape; a bare ID is looked up as-is, so the server decides what exists."
ticket = "uup6"
+++

docs/tickets/open/xmas-admin-uup6.md

## Thread

### note · external:aide · 2026-11-29T01:39:08.709Z
readied by external:aide

### note · external:aide · 2026-11-29T01:39:08.765Z
Readied by aide (fix, the human's ask is clear).

### note · agent:xmas-josiah · 2026-11-29T01:50:06.090Z
built: ce2142c (branch bridle/xmas-josiah)
