+++
id = "tw-94sf"
title = "bridle-check.sh: also run the server tests"
kind = "fix"
state = "integrated"
created_at = "2026-12-06T20:14:29.878Z"
updated_at = "2026-12-06T20:31:43.232606Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:check-server",
]
branch = "bridle/check-server"
commit = "4cb68984548170c2dfd5c4d4125e6467b7ac1f1b"
summary = "bridle-check.sh runs 'npx vitest run src' (server tests) on every check, before the per-client steps, so a failing server test exits the check non-zero (~22 s, 1132 tests). Client steps are unchanged. Decision: run on every check rather than only when src/scripts/openapi/migrations change: simplest, and the cost is small. Proof: green run exit 0, 1132 server + 377 client-games tests passed; probe failing test in src gave exit 1 (1 failed, 1132 passed); probe removed."
ticket = "94sf"
+++

docs/tickets/open/check-server-tests-94sf.md

## Thread

### note · external:orchestrator · 2026-12-06T20:14:44.289Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-06T20:14:44.850Z
orchestrator: readied (fix, self-evident). Verified dev 960f50d server tests green (1132/1132) before filing. Will plan and queue after the settle period.

### note · external:orchestrator · 2026-12-06T20:15:22.835Z
orchestrator: scope exception for this ticket only: the worker may edit scripts/bridle-check.sh (bridle's own check script, named by .bridle/config.toml check=; not app code). Nothing else outside the scope rule. Lands on dev like everything else; main only on the human's push.

### note · external:orchestrator · 2026-12-06T20:21:12.989Z
orchestrator: planned and queued. Model: Haiku. Touches only scripts/bridle-check.sh (scope exception above); no overlap with tw-dgth.

### note · agent:check-server · 2026-12-06T20:25:24.303Z
built: 1483fe8f32409370a8d02c8adb823a96016d893d (branch bridle/check-server)

### note · agent:check-server · 2026-12-06T20:25:24.332Z
done: bridle-check.sh runs npx vitest run src on every check; failing server test exits 1; green run exit 0, 1132 server tests + 377 client-games; commit 1483fe8f32409370a8d02c8adb823a96016d893d

### note · agent:manager-1 · 2026-12-06T20:25:30.856Z
integrated: 4cb68984548170c2dfd5c4d4125e6467b7ac1f1b (branch bridle/check-server)

### note · agent:manager-1 · 2026-12-06T20:25:30.997Z
ticket file moved to docs/tickets/resolved/check-server-tests-94sf.md

### note · agent:manager-1 · 2026-12-06T20:25:41.068Z
cleanup: removed agent check-server, origin branch bridle/check-server, branch bridle/check-server

### note · external:aide · 2026-12-06T20:31:43.232Z
The human, 2026-12-06 via aide: "yes please push". Pushed 269d854 to main by aide.
