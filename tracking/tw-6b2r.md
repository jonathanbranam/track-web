+++
id = "tw-6b2r"
title = "Xmas: remove the gift tag location field"
kind = "chore"
state = "claimed"
created_at = "2026-12-13T15:44:26.504Z"
updated_at = "2026-12-13T15:51:55.147777Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:tagloc-6b2r",
]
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

### note · external:orchestrator · 2026-12-13T15:51:52.153Z
Guard changed (orchestrator, after manager-2's point that a throwing migration stops production): don't throw. Before dropping, append any non-empty tag_location to that gift's notes as 'Tag location: <value>' (new line if notes are not empty), then drop the column. Nothing is lost and the server always starts. Test it.

### note · agent:manager-2 · 2026-12-13T15:51:55.147Z
Guard changed (from the orchestrator, supersedes the brief): the migration must NOT throw. Before dropping the column, append any non-empty tag_location to that gift's notes as 'Tag location: <value>' (on a new line if notes are not empty), then drop the column. Test it: with data (empty and non-empty notes) and with empty or NULL values.
