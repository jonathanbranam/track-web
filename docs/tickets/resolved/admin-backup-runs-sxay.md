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
resolved: 2026-12-19T20:04:57Z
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

And on the layout (verbatim):

> It would be something like two sections. Maybe the first one is the most recent run, and that would show either changes, no changes, or failed. Then there'd be a separate section with the five most recent backups, whether they succeeded or failed.

### What is there today

Each run overwrites `exports/backup/` and commits it only when the data changed (`scheduledBackupAndPush` in `src/lib/backup.ts`). So the runs with changes are already in the `exports/` git history ("chore: db backup <time>"), but a run with no change, or a failed one, leaves nothing but a line in the cron log.

### What to build

The Backups page shows scheduled backups in two sections, times in US Eastern:

1. **Most recent run**: when it finished and one of: "Changes backed up", "No changes", or "Failed" in red with the error message.
2. **Recent backups**: the 5 most recent, newest first, each with its time and whether it succeeded or failed (in red, with the message). Runs with no changes are left out: they made no backup.

- Successes come from the `exports/` git history, so past ones show from the first day. One committed but not pushed counts as failed ("Not pushed") until a later run pushes it, and the same run is never listed twice.
- The most recent run and the failures need recording from now on, for cron and the page's "Run scheduled backup" button alike, in one place in `src/lib/backup.ts`. Keep them in a small file beside the backups, not in a database table (a table would change the data on every run, and a restore would overwrite it). Keep it out of `exports/backup/`. Failing to write it never stops the backup, and a failed run still fails as it does today.
- Until a run is recorded, the first section says so. The restore button for the last scheduled backup stays.
- The admin API returns all of it (user 1 only, like the rest).

### Out of scope

Choosing an older scheduled backup to restore, alerts for a failed backup, and changes to the cron job.

### Done when

- Tests: more than 5 backups with changes, one committed but not pushed, a run with no changes, a failed run then a good one, no git history, an unwritable or damaged record file.
- The admin-backup-restore spec, `openapi.yaml` and `llm-context.md` updated. On dev; to production with a later release.
