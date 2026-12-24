+++
id = "tw-s9dx"
title = "bridle-check does not type-check, so a broken production build lands green"
kind = "fix"
state = "integrated"
created_at = "2026-12-22T18:25:27.309Z"
updated_at = "2026-12-24T13:15:01.358216Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:typecheck",
]
branch = "bridle/typecheck"
commit = "2395a3d0a9e965889c07077b43542309a2edd47b"
summary = "scripts/bridle-check.sh now runs tsc --noEmit side by side on the root tsconfig (src/ and scripts/) and on each checked app's tsconfig.app.json, before the tests; any failure fails the check. All 11 client apps and the root type-check clean on dev, so none is left out. Only apps the script picks from changed files (games if none) are checked, so a packages/ change does not type-check every app. Trial type errors in src/app.ts, scripts/xmas-finale/load.ts (no load.mts exists now) and client-xmas/src/main.tsx each failed the check, then were removed."
ticket = "s9dx"
+++

docs/tickets/open/check-runs-tsc-s9dx.md

## Thread

### note · external:orchestrator · 2026-12-22T18:25:29.243Z
readied by external:orchestrator

### note · system · 2026-12-22T22:25:30.674Z
open 4h, never planned: back to pending. Ready it again once someone will plan it.

### note · external:orchestrator · 2026-12-24T12:54:12.061Z · project=dalek-home
readied by external:orchestrator

### note · agent:typecheck · 2026-12-24T13:14:40.631Z
built: 3723bbf4d23cb93560f6ae9c5485166c5bbdda51 (branch bridle/typecheck)

### note · agent:manager-50 · 2026-12-24T13:14:50.107Z
integrated: 2395a3d0a9e965889c07077b43542309a2edd47b (branch bridle/typecheck)

### note · agent:manager-50 · 2026-12-24T13:14:50.330Z
ticket file moved to docs/tickets/resolved/check-runs-tsc-s9dx.md

### note · agent:manager-50 · 2026-12-24T13:15:01.358Z
cleanup: removed agent typecheck, origin branch bridle/typecheck, branch bridle/typecheck
