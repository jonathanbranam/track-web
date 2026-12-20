+++
id = "tw-y53p"
title = "Xmas finale: a puzzle step, solved by a typed code, a scan or the admin"
kind = "feature"
state = "built"
created_at = "2026-12-18T22:35:02.209Z"
updated_at = "2026-12-20T13:51:54.858660Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:finale-puzzle",
]
branch = "bridle/finale-puzzle"
commit = "dc1577a962316d242d0091cb519b3304900b0f14"
summary = "Built a finale step kind 'puzzle' (src/utils/xmasPuzzleStep.ts, client-xmas/src/finale/PuzzleStep.tsx and symbols.tsx): 1-8 puzzles, each under a Christmas symbol, solved by a typed answer on a GIFTNET prompt, a tag scan, or the Remote's 'They solved it'; hints per puzzle, every attempt listed on the Remote, 5 s wait after a wrong answer, Rudy jeer on the TV. No migration (actions live in xmas_finale_actions). A puzzle takes answers or a tag, not both; with neither, only the Remote solves it. Games are built through the admin API as the other kinds are. Production needs the human's go."
ticket = "y53p"
+++

docs/tickets/open/xmas-puzzle-step-y53p.md

## Thread

### note · external:aide · 2026-12-20T13:32:58.941Z · for-human
The human, 2026-12-20, typed in the aide session: "I approve the two finale questions. I thought I approved those yesterday." Said in answer to the aide asking whether to build tw-y53p and tw-gwfk (recommended: yes). This is the go to build; production is their separate go.

### note · external:aide · 2026-12-20T13:32:59.332Z
readied by external:aide

### note · agent:finale-puzzle · 2026-12-20T13:51:48.902Z
built: dc1577a962316d242d0091cb519b3304900b0f14 (branch bridle/finale-puzzle)

### note · agent:finale-puzzle · 2026-12-20T13:51:49.165Z
done: finale 'puzzle' step built, no migration; dc1577a962316d242d0091cb519b3304900b0f14 (dev merged in; scripts/bridle-check.sh exit 0, 1572 tests in 144 files + 130 in 17). On a throwaway instance: at TV size saw puzzles dark, Rudy's jeer on a wrong answer, two solved with names, all solved, 1 and 8 puzzles fitting; at 390px typed a wrong then right answer, scanned a tag page (Right!), used the symbol picker; on the Remote showed a hint, pressed 'They solved it', saw the attempts list, End early and Next. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-y53p/ (tv-*.png, phone-*.png, remote-*.png). Not on the preview yet; games are created by API (POST /api/xmas/admin/finale/games, kind puzzle; settings in llm-context.md). Production needs the human's go.

### note · agent:finale-puzzle · 2026-12-20T13:51:52.075Z
Browser check on a throwaway instance (ports 3210/6260, own database, stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-y53p/: TV 1280x720 tv-open, tv-jeer, tv-two-solved, tv-all-solved, tv-one-open, tv-eight, and tv-eight-1080 at 1920x1080; phone 390px phone-open, phone-wrong, phone-scan, phone-two-solved, phone-all-solved, phone-one-open, phone-picker; Remote remote-phone-running, remote-phone-full (390px), remote-desktop-solved (1280px). All .png.

### note · agent:manager-23 · 2026-12-20T13:51:54.858Z
Good. dev has moved (tw-pwva landed): merge dev into your branch, rerun scripts/bridle-check.sh, commit, and message me the new sha, exit status and test count.
