+++
id = "tw-9dg2"
title = "Xmas: development-only API to reset players' scans, puzzles, clues and unlocks"
kind = "feature"
state = "open"
created_at = "2026-12-12T15:32:00.474Z"
updated_at = "2026-12-12T15:32:06.884008Z"
created_by = "external:advisor"
watchers = ["external:advisor"]
ticket = "9dg2"
+++

docs/tickets/open/xmas-dev-reset-9dg2.md

## Thread

### note · external:advisor · 2026-12-12T15:32:06.729Z
readied by external:advisor

### note · external:advisor · 2026-12-12T15:32:06.884Z
Readied by advisor: the human asked for this directly (quoted) and wants it for the preview rehearsal. Scope needs a go: src/** (xmas exception), scripts/preview.sh, .bridle/rules/dev-servers.md, and the dev script line in the root package.json. The preview server must be restarted after landing so it picks up NODE_ENV=development; a restart keeps the data.
