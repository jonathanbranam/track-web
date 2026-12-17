+++
id = "tw-7bug"
title = "Xmas: retry a failed daily password, with a bad score for failing"
kind = "feature"
state = "claimed"
created_at = "2026-12-17T01:22:32.521Z"
updated_at = "2026-12-17T01:28:53.173428Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:word-retry",
]
priority = "critical"
priority_at = "2026-12-17T01:22:36.850001Z"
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
