---
id: tw-mbdx
title: Scheduled backup must refuse when exports/ is not its own git repository
kind: fix
created: 2026-12-25
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-25T04:42:40Z
---

## The ask

Found by the tw-sxay worker, 2026-12-19; not caused by that ticket.

`scheduledBackupAndPush` (src/lib/backup.ts) runs git status, commit and push with `exports/` as the working folder and assumes it is a standalone repository. On a development server or the preview it is not one, so git uses the parent track-web repository: "Run scheduled backup" there can push whatever unpushed track-web commits the current branch has.

Build:
1. Before any git command, check that `exports/` is the top of its own repository: `git rev-parse --show-toplevel` equals the real path of `exportsBaseDir()` (it may be a symlink). If not, fail with a clear message and run no commit or push.
2. `scheduledBackupHistory` shows no git entries in that case.
3. Production must behave as before: there `exports/` is documented as its own repository.

Done when: tests (src/lib/backup.test.ts, temp folders only, BACKUP_DIR) cover `exports/` inside another repository (nothing committed or pushed, clear error), as its own repository, and through a symlink. Never run the real scheduled backup. CHANGELOG, scripts/bridle-check.sh.

This is in src/, outside the scope rule; the human allowed it for this fix, 2026-12-24 evening ET, via aide: "Yes on the backup fix". It is not a production go. Model: Sonnet.
