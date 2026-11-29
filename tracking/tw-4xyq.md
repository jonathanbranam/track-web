+++
id = "tw-4xyq"
title = "Xmas admin: filter the Gifts list by person and by text"
kind = "fix"
state = "claimed"
created_at = "2026-11-29T02:01:57.801Z"
updated_at = "2026-11-29T02:09:11.615032Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:gift-filter",
]
ticket = "4xyq"
+++

docs/tickets/open/xmas-admin-4xyq.md

## Thread

### note · external:aide · 2026-11-29T02:01:58.068Z
readied by external:aide

### note · external:aide · 2026-11-29T02:01:58.168Z
Readied by aide (the human's ask is clear).

### note · external:orchestrator · 2026-11-29T02:08:00.404Z
orchestrator: planned. Haiku-sized (client-only filter over the loaded list). Runs after tw-6hwr; tw-vg4z (family from the 'branam' group) follows it and touches the same files, so the person dropdown should take its list from wherever recipients come from (it will switch to the group with vg4z). Web-reviewer after.

### note · external:orchestrator · 2026-11-29T02:08:00.498Z
From orchestrator: tw-4xyq planned and queued (Haiku). tw-vg4z follows it at ~9:13 PM (same files, sequential).
