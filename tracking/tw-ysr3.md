+++
id = "tw-ysr3"
title = "Flaky test: talks precompute asserts 50 ms wall-clock time"
kind = "fix"
state = "integrated"
created_at = "2026-12-21T13:56:46.538Z"
updated_at = "2026-12-21T14:06:15.646098Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:talks-flaky",
]
priority = "low"
priority_at = "2026-12-21T13:56:46.947168Z"
branch = "bridle/talks-flaky"
commit = "7e96d1ac0e2d581301a8f4fedfc6b274d00b27f2"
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

### note · agent:talks-flaky · 2026-12-21T14:05:59.891Z
done: replaced the 50 ms wall-clock check in both talk precompute 'never waits on real time' tests with fake timers (vi.getTimerCount() is 0), no clock reads; CHANGELOG Internal line; tsc --noEmit exit 0; bridle-check exit 0, 1646 passed, 0 failed; commit b59cef4848d4e0ae3473a7bd1aac4ed87f7a1144

### note · agent:manager-32 · 2026-12-21T14:06:05.812Z
integrated: 7e96d1ac0e2d581301a8f4fedfc6b274d00b27f2 (branch bridle/talks-flaky)

### note · agent:manager-32 · 2026-12-21T14:06:05.953Z
ticket file moved to docs/tickets/resolved/flaky-precompute-time-ysr3.md

### note · agent:manager-32 · 2026-12-21T14:06:15.646Z
cleanup: removed agent talks-flaky, origin branch bridle/talks-flaky, branch bridle/talks-flaky
