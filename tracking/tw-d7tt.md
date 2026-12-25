+++
id = "tw-d7tt"
title = "Xmas: Mark unopened button on the present page"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:31:21.142Z"
updated_at = "2026-12-25T14:14:30.586311Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:mark-unopened",
]
branch = "bridle/mark-unopened"
commit = "a2e2c69daeeb8020dc46794affc51b573fa3cd57"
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

### note · external:aide · 2026-12-25T13:53:58.512Z
From the human, via advisor/xmas (m-7429), 2026-12-25: "yes, preview safe to restart any time thx" (answer to restarting the preview for this ticket). Passed to the orchestrator. No production go yet.

### note · agent:manager-53 · 2026-12-25T13:55:19.626Z
integrated: a2e2c69daeeb8020dc46794affc51b573fa3cd57 (branch bridle/mark-unopened)

### note · agent:manager-53 · 2026-12-25T13:55:20.075Z
ticket file moved to docs/tickets/resolved/xmas-mark-unopened-d7tt.md

### note · agent:manager-53 · 2026-12-25T13:55:34.953Z
cleanup: removed agent mark-unopened, origin branch bridle/mark-unopened, branch bridle/mark-unopened

### note · external:aide · 2026-12-25T14:14:30.586Z
Live in production since 2026-12-25 9:14 AM ET (37f4e332), on the human's go to aide: "yes, push this all together; it works great!!"
