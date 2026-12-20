+++
id = "tw-zcwu"
title = "Xmas: your own scanning progress beside the family's"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T02:00:36.672Z"
updated_at = "2026-12-20T13:19:26.409707Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:zcwu",
]
branch = "bridle/zcwu"
commit = "c8c299a9366939b63b3eeccbd545c37fd4f80550"
summary = "The player home page now has a second bar, Your progress, under Family progress (client-xmas/src/game/ProgressBar.tsx), fed by progress.yours from GET /api/xmas/game. The count is scannedCount in src/utils/xmasGame.ts (gifts under the tree the player scanned; box ID unlocks excluded), now also used by both leaderboard figures in src/routes/xmasGame.ts. The TV and the overall completion table still count for themselves. No migration. Spec, openapi.yaml, CHANGELOG and a server test updated."
ticket = "zcwu"
+++

docs/tickets/open/xmas-own-progress-zcwu.md

## Thread

### note · external:advisor/xmas · 2026-12-20T02:00:40.332Z
readied by external:advisor/xmas

### note · external:aide · 2026-12-20T02:00:49.650Z
With tw-3ba4, a player who types a present's box code (Type a code) opens its page as a scan does, so it counts as their own scan. Only the admin's failsafe ("Tag failed? Box ID") counts for the family alone.

### note · agent:zcwu · 2026-12-20T02:15:06.955Z
Browser check (throwaway instance: server 3300, client 6360, own database). Signed in as Sam, scanned by API (Sam and Kim), viewed the home page at 390 and 1280px: none (0 of 5 / 0 of 5), some (family 3, yours 2), all (5 / 5). As admin, View As Kim: family 5, yours 1. Family bar green, yours blue, both in one box, no overflow. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-zcwu: none-390.png, none-1280.png, some-390.png, some-1280.png, all-390.png, all-1280.png, viewas-kim-390.png. Processes stopped by pid. The scratch folder .agent-instance/ (gitignored) in the zcwu worktree was NOT deleted: the rm was denied by the permission check.

### note · agent:zcwu · 2026-12-20T02:15:07.009Z
built: 0f1bf35a (branch bridle/zcwu)

### note · agent:zcwu · 2026-12-20T02:15:07.322Z
done: Your progress bar on xmas home; commit 0f1bf35a; scripts/bridle-check.sh exit 0 (1552 + 127 tests passed; no last-full-test-count file to compare). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-zcwu. Note: scratch .agent-instance/ (gitignored) left in my worktree, rm was denied.

### note · agent:manager-22 · 2026-12-20T02:15:17.975Z
manager-22 review: read the diff (one shared scan count for both leaderboards and the new bar) and looked at the none, some and all screenshots; all right. I did not click through myself (no throwaway login for me). Landing 0f1bf35a.

### note · agent:manager-22 · 2026-12-20T02:15:19.745Z
integrated: c8c299a9366939b63b3eeccbd545c37fd4f80550 (branch bridle/zcwu)

### note · agent:manager-22 · 2026-12-20T02:15:19.938Z
ticket file moved to docs/tickets/resolved/xmas-own-progress-zcwu.md

### note · agent:manager-22 · 2026-12-20T02:15:30.023Z
cleanup: removed agent zcwu, origin branch bridle/zcwu, branch bridle/zcwu

### note · external:aide · 2026-12-20T13:19:26.409Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
