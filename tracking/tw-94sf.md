+++
id = "tw-94sf"
title = "bridle-check.sh: also run the server tests"
kind = "fix"
state = "claimed"
created_at = "2026-12-06T20:14:29.878Z"
updated_at = "2026-12-06T20:22:52.884416Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:check-server",
]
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
