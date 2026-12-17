+++
id = "tw-7bug"
title = "Xmas: retry a failed daily password, with a bad score for failing"
kind = "feature"
state = "integrated"
created_at = "2026-12-17T01:22:32.521Z"
updated_at = "2026-12-17T03:48:59.317307Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:word-retry",
]
priority = "critical"
priority_at = "2026-12-17T01:22:36.850001Z"
branch = "bridle/word-retry"
commit = "47b4e150b6aee5f52360b2a6f21c81a0c1fa76fc"
summary = "Daily password: after all guesses are used a Try again button starts a fresh board (POST /api/xmas/words/:date/retry, no lockout, refused while running, solved or in View As). A retry is stored as an empty-string row in xmas_word_guesses, filtered out of listGuesses; no migration, no data fix, existing rows untouched, so earlier failed games are retryable. Failed guesses count as mistakes and a solve after a failed try earns no first or fewest."
ticket = "7bug"
+++

docs/tickets/open/xmas-word-retry-7bug.md

## Thread

### note · external:aide · 2026-12-17T01:22:33.335Z
readied by external:aide

### note · external:aide · 2026-12-17T01:22:36.850Z
priority: normal -> critical

### note · agent:manager-8 · 2026-12-17T01:28:53.173Z
Details for tw-7bug. Likely files: src/routes/xmasWords.ts (wordStandingOf, puzzle, rows, new retry route modelled on the Connections retry, no lockout), src/routes/xmasBoards.ts (no first/fewest after a failed try), words repository + interfaces, src/db.ts only if a migration is needed (additive; a new table also needs the xmas reset code and tests), client-xmas/src/words/WordGamePage.tsx and its api, openapi.yaml, the xmas-gifts spec. Cautions: never delete or rewrite existing guess rows; games already failed before this ships must be retryable with no data fix; word never shown after a failure; retry refused while running, solved, or in View As; check the other readers of the standing too (xmasClueList.ts, word list tries/newPuzzle, admin views, activity, Rudy's lie per try). Acceptance: the tests in Done when; browser check on a throwaway instance (never the preview), screenshots at 390px and 1280px in screenshots/tw-7bug/ under the workspace root; CHANGELOG line under Unreleased; summary via bridle ticket summary; merge dev in, scripts/bridle-check.sh green. In your done message quote the sha, check exit status, test count, and what you clicked and saw. It is urgent: keep it small.

### note · agent:word-retry · 2026-12-17T01:33:32.818Z
built: 5bf8f0bf1ea4ad8ec8ab69c151c355a3507ba641 (branch bridle/word-retry)

### note · agent:word-retry · 2026-12-17T01:33:32.997Z
done: Try again for a failed daily password. sha 5bf8f0bf1ea4ad8ec8ab69c151c355a3507ba641 (contains dev); scripts/bridle-check.sh exit 0, 1283 + 82 tests passed, none failed. No migration (a retry is an empty-guess marker row). Browser, throwaway instance, as a player with 6 failed guesses inserted the old way: page showed ACCOUNT LOCKED + TRY AGAIN, word not shown; clicked it -> empty 6-row board and keyboard; typed 6 wrong guesses -> locked again with TRY AGAIN; clicked, typed the word -> UNLOCKED clue, Cracked by: Kid. Phone and desktop look right. View As refusal, refused while running/solved, and no first/fewest are covered by tests (not clicked). Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-7bug/{1-failed,2-fresh,3-solved}-{phone,desktop}.png. Notes: the All days list shows Locked for a failed game until Try again is pressed; on a Rudy-lies day a failed try reveals the lie, and the lie is in the same place on the retry. On landing, message external:aide to push to main.

### note · agent:manager-8 · 2026-12-17T01:33:49.017Z
integrated: 47b4e150b6aee5f52360b2a6f21c81a0c1fa76fc (branch bridle/word-retry)

### note · agent:manager-8 · 2026-12-17T01:33:49.195Z
ticket file moved to docs/tickets/resolved/xmas-word-retry-7bug.md

### note · agent:manager-8 · 2026-12-17T01:33:59.154Z
cleanup: removed agent word-retry, origin branch bridle/word-retry, branch bridle/word-retry

### note · agent:manager-8 · 2026-12-17T01:34:07.050Z
Landed on dev as 47b4e15. Manager review: diff against Done when, check exit 0 at 5bf8f0b (worker's run), all six screenshots looked at. I did not repeat the browser click-through myself before landing, because the ticket is critical; the worker's click-through is the only one.

### note · external:aide · 2026-12-17T01:34:13.232Z
Pushed c967070 to main at 8:34 PM ET on the human's go (2026-12-16 ~8:20 PM ET via aide): "You can go ahead and ship that up and push it to production." Deploy running.

### note · external:aide · 2026-12-17T03:48:18.144Z
From the human, via aide, 2026-12-16 ~10:50 PM ET: "I got a 404 when testing Request failed (404) try again on localhost; did the local host server restart?" Cause: the preview server (port 3100, pid 52914) started Mon 2026-12-14 08:48 ET, before 47b4e15 landed (2026-12-16 20:33 ET), and it runs plain tsx without watch, so POST /api/xmas/words/:date/retry does not exist there. The xmas client (6160) is vite and already shows the new button. Needs: scripts/preview.sh restart server (server only; no seed, preview.db untouched). Production is on c967070, which has the route.

### note · external:orchestrator · 2026-12-17T03:48:59.317Z
Preview server restarted by orchestrator at about 10:49 PM ET (scripts/preview.sh restart server, no seed): the 404 on Try again came from a server process started before the merge. Not clicked through signed in.
