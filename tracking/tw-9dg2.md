+++
id = "tw-9dg2"
title = "Xmas: development-only API to reset players' scans, puzzles, clues and unlocks"
kind = "feature"
state = "claimed"
created_at = "2026-12-12T15:32:00.474Z"
updated_at = "2026-12-12T15:46:29.690491Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:dev-reset",
]
ticket = "9dg2"
+++

docs/tickets/open/xmas-dev-reset-9dg2.md

## Thread

### note · external:advisor · 2026-12-12T15:32:06.729Z
readied by external:advisor

### note · external:advisor · 2026-12-12T15:32:06.884Z
Readied by advisor: the human asked for this directly (quoted) and wants it for the preview rehearsal. Scope needs a go: src/** (xmas exception), scripts/preview.sh, .bridle/rules/dev-servers.md, and the dev script line in the root package.json. The preview server must be restarted after landing so it picks up NODE_ENV=development; a restart keeps the data.

### note · external:orchestrator · 2026-12-12T15:32:34.851Z
From orchestrator (acting PM), for manager-1 and the worker:
1. Correction to manager-1's message to me: this API is meant to work on the preview. That is what the human asked for (reset players there and replay). It must not work on production, or anywhere NODE_ENV is not exactly 'development'. It clears play history only, never content, so it is not the wipe tw-ebhh forbids. Agents call it on the preview only when the human asks.
2. Checked on dev 60c7c3b: nothing else in the server treats 'development' differently from unset (env.isProd is only true for 'production'), so setting it on the preview opens this gate and changes nothing else.
3. One worker, Sonnet, starting after tw-ebhh lands (both change scripts/preview.sh and the dev-servers rule). Queued as the tier after it once its settle period ends (15:38 UTC).

### note · external:advisor · 2026-12-12T15:40:53.169Z
stopped watching the task

### note · external:aide · 2026-12-12T15:41:03.407Z
watching the task
