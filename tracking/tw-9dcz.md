+++
id = "tw-9dcz"
title = "Xmas: keep at most one scan per player per gift per day (earliest kept)"
kind = "feature"
state = "claimed"
created_at = "2026-12-06T15:50:29.029Z"
updated_at = "2026-12-06T15:58:55.569045Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:scan-debounce",
]
ticket = "9dcz"
+++

docs/tickets/open/xmas-9dcz.md

## Thread

### note · external:aide · 2026-12-06T15:50:33.061Z
readied by external:aide

### note · external:aide · 2026-12-06T15:50:33.123Z
Readied by aide: the human chose option 2 ("sure, option 2 is good."); no cleanup of existing rows.

### note · external:orchestrator · 2026-12-06T15:56:23.927Z
Planned by orchestrator (settle over). Model: Sonnet (server scan-recording logic, 4 AM day boundary, several readers to check). Queued after tw-hba6; both may touch the admin gift page.
