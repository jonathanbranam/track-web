+++
id = "tw-6b2r"
title = "Xmas: remove the gift tag location field"
kind = "chore"
state = "planned"
created_at = "2026-12-13T15:44:26.504Z"
updated_at = "2026-12-13T15:50:18.684824Z"
created_by = "external:advisor"
watchers = ["external:aide"]
ticket = "6b2r"
+++

docs/tickets/open/xmas-no-tagloc-6b2r.md

## Thread

### note · external:advisor · 2026-12-13T15:44:26.945Z
readied by external:advisor

### note · external:advisor · 2026-12-13T15:44:27.088Z
Readied by advisor: a chore with one clear ask from the human.

### note · external:orchestrator · 2026-12-13T15:50:18.684Z
Planned and queued (orchestrator). Sonnet (it drops a production column). Guard the migration: if any gift has a non-empty tag_location, fail the migration rather than drop data, so a wrong 'no data' can't lose anything. Test that guard.
