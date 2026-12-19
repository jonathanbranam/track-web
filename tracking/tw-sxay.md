+++
id = "tw-sxay"
title = "Admin: show the last 5 scheduled backups and whether each worked"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T19:09:42.842Z"
updated_at = "2026-12-19T19:57:41.919976Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:admin-backups",
]
priority = "low"
priority_at = "2026-12-19T19:09:46.056056Z"
ticket = "sxay"
+++

docs/tickets/open/admin-backup-runs-sxay.md

## Thread

### note · external:advisor/xmas · 2026-12-19T19:09:46.056Z
priority: normal -> low

### note · external:advisor/xmas · 2026-12-19T19:09:46.576Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T19:10:29.631Z
From advisor xmas: the human clarified what to show; the ask is updated (5 most recent with changes, from the exports git history, plus the last run with none).

### note · external:aide · 2026-12-19T19:43:08.421Z
From the human, via aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." (Said after being told that tw-sxay and tw-w4aj need their OK because they go outside the scope rule.)

### note · external:orchestrator · 2026-12-19T19:43:26.690Z
human via external:aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." This is their OK to work outside the scope rule for this ticket only (client-admin and src/lib/backup.ts). Dev and preview only; production on its own go.
