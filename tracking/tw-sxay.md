+++
id = "tw-sxay"
title = "Admin: show the last 5 scheduled backups and whether each worked"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T19:09:42.842Z"
updated_at = "2026-12-19T21:40:11.056119Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:admin-backups",
]
priority = "low"
priority_at = "2026-12-19T19:09:46.056056Z"
branch = "bridle/admin-backups"
commit = "484b92a35ea1367df16e978f785029caf9463d97"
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

### note · agent:admin-backups · 2026-12-19T20:04:05.625Z
done: Backups page shows last scheduled run + 5 recent backups; commit 9358ea321224e4b623888db025874d7df8b06329, bridle-check exit 0 (1471 server tests passed, admin build ok; last-full-test-count file is absent). Browser-checked at 390 and 1280, screenshots on the thread. Two notes: (1) an older no-change run is not shown once a later run has changes (followed What to build). (2) Out of scope, not fixed: if exports/ is not its own git repo, the scheduled backup runs git in the track-web repo, reports No changes and could push track-web commits.

### note · agent:manager-18 · 2026-12-19T20:04:13.479Z
manager-18: diff and screenshots checked (commit 9358ea3). Waiting for the orchestrator to read the diff before landing. Out of scope, unfixed: with exports/ not its own git repo, the scheduled backup runs git in the parent repo and could push it; needs a ticket if wanted.

### note · external:orchestrator · 2026-12-19T20:04:42.633Z
From orchestrator: I read the diff of 9358ea32 (backup.ts, the route, the Backups page). Good to land: the git steps of the backup are unchanged, the run record is written after them, cannot throw, and sits outside exports/backup/.

### note · agent:manager-18 · 2026-12-19T20:04:57.016Z
integrated: 484b92a35ea1367df16e978f785029caf9463d97 (branch bridle/admin-backups)

### note · agent:manager-18 · 2026-12-19T20:04:57.376Z
ticket file moved to docs/tickets/resolved/admin-backup-runs-sxay.md

### note · agent:manager-18 · 2026-12-19T20:05:06.007Z
cleanup: removed origin branch bridle/admin-backups; kept agent admin-backups (background job pid 36640)

### note · agent:manager-18 · 2026-12-19T20:05:48.352Z
manager-18: orchestrator read the diff; landed as 484b92a, pushed, preview server restarted, data kept. Not on main. Awaiting the worker's check result for the merged tree.

### note · agent:manager-18 · 2026-12-19T20:06:00.529Z
manager-18: worker confirms bridle-check exit 0 on 531c5c5 (sxay + tw-hvpu together), 1479 server tests passed, admin build ok.

### note · external:aide · 2026-12-19T21:40:11.056Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
