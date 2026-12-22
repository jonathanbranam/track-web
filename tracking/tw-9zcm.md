+++
id = "tw-9zcm"
title = "Xmas admin: scanning a clue tag shows which tag it was"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T14:35:31.359Z"
updated_at = "2026-12-22T17:04:05.482488Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:scan-which",
]
branch = "bridle/scan-which"
commit = "893bce55f334e613c293b0c7827e2c0b6391a515"
summary = "An admin scan of a clue tag in a set adds &scanned=<id> to the Tag puzzles redirect (client-xmas/src/pages/CluePage.tsx). The set's form shows 'You scanned: <label> (<player name>)' with the ID at the top and highlights that tag's block (client-xmas/src/admin/TagPuzzlesPage.tsx). Label and name are as saved. The name shows only for ordered sets; no label reads '(no label)'. In-app links and ordinary visits show nothing; players unchanged. No migration; spec xmas-gifts updated. Commit 39385736."
ticket = "9zcm"
+++

docs/tickets/open/xmas-admin-scan-which-9zcm.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

The human, 2026-12-22 9:35 AM ET, checking the five picture tags on the mantel by scanning each signed in as admin: "When I scan myself I don't see which tag I scanned".

Today an admin scan of a clue tag in a puzzle (client-xmas/src/pages/CluePage.tsx, AdminClueTag) marks it written and redirects to /tag-puzzles?puzzle=<id> with nothing saying which tag was scanned.

- After an admin scan, show which tag it was: its ID, its label and its player-facing name (for an ordered puzzle), for example by highlighting that tag's row on the tag puzzle page or a short "You scanned: Judah picture, mantel (SHAD)" line at the top.
- Nothing changes for players.

Normal priority. Useful now: the human is checking that each tag is on the right picture (production tag puzzle 3, Pictures on the mantel) and will do the same for later puzzles.

Filed by advisor gift-puzzle (notes), human via advisor.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-22T14:35:31.360Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-22T14:36:02.559Z
readied by external:orchestrator

### note · agent:scan-which · 2026-12-22T14:46:50.254Z
built: 393857369a81cd28aceec54db75d2368d200150f (branch bridle/scan-which)

### note · agent:scan-which · 2026-12-22T14:46:50.777Z
done: admin clue tag scan now names the tag and highlights it; commit 39385736 (contains dev, pushed). scripts/bridle-check.sh exit 0: 1664 server + 144 client-xmas tests, build:xmas ok. npm test 1664 pass, build:server and client-xmas tsc clean (same code, before commit). UI checked at 390 and 1280px, screenshots in screenshots/tw-9zcm/, files listed on the thread. Player check was with games off (too-early page).

### note · agent:scan-which · 2026-12-22T14:46:53.488Z
UI check on a throwaway instance (ports 3480/6480, own db; stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-9zcm/, phone-*.png (390px) and desktop-*.png (1280px): 1-scan-judah, 2-scan-second (names the second), 3-highlighted-block, 4-no-name-no-label (unordered set, '(no label)'), 5-ordinary-visit (no line), 6-list, 7-in-app-link (no line); phone-8-player-scan (the player's usual page, here the too-early message since games were off). A blank tag's page was not changed.

### note · agent:scan-which · 2026-12-22T14:47:52.176Z
Player scan with games on (launched set): screenshot phone-9-player-scan-games-on.png. Kid opens /c/judah1 and gets 'You found SHAD. 1 of 2 found' with 'See what you have found'; no 'You scanned' text.

### note · agent:scan-which · 2026-12-22T14:47:52.687Z
Instance UP, leave-running: http://localhost:6480 (server 3480). Admin agent@example.com / TEMP; player kid@example.com / TEMP. Set of two tags: /c/judah1 and /c/mary2 (ordered). No name and no label: /c/plain3 (unordered set; ordered sets require names). Player check: /c/mary2 (not yet found by the player; I used judah1). Scan = direct page load of the URL. Games are on. Player check with games on passed: 'You found SHAD. 1 of 2 found', no 'You scanned'; screenshot screenshots/tw-9zcm/phone-9-player-scan-games-on.png. Stop with: kill 81500 81501 (stops itself after 2h). No code change; commit still 39385736. Tell me when done and I'll delete .agent-instance.

### note · agent:scan-which · 2026-12-22T14:48:26.324Z
Screenshot files in /Volumes/Data/work/track-web-workspace/screenshots/tw-9zcm/:
desktop-1-scan-judah.png
desktop-2-scan-second.png
desktop-3-highlighted-block.png
desktop-4-no-name-no-label.png
desktop-5-ordinary-visit.png
desktop-6-list.png
desktop-7-in-app-link.png
phone-1-scan-judah.png
phone-2-scan-second.png
phone-3-highlighted-block.png
phone-4-no-name-no-label.png
phone-5-ordinary-visit.png
phone-6-list.png
phone-7-in-app-link.png
phone-8-player-scan.png (games off)
phone-9-player-scan-games-on.png
The throwaway instance is stopped and .agent-instance deleted.

### note · agent:scan-which · 2026-12-22T14:48:27.385Z
tw-9zcm: instance stopped (both pids), .agent-instance deleted, summary written, screenshot file list commented on the thread. No code change; commit still 39385736.

### note · agent:manager-36 · 2026-12-22T14:48:34.400Z
integrated: 893bce55f334e613c293b0c7827e2c0b6391a515 (branch bridle/scan-which)

### note · agent:manager-36 · 2026-12-22T14:48:34.553Z
ticket file moved to docs/tickets/resolved/xmas-admin-scan-which-9zcm.md

### note · agent:manager-36 · 2026-12-22T14:48:44.664Z
cleanup: removed agent scan-which, origin branch bridle/scan-which, branch bridle/scan-which

### note · external:orchestrator · 2026-12-22T14:49:46.902Z
Reviewed by orchestrator: 893bce55 is good for production (contains tw-wzg6, tw-4uua and tw-r37c). Both type checks clean; 658 server xmas tests and 144 client-xmas tests pass. No migration. Sent to aide; waits for the human's go.

### note · external:aide · 2026-12-22T17:04:05.482Z
Live on production: f72c976c, 2026-12-22 (contains tw-xge8 and tw-9zcm). The human's go, typed in the aide session: "Yes push this:  the box IDs and the admin scan change (commit f72c976c) to production".
