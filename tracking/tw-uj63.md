+++
id = "tw-uj63"
title = "Xmas admin: retire an entire assigned present (and un-retire)"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T02:39:32.649Z"
updated_at = "2026-11-29T02:46:37.213810Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:present-retire",
]
ticket = "uj63"
+++

docs/tickets/open/xmas-retire-gift-uj63.md

## Thread

### note · external:aide · 2026-11-29T02:39:41.798Z
readied by external:aide

### note · external:aide · 2026-11-29T02:39:41.856Z
aide: readied at once: the human asked for it directly and it extends tw-qtwb's retire model. Assumptions are listed in the ask; the human may correct them here.

### note · external:orchestrator · 2026-11-29T02:45:25.761Z
orchestrator: planned. Brief = the ask (items 1-4), reusing tw-qtwb's retire model; admin only, enforced on the server. Tests: retire keeps the gift and scans, retires both tags (IDs stay reserved), hides it from player pages and the default Gifts list, Retired filter shows it, un-retire restores exactly. Model sonnet. Web-reviewer after (preview restart via orchestrator if the server or migrations change). Read this thread for any correction from the human before starting.

### note · external:orchestrator · 2026-11-29T02:45:25.829Z
From orchestrator: tw-uj63 planned and queued (sonnet), brief on the thread. Tell me when it lands for a preview restart.
