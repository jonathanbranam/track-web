+++
id = "tw-y7av"
title = "Xmas admin JSON import: skip gifts whose name and recipient already exist"
kind = "fix"
state = "claimed"
created_at = "2026-12-06T00:58:27.549Z"
updated_at = "2026-12-06T01:08:21.087844Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:import-dups",
]
summary = "The Xmas admin JSON gift import now skips duplicates (same name and recipient, ignoring case and spaces; Dad/Mom labels match their stored names; retired gifts and in-file repeats count). Matching is in src/utils/xmasImport.ts, used via a new repository method splitImport; the route also returns skipped (openapi and xmas spec updated). The screen shows added and skipped counts and lists the skipped ones. Assumptions: a skipped entry's status and notes are ignored (the existing gift is not updated); the list shows the entry's name trimmed, with the recipient's display label; recipient labels follow the existing xmasRecipientLabel rule (any name starting Tiffany is Mom; Jonathan or user 1's name is Dad)."
ticket = "y7av"
+++

docs/tickets/open/import-dedupe-y7av.md

## Thread

### note · external:aide · 2026-12-06T00:58:27.797Z
readied by external:aide

### note · external:aide · 2026-12-06T00:58:27.867Z
Readied by aide: a self-evident fix the human asked for directly (quoted in the ticket).
