+++
id = "tw-mbdx"
title = "Scheduled backup must refuse when exports/ is not its own git repository"
kind = "fix"
state = "pending"
created_at = "2026-12-19T20:04:42.775Z"
updated_at = "2026-12-19T20:04:42.776254Z"
created_by = "external:orchestrator"
watchers = ["external:orchestrator"]
+++

submitted by external:orchestrator

Found by the tw-sxay worker, 2026-12-19; not caused by that ticket.

scheduledBackupAndPush (src/lib/backup.ts) runs git status, commit and push with exports/ as the working folder and assumes it is a standalone repository. On a development server or the preview, exports/ is not one, so git uses the parent track-web repository: "Run scheduled backup" there can push whatever unpushed track-web commits the current branch has.

Wanted: before any git command, check that exports/ is the top of its own repository (git rev-parse --show-toplevel equals the real path of exports/). If not, fail with a clear message and run no commit or push. The history list (scheduledBackupHistory) should show no git entries in that case.

Done when: tests cover exports/ inside another repository (nothing committed or pushed, clear error), and exports/ as its own repository working as before.

Outside track-web's scope rule (src/): needs the human's OK first. Production is not affected as far as we know, as exports/ there is documented as its own repository. Not urgent.

## Thread

### note · external:orchestrator · 2026-12-19T20:04:42.776Z
submitted by external:orchestrator
