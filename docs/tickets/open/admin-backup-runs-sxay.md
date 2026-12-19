---
id: tw-sxay
title: "Admin: show the last 5 scheduled backups and whether each worked"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

On the admin site's Backups page, show the last 5 scheduled backups: when each completed and whether it worked. Low priority. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> Another ticket, low priority for TrapWeb. On the admin site under Backups, it shows me all the recent timestamp backups, but I'd also like to see at least the latest scheduled backup (or, if we have a list of them, the most recent 5 scheduled backups, just whenever they completed, and an indication of success as well).

("TrapWeb" is track-web.)

### What is there today

There is no list of scheduled runs. Each run overwrites `exports/backup/` and commits it only when the data changed (`scheduledBackupAndPush` in `src/lib/backup.ts`); a run with no change, or a failed one, leaves nothing but a line in the cron log. So runs must be recorded from now on.

### What to build

- Record every scheduled run, from cron and from the page's "Run scheduled backup" button: when it finished, and the outcome: pushed, no changes, or failed with its error message. One place in `src/lib/backup.ts` does it, so both callers are covered; a failed run still fails as it does today.
- Keep the record in a small file beside the backups, not in a database table: a table would change the data on every run (so every backup would differ), and a restore would overwrite it. It must stay out of `exports/backup/` and never stop the backup if it can't be written. Keep only what is needed, e.g. the last 50 runs.
- The Backups page's "Scheduled backup" section lists the 5 most recent, newest first: the time in US Eastern and a clear mark: "OK, pushed", "OK, no changes", or "Failed" in red with the message. With none recorded yet: "No scheduled backups recorded yet." The restore button there stays.
- The admin API returns the list (user 1 only, like the rest).

### Out of scope

Choosing an older scheduled backup to restore, alerts for a failed backup, and changes to the cron job.

### Done when

- Tests: pushed, no changes, failed (push refused), more than 5 runs, an unwritable or damaged record file.
- The admin-backup-restore spec, `openapi.yaml` and `llm-context.md` updated. On dev; to production with a later release.
