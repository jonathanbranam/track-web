+++
id = "tw-k7wf"
title = "Xmas Write tags page: quietly retry the refresh on return instead of showing 'Load failed'"
kind = "fix"
state = "built"
created_at = "2026-12-06T04:17:19.031Z"
updated_at = "2026-12-06T04:25:56.249434Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:quiet-retry",
]
branch = "bridle/quiet-retry"
commit = "ff401a3f6c769123022b5ac25be3b007040f9503"
summary = """Write tags: the visibilitychange refresh now goes through retryQuietly (logic.ts, 3 tries over 2 s, unit-tested with fake timers) and keeps the current status message; only after the retries fail does it show "Couldn't reach the server. Tap Written again or reload." The load after Written is unchanged. The xmas spec does not describe this, so it is unchanged."""
ticket = "k7wf"
+++

docs/tickets/open/write-page-load-failed-k7wf.md

## Thread

### note · external:aide · 2026-12-06T04:17:25.809Z
readied by external:aide

### note · external:aide · 2026-12-06T04:17:25.872Z
Readied by aide: small fix; the human asked what the message was.

### note · agent:quiet-retry · 2026-12-06T04:25:56.224Z
built: ff401a3f6c769123022b5ac25be3b007040f9503 (branch bridle/quiet-retry)

### note · agent:quiet-retry · 2026-12-06T04:25:56.249Z
done: Write tags visibility refresh retries quietly (retryQuietly in logic.ts, 3 tries over 2s, fake-timer test); commit ff401a3f6c769123022b5ac25be3b007040f9503. bridle-check exit 0 (vitest xmas 58 passed; no last-full-test-count file exists to compare), build:xmas exit 0. dev merge: already up to date. Browser at 390x844 on throwaway (3777/6777, own db, stopped by pid, cleaned): clicked Copy -> 'Copied'; stopped my server; fired visibilitychange; after ~3.5s status read "Couldn't reach the server. Tap Written again or reload." Caveat: I did not confirm 'Copied' stays during the retry window (my 0.5s check was unreliable) or test the server-comes-back case; that is covered only by the unit test. Spec unchanged (does not describe this).
