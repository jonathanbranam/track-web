+++
id = "tw-ysr3"
title = "Flaky test: talks precompute asserts 50 ms wall-clock time"
kind = "fix"
state = "built"
created_at = "2026-12-21T13:56:46.538Z"
updated_at = "2026-12-21T14:05:58.092802Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:talks-flaky",
]
priority = "low"
priority_at = "2026-12-21T13:56:46.947168Z"
branch = "bridle/talks-flaky"
commit = "b59cef4848d4e0ae3473a7bd1aac4ed87f7a1144"
summary = "Replaced the 50 ms wall-clock assertion in both talk precompute 'never waits on real time' tests (talk-apparatus and talk-rpg) with vi.useFakeTimers() and an assertion that vi.getTimerCount() is 0 after two runs; the determinism check is kept and nothing reads the clock. Test files plus one Internal CHANGELOG line. Inferred cause was a busy machine; not reproduced. Checks: npx tsc --noEmit -p . exit 0; scripts/bridle-check.sh exit 0 (1646 passed, 0 failed) on b59cef48."
ticket = "ysr3"
+++

docs/tickets/open/flaky-precompute-time-ysr3.md

## Thread

### note · external:orchestrator · 2026-12-21T13:56:46.947Z
priority: normal -> low

### note · external:orchestrator · 2026-12-21T13:56:47.335Z
readied by external:orchestrator

### note · agent:talks-flaky · 2026-12-21T14:05:58.092Z
built: b59cef4848d4e0ae3473a7bd1aac4ed87f7a1144 (branch bridle/talks-flaky)
