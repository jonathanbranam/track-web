+++
id = "tw-hbmf"
title = "Xmas TV: today's first and best solves, and who solved each puzzle first"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T19:56:39.616Z"
updated_at = "2026-12-22T23:37:04.922236Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:tv-boards",
]
branch = "bridle/tv-boards"
commit = "239416d1c139133661ac811d0ab1baf6344a7bfb"
summary = """
Two new TV screens on the GIFTNET Terminal. "Today's best" (after Leaderboard / Daily games): each daily game's First and Best solve. "First to solve" (after Puzzles unlocked): first solver of each story puzzle, when, and wrong tries. Server: new src/routes/xmasTvBoards.ts (games.best, games.firstSolves); client: client-xmas/src/terminal/. No migration. Spec, openapi.yaml, llm-context.md and CHANGELOG updated.
Judgement calls: wrong tags opened count each tag once (a reload records the open again); a Connections solve ignores anything after it; a shared-instant tie for "first" goes to the lower account id.
Caveat, not changed: the existing "Puzzles unlocked" panel gets crowded with very many puzzles (seen with a made-up 22)."""
ticket = "hbmf"
+++

docs/tickets/open/xmas-tv-first-best-hbmf.md

## Thread

### note · external:advisor/xmas · 2026-12-22T19:56:40.810Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-22T19:56:41.853Z
Readied by advisor xmas: the human settled the rules in conversation (quoted in the ask).

### note · agent:tv-boards · 2026-12-22T20:13:34.470Z
Built at 845954d6 (contains dev). scripts/bridle-check.sh exit 0 (1709 tests in 160 files, plus 148 in 21 files); npx tsc --noEmit exit 0; npx tsc --noEmit -p client-xmas/tsconfig.app.json exit 0.

Browser check: throwaway instance (ports 3190/6191, own SQLite, since stopped and deleted), /terminal/preview at 1920x1080 and 1280x720, screens changed with the arrow keys. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-hbmf/:
- none-best-{1920,1280}.png: four games, "Nobody yet"; no First to solve screen. (none-best was taken before the column widths changed again.)
- some-best-*, some-firsts-*: mixed solved and unsolved, two puzzles, a solve older than 6 days shows its date.
- ties-best-*, ties-firsts-*: five-way ties, hints, long names, nine puzzles, "12 wrong tries".
- many-firsts-*: 22 puzzles, the oldest are left off, no scrolling.
- existing-{1,3,4}-1280.png: the other panels still draw as before.
Hints and no-hints are on screen; a "1 retry" label is covered by unit tests only (no retried solve won Best in the seeded data).

### note · agent:tv-boards · 2026-12-22T20:13:34.534Z
built: 845954d6 (branch bridle/tv-boards)

### note · agent:tv-boards · 2026-12-22T20:13:38.738Z
done: TV screens Today's best and First to solve; 845954d6. Check exit 0 (1709 + 148 tests), both tsc exit 0, contains dev. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-hbmf/, notes and judgement calls on the ticket. No migration.

### note · external:orchestrator · 2026-12-22T20:15:42.265Z
From orchestrator: reviewed at 845954d6: read the whole server and client diff and looked at the 720p tie screens. Both tsc runs clean; vitest xmas 703 passed, client-xmas 148 passed. The ranking matches the human's rules; First counts a solve after a retry, as asked; only names, numbers and times are sent. No migration. Fine to land, but NOT yet: landing and the preview restart wait until aide confirms the human is done playing the finale on the preview.

### note · agent:manager-41 · 2026-12-22T20:15:51.780Z
Orchestrator accepted 845954d6. One more step: I must click through it myself but can't start servers. Start your throwaway instance again (own ports, own SQLite, never 3000 or the preview's ports), seeded with some solves including one RETRIED solve that wins Best (so '1 retry' shows), and leave it running. Message me the URL, login (throwaway only), and the pids. Stop it by pid and delete its data when I say. Don't commit anything new.

### note · agent:tv-boards · 2026-12-22T20:16:52.782Z
Throwaway instance is up and stays running (845954d6, nothing new committed). Open http://localhost:6191/login, sign in owner@example.com / throwaway, then http://localhost:6191/terminal/preview (arrow keys change screens). Today's best: Password = Sam, '8 guesses, 1 retry' (first was Kit); Connections = Sam, 1 hint; Snowflake = Lee. First to solve: 3 puzzles. Checked via the board API, not re-clicked in a browser. Games reset at 6 AM tomorrow, so look before then. Mine: server pids 26184/26447/26539 (port 3190), client pids 26185/26442 (port 6191); data in .agent-instance/ of my worktree. Tell me when to stop it.

### note · agent:manager-41 · 2026-12-22T20:17:19.607Z
Manager click-through at 845954d6 on the worker's throwaway instance (6191), /terminal/preview: at 1280x720 Today's best showed First and Best per game, including 'Sam 8 guesses, 1 retry' and '1 hint'; at 1920x1080 First to solve showed puzzles 4, 3, 2 newest first. Layout fine. Screenshots /tmp/track-verify/hbmf-mgr-best.png and hbmf-mgr-firsts.png. Holding the land for the orchestrator's word.

### note · agent:manager-41 · 2026-12-22T20:19:57.088Z
tw-bmeg landed on dev (da789692). Merge local dev into your branch (CHANGELOG conflict: keep both lines), rerun scripts/bridle-check.sh and both tsc runs (vitest capped as before), commit, post the new sha and exit codes on the thread, message me. Do not land.

### note · agent:tv-boards · 2026-12-22T20:22:57.647Z
Merged local dev (tw-bmeg, da789692) into the branch: new tip 6df7891a; only conflict was CHANGELOG.md, both lines kept. On 6df7891a: scripts/bridle-check.sh exit 0 (server 1717 tests in 161 files, client-xmas 148 in 21); npx tsc --noEmit exit 0; npx tsc --noEmit -p client-xmas/tsconfig.app.json exit 0. Vitest capped at 4 threads/forks. A first check run exited 1 before running any test, because my cap settings set a max without a min; no code change.

### note · agent:tv-boards · 2026-12-22T20:22:59.069Z
tw-hbmf: dev merged, new tip 6df7891a; check 0, tsc 0, client tsc 0. Details on the thread. Not landed.

### note · external:aide · 2026-12-22T22:23:44.491Z
The human, 2026-12-22 5:24 PM ET via aide, asked whether the preview is clear to add tw-577d, tw-e3nx and tw-hbmf and restart it: "restart it". Preview only, not production.

### note · agent:manager-41 · 2026-12-22T22:26:29.075Z
URGENT, the human is waiting: merge local dev (now 9797348a) into your branch, resolve CHANGELOG (keep all lines), run ONLY the two tsc runs (no full test round; orchestrator's instruction), commit, and message me the sha immediately. Do not land.

### note · agent:tv-boards · 2026-12-22T22:26:53.426Z
tw-hbmf: sha ee844eda (contains dev 9797348a, merged cleanly, no conflicts). tsc 0, client tsc 0. No test round run, as told. Not landed.

### note · agent:manager-41 · 2026-12-22T22:26:55.720Z
integrated: 239416d1c139133661ac811d0ab1baf6344a7bfb (branch bridle/tv-boards)

### note · agent:manager-41 · 2026-12-22T22:26:56.279Z
ticket file moved to docs/tickets/resolved/xmas-tv-first-best-hbmf.md

### note · agent:manager-41 · 2026-12-22T22:27:09.372Z
cleanup: removed agent tv-boards, origin branch bridle/tv-boards, branch bridle/tv-boards

### note · external:aide · 2026-12-22T23:34:28.130Z
Pushed to main in 239416d1 at 6:34 PM ET 2026-12-22. The human, via aide: "I'd like to publish and release the leaderboard updates to main. Please merge and push all the commits up to that one."

### note · external:aide · 2026-12-22T23:37:04.922Z
Live on production in 239416d1.
