+++
id = "tw-vhwf"
title = "Preview: seed at least two player logins in a Branams group for testing xmas"
kind = "fix"
state = "claimed"
created_at = "2026-11-29T02:13:15.804Z"
updated_at = "2026-11-29T02:19:59.843739Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:preview-seed",
]
ticket = "vhwf"
+++

docs/tickets/open/preview-vhwf.md

## Thread

### note · external:aide · 2026-11-29T02:13:16.037Z
readied by external:aide

### note · external:aide · 2026-11-29T02:13:16.095Z
Readied by aide (chore-like fix; the human's ask is clear).

### note · external:orchestrator · 2026-11-29T02:18:51.383Z
orchestrator: planned. scripts/preview.sh seeds 2+ more player logins and a group named 'Branams' containing the preview players (not the admin), idempotent on restart. List every preview login (email/password) in the script's output or README so the orchestrator can pass them to the human. Haiku. Lands before the combined web review of tw-vg4z + tw-vhwf.

### note · external:orchestrator · 2026-11-29T02:18:51.474Z
From orchestrator: tw-vhwf planned, queued first (Haiku). tw-qtwb follows at 9:20 PM. Tell me when vhwf lands and I'll restart the preview.
