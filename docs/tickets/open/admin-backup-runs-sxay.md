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

On the admin site's Backups page, show the last 5 scheduled backups that had changes and the last run with none: when each completed and whether it worked. Low priority. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> Another ticket, low priority for TrapWeb. On the admin site under Backups, it shows me all the recent timestamp backups, but I'd also like to see at least the latest scheduled backup (or, if we have a list of them, the most recent 5 scheduled backups, just whenever they completed, and an indication of success as well).

("TrapWeb" is track-web.)

Clarified by the human the same day (verbatim):

> And just to clarify, I want to know. I'd like to see two things:
>
> 1. I want to see the most recent 5 backups that had changes, really.
> 2. Maybe one most recent with no change.

### What is there today

Each run overwrites `exports/backup/` and commits it only when the data changed (`scheduledBackupAndPush` in `src/lib/backup.ts`). So the runs with changes are already in the `exports/` git history ("chore: db backup <time>"), but a run with no change, or a failed one, leaves nothing but a line in the cron log.

### What to build

The Backups page's "Scheduled backup" section shows, times in US Eastern:

1. **The 5 most recent backups that had changes**, newest first, read from the `exports/` git history, so past ones show from the first day. Each says whether it reached the remote: "OK, pushed" or "Not pushed" in red.
2. **The most recent run with no changes**, on one line: "Last checked, no changes: <time>".
3. **The last run, if it failed**: "Failed" in red with its time and error message, until a later run works.

- 2 and 3 need recording from now on, for cron and the page's "Run scheduled backup" button alike, in one place in `src/lib/backup.ts`. Keep them in a small file beside the backups, not in a database table (a table would change the data on every run, and a restore would overwrite it). Keep it out of `exports/backup/`. Failing to write it never stops the backup, and a failed run still fails as it does today.
- With nothing to show yet, say so. The restore button there stays.
- The admin API returns all of it (user 1 only, like the rest).

### Out of scope

Choosing an older scheduled backup to restore, alerts for a failed backup, and changes to the cron job.

### Done when

- Tests: more than 5 backups with changes, one committed but not pushed, a run with no changes, a failed run then a good one, no git history, an unwritable or damaged record file.
- The admin-backup-restore spec, `openapi.yaml` and `llm-context.md` updated. On dev; to production with a later release.
