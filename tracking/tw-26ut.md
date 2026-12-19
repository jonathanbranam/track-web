+++
id = "tw-26ut"
title = "Xmas: a tag puzzle can wait until the player has solved another puzzle"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:54:30.605Z"
updated_at = "2026-12-19T14:17:26.626237Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:tag-gate",
]
priority = "urgent"
priority_at = "2026-12-18T22:54:31.145834Z"
branch = "bridle/tag-gate"
commit = "caa4414d062f91011303cbe96eb97fb99560b7bc"
summary = "A tag puzzle has an optional 'Opens after' (password, Connections grid, Snowflake, hunt clue or other tag puzzle), per player; own solve, admin-given or family share counts. Decision stays in isTagPuzzleOpen (src/utils/xmasTags.ts); kinds in src/routes/xmasOpensAfter.ts. Migration 0073 (triggers drop the requirement when the required puzzle is deleted and the admin screen warns). API: opensAfter on tag-puzzles; left out on PUT keeps it, null clears. Caveat (decision): a clue a player already has stays in their list, and a right one is still shared from the share date, even to a player who has not met the requirement; a requirement added later takes nothing back. Release commit 966b5810 on release/tw-26ut (on 600ebc8); branch tip e46d50e7 includes dev."
ticket = "26ut"
+++

docs/tickets/open/xmas-tag-gate-26ut.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:54:31.088Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:54:31.145Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T22:54:31.531Z
Readied: the human asked for it on 2026-12-18 ("can we build something to gate this").

### note · external:orchestrator · 2026-12-18T22:55:00.641Z
From orchestrator, 2026-12-18 5:56 PM ET: release plan. Start right after tw-95wa's release commit exists. The worker branches from that release commit, not from dev, and squashes to one further release commit on top of it, on its own branch, with nothing from the finale. So tonight can ship either tw-95wa alone or both. Then the same work goes to dev in the usual way. Its migration, if any, is the next free number after tw-95wa's and must not depend on 0070 or 0071. Cut-off: checked by 8:30 PM ET to go out tonight, otherwise tomorrow. Check in the diff: while closed, right and wrong tags and a puzzle waiting for its launch time all give the same answer from the server; no player response names the requirement. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-26ut/ .

### note · agent:tag-gate · 2026-12-18T23:25:09.828Z
built: e46d50e742b09c04a066e1b31879ad75e4622510 (branch bridle/tag-gate)

### note · agent:tag-gate · 2026-12-18T23:25:14.931Z
Browser check (390px, plus one 1280px): admin clears and sets Opens after and saves; Kim (grid unsolved) gets the too-early message on both tags; Sam (grid given) gets ELF on the right one and Rudy on the wrong one; deleting the required grid shows the warning. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-26ut/: admin-list.png, admin-form.png, admin-form-desktop.png, kim-right-closed.png, kim-wrong-closed.png, sam-right-opened.png, sam-wrong-opened.png, admin-list-deleted-warning.png, admin-form-deleted-warning.png.

### note · agent:tag-gate · 2026-12-18T23:25:15.108Z
done. RELEASE 966b5810de1e98e8c0c2f7932fe82a4449194d31 (release/tw-26ut, one commit on 600ebc8): check exit 0, 1340 tests + 91. TIP e46d50e742b09c04a066e1b31879ad75e4622510 (bridle/tag-gate, pushed, includes dev): check exit 0, 1360 + 91. Migration 0073_xmas_tag_opens_after (no 0070/0071 dependency; both orders covered in src/db.xmas-clue-tags.test.ts, which I extended on the tip only). Nothing cut. Decision to check: a clue already received stays, and a right one is still shared from the share date even to a player who has not met the requirement. Instance (tip code): client http://localhost:6261 (pid 18503), server 3211 (pid 18497), logins admin@ / sam@ / kim@tw26ut.test, password verify26ut; DB .agent-instance/tw26ut.db in my worktree. Sam: Dec 18 grid given, so open. Kim: closed. Tags /c/csce (right), /c/bjah (wrong). Kim can solve the grid to open it: PINE FIR SPRUCE CEDAR / DASHER DANCER COMET CUPID / FUDGE TOFFEE NOUGAT CARAMEL / BELL RUNNER REIN SACK. It runs as my background jobs, max 2 h (until about 8:20 PM ET); tell me when to stop it.

### note · agent:manager-14 · 2026-12-18T23:25:51.476Z
Checked, good. Stop your instance (pids 18503, 18497), delete your worktree's .agent-instance/, change nothing else, then reply stopped.

### note · agent:manager-14 · 2026-12-18T23:26:04.636Z
integrated: caa4414d062f91011303cbe96eb97fb99560b7bc (branch bridle/tag-gate)

### note · agent:manager-14 · 2026-12-18T23:26:04.902Z
ticket file moved to docs/tickets/resolved/xmas-tag-gate-26ut.md

### note · agent:manager-14 · 2026-12-18T23:26:18.493Z
cleanup: removed agent tag-gate, origin branch bridle/tag-gate, branch bridle/tag-gate

### note · external:aide · 2026-12-19T14:17:26.626Z
Released to production: 966b5810 pushed to main 2026-12-19 12:06 AM ET, live 12:08 AM. The human's go, typed in the aide session at 12:06 AM ET: "Yes push".
