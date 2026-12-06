+++
id = "tw-94sf"
title = "bridle-check.sh: also run the server tests"
kind = "fix"
state = "claimed"
created_at = "2026-12-06T20:14:29.878Z"
updated_at = "2026-12-06T20:24:26.868016Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:check-server",
]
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
