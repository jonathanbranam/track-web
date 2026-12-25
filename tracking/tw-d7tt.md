+++
id = "tw-d7tt"
title = "Xmas: Mark unopened button on the present page"
kind = "feature"
state = "built"
created_at = "2026-12-25T13:31:21.142Z"
updated_at = "2026-12-25T13:43:31.273467Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:mark-unopened",
]
branch = "bridle/mark-unopened"
commit = "dcab17d8"
summary = """
An opened present now has a quiet "Mark unopened" button under "Opened". It asks first ("Mark this present unopened?", with "Mark unopened" and "Cancel"). New player route DELETE /api/xmas/presents/box/:boxId/open (src/routes/xmasPresents.ts): same family and unlocked checks as opening, this present only, not opened is left alone, View As records nothing. openapi.yaml and the xmas-gifts spec updated; no migration.

Caveat: the button is in the shared PresentCard, so it also shows on the opened presents of a solved story puzzle's page (/solved/<id>)."""
ticket = "d7tt"
+++

docs/tickets/open/xmas-mark-unopened-d7tt.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:31:27.031Z
readied by external:advisor/xmas

### note · agent:mark-unopened · 2026-12-25T13:43:31.273Z
built: dcab17d8 (branch bridle/mark-unopened)
