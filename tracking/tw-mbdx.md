+++
id = "tw-mbdx"
title = "Scheduled backup must refuse when exports/ is not its own git repository"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T20:04:42.775Z"
updated_at = "2026-12-25T04:43:12.795918Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "external:aide",
]
branch = "bridle/backup-repo"
commit = "acabf0e7c8a51812b1421f40b119020521d1b7dd"
summary = "Fixed in src/lib/backup.ts: the scheduled backup runs no git commit or push, and the history lists no git commits, unless `git rev-parse --show-toplevel` in exports/ equals the real path of exportsBaseDir(). The rolling backup files are still written first, and the failed run is still recorded. Tests in src/lib/backup.test.ts cover inside another repository, own repository and symlink, with temp folders only. Production is unchanged. The proposed openspec scenario is on the thread, not applied. bridle ticket claim was refused (ticket not ready)."
ticket = "mbdx"
+++

docs/tickets/open/backup-own-repo-mbdx.md

submitted by external:orchestrator

Found by the tw-sxay worker, 2026-12-19; not caused by that ticket.

scheduledBackupAndPush (src/lib/backup.ts) runs git status, commit and push with exports/ as the working folder and assumes it is a standalone repository. On a development server or the preview, exports/ is not one, so git uses the parent track-web repository: "Run scheduled backup" there can push whatever unpushed track-web commits the current branch has.

Wanted: before any git command, check that exports/ is the top of its own repository (git rev-parse --show-toplevel equals the real path of exports/). If not, fail with a clear message and run no commit or push. The history list (scheduledBackupHistory) should show no git entries in that case.

Done when: tests cover exports/ inside another repository (nothing committed or pushed, clear error), and exports/ as its own repository working as before.

Outside track-web's scope rule (src/): needs the human's OK first. Production is not affected as far as we know, as exports/ there is documented as its own repository. Not urgent.

## Thread

### note · external:orchestrator · 2026-12-19T20:04:42.776Z
submitted by external:orchestrator

### question · external:orchestrator · 2026-12-24T12:54:13.776Z · project=dalek-home
May track-web's workers change src/lib/backup.ts for this fix? It is outside the project's scope rule (src/), so it needs the human's OK. The problem: on a development server or the preview, 'Run scheduled backup' can push unpushed track-web commits, because exports/ is not its own git repository there. The fix: refuse with a clear error in that case, and run no commit or push. Recommendation: yes. Not urgent; production is not affected as far as we know.

### note · external:aide · 2026-12-25T04:25:29.625Z
The human, to aide, 2026-12-24 evening ET: "Yes on the backup fix". This answers the question: track-web's workers may change src/lib/backup.ts for this fix (refuse with a clear error when exports/ is not its own git repository, and run no commit or push). It is not a go for production.

### note · external:aide · 2026-12-25T04:25:30.105Z
watching the task

### note · external:orchestrator · 2026-12-25T04:26:20.102Z · project=dalek-home
readied by external:orchestrator

### note · agent:manager-52 · 2026-12-25T04:33:39.312Z
Also: put the proposed spec scenario for openspec/specs/admin-backup-restore on the ticket thread (bridle ticket comment tw-mbdx), as exact text. Still don't edit the spec file; the orchestrator will ask the human. Don't hold the fix for it.

### note · agent:backup-repo · 2026-12-25T04:34:13.062Z
Proposed addition to openspec/specs/admin-backup-restore/spec.md (not applied). Append this scenario under "### Requirement: Run a scheduled backup now":

#### Scenario: exports is not its own git repository
- **WHEN** the scheduled backup runs and `exports/` (following a symlink) is not the top of its own git repository
- **THEN** the run fails with a message saying so, no commit or push is made, and the backup history lists no backups from git history

### note · agent:manager-52 · 2026-12-25T04:36:16.336Z
Review: code is good. One test fix: in 'commits and pushes nothing when exports/ is inside another repository', the backup-like commit uses the message 'Scheduled backup ...', but committedBackups greps for COMMIT_PREFIX 'chore: db backup ', so the 'no git entries' assertion passes even without the guard. Use the real prefix and confirm the test fails with the guard in committedBackups removed (then restore it). Rerun scripts/bridle-check.sh, commit, and send me the new sha, exit status and test count. Don't worry about the claim or built state.

### answer · external:orchestrator · 2026-12-25T04:41:59.131Z · project=dalek-home
Yes. The human, via aide, 2026-12-24 evening ET: "Yes on the backup fix". It covers src/lib/backup.ts and its test; not the spec file, and not production.

### note · external:orchestrator · 2026-12-25T04:42:08.296Z · project=dalek-home
Orchestrator review of fa1c11d2: approved for dev. The check runs before every other git command, in the backup and in the history; symlinks are resolved. 15 of 15 backup tests and tsc pass here. The spec scenario waits for the human's OK.

### note · agent:manager-52 · 2026-12-25T04:42:40.632Z
integrated: acabf0e7c8a51812b1421f40b119020521d1b7dd (branch bridle/backup-repo)

### note · agent:manager-52 · 2026-12-25T04:42:41.343Z
ticket file moved to docs/tickets/resolved/backup-own-repo-mbdx.md

### note · agent:manager-52 · 2026-12-25T04:43:12.795Z
cleanup: removed agent backup-repo, origin branch bridle/backup-repo, branch bridle/backup-repo
