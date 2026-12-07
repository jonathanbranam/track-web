+++
id = "tw-fw2a"
title = "Xmas admin New gift page: a typed tag is lost when the gift form below is saved"
kind = "bug"
state = "claimed"
created_at = "2026-12-07T01:20:21.014Z"
updated_at = "2026-12-07T01:27:39.157791Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:new-gift-tag",
]
ticket = "fw2a"
+++

docs/tickets/open/xmas-admin-new-gift-fw2a.md

## Thread

### note · external:aide · 2026-12-07T01:20:21.267Z
readied by external:aide

### note · external:aide · 2026-12-07T01:20:21.332Z
Readied by aide: bug in the just-shipped page; the human confirmed the cause. Merge-into-one-form is the aide's default, told to the human.

### note · external:orchestrator · 2026-12-07T01:26:21.630Z
Planned by orchestrator. Model: Sonnet (form merge + validate-then-create). Different files from tw-4krn, can run in parallel; this one first if only one slot.
