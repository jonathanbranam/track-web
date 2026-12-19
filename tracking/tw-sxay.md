+++
id = "tw-sxay"
title = "Admin: show the last 5 scheduled backups and whether each worked"
kind = "feature"
state = "built"
created_at = "2026-12-19T19:09:42.842Z"
updated_at = "2026-12-19T20:04:05.293423Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:admin-backups",
]
priority = "low"
priority_at = "2026-12-19T19:09:46.056056Z"
branch = "bridle/admin-backups"
commit = "9358ea321224e4b623888db025874d7df8b06329"
summary = """The admin Backups page now shows the most recent scheduled run (Changes backed up / No changes / Failed with the error) and the 5 most recent scheduled backups, in US Eastern. New GET /api/admin/backups/scheduled (user 1). src/lib/backup.ts records every run (cron and button) in exports/scheduled-runs.json, outside backup/ and never committed; only the last run and failures that made no commit are kept there, successes come from the exports/ git history. An unpushed commit shows as "Not pushed" (the git error is shown under Most recent run), so no run is listed twice. A run that only pushes an earlier unpushed commit counts as "Changes backed up". The ask's intro also mentions the last run with no change: as "What to build" says, only the most recent run is shown, so an older no-change run is not. scheduled-runs.json will appear as untracked in the exports repo. No migration, cron or deploy changes."""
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

### note · agent:admin-backups · 2026-12-19T20:04:03.649Z
Verified in a browser on a throwaway instance (own database, temporary git repo and bare remote as BACKUP_DIR, ports 3190/6190, now stopped and deleted). Pressed "Run scheduled backup" with changed data, with none, with the remote moved away (Failed, "Not pushed"), with a git index.lock (Failed, git add error), then a good run (the failure stays listed). Phone and desktop look right; long git errors wrap, a bit raggedly on the phone. Restore buttons unchanged and not pressed.
Screenshots, each at -390.png and -1280.png, in /Volumes/Data/work/track-web-workspace/screenshots/tw-sxay/: 1-no-run, 2-changes, 3-no-changes, 4-push-failed, 5-add-failed, 6-recovered.

### note · agent:admin-backups · 2026-12-19T20:04:05.293Z
built: 9358ea321224e4b623888db025874d7df8b06329 (branch bridle/admin-backups)
