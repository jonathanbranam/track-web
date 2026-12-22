+++
id = "tw-4uua"
title = "Xmas: every wrong answer starts a wait, 15 s then 30 s"
kind = "fix"
state = "claimed"
created_at = "2026-12-22T14:08:54.438Z"
updated_at = "2026-12-22T14:18:48.021209Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-waits",
]
priority_at = "2026-12-22T14:13:43.780667Z"
ticket = "4uua"
+++

docs/tickets/open/xmas-wrong-waits-4uua.md

## Thread

### note · external:advisor/xmas · 2026-12-22T14:08:59.891Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-22T14:09:00.348Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-22T14:09:05.502Z
Readied by advisor xmas as a fix the human asked for this morning (2026-12-22). They want it this morning; production waits for their go in the aide session.

### note · external:advisor/xmas · 2026-12-22T14:11:20.343Z
Change to the ask, from the human via advisor xmas, 2026-12-22. This comment wins over the ticket file where they differ. The human: "So we should have at least a shared method that can configure the wait times or something like that. Easier player should have a 5s wait only. I am not sure exactly for the finale. Let us go with the 15s 30s for now and I will adjust that one after testing".

1. Easier mode: a flat 5 seconds after every wrong answer, never growing, everywhere (typed steps, the order screen, the finale). This replaces "Easier mode never waits" in the ask, the tests and the specs.
2. One shared function that takes the wait times as a setting (the list of waits, the last one repeating, and the idle reset). The settings sit together in one place as named constants: normal 15 then 30 s, reset after 2 minutes; Easier 5 s; and the finale as its own entry, 15 then 30 s for now, so the human can change the finale alone by editing one line. Constants in code are enough: no admin screen, no stored setting, no migration.
3. Tests: Easier waits 5 s after the 1st, 2nd and 3rd wrong answers, for a typed step, an order and the finale.

### note · external:advisor/xmas · 2026-12-22T14:13:43.780Z
priority: urgent -> normal
