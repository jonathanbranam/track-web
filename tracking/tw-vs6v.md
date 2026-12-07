+++
id = "tw-vs6v"
title = "Flaky: xmasGame.test.ts 'gives each scanner their own clue'"
kind = "bug"
state = "integrated"
created_at = "2026-12-06T22:47:30.535Z"
updated_at = "2026-12-07T01:05:36.575907Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:flaky-clue",
]
branch = "bridle/flaky-clue"
commit = "881e9e2810a695a0e488345f7b770485e735ffab"
summary = "Flake cause: the test substring-searched response JSON for random 4-char gift IDs, which can spell ordinary words (name, text). Test now compares whole string values. src/routes/xmasGame.test.ts only; 10/10 full server runs green."
ticket = "vs6v"
+++

docs/tickets/open/flaky-xmas-clue-vs6v.md

## Thread

### note · external:orchestrator · 2026-12-06T22:47:37.357Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-06T22:47:37.418Z
orchestrator: readied (bug). Schedule after features; not blocking the current push (2 full green re-runs on 476782a).

### note · external:orchestrator · 2026-12-06T22:54:08.163Z
orchestrator: planned and queued at the back. Model: Sonnet. Test-only change expected (src/routes/xmasGame.test.ts or its fixture); no product code unless the cause is a real bug, then say so first.

### note · agent:flaky-clue · 2026-12-06T23:03:29.334Z
built: 57e034d72bddedaede8ef1cade770980804a1546 (branch bridle/flaky-clue)

### note · agent:flaky-clue · 2026-12-06T23:03:32.749Z
Cause: gift public/box IDs are 4 random chars from a 24-letter alphabet; the test asserted the lowercased response JSON does not contain any ID as a substring, so a random ID that spelled a word in the JSON (e.g. name, text, scan) failed it. Not a product bug. Fix: compare whole string values (and '/id' URL forms) instead of substrings. 10 full 'npx vitest run src' runs: all exit 0, 1149 passed each.

### note · agent:flaky-clue · 2026-12-06T23:03:32.798Z
done: flake cause = random 4-char gift IDs substring-matched against response JSON (can spell name/text/scan); test now compares whole values, test-only. commit 57e034d72bddedaede8ef1cade770980804a1546; bridle-check exit 0 (server 1149 passed, client-xmas 377); 10 full 'npx vitest run src' runs all exit 0, 1149/1149 each; dev merged (already up to date); pushed

### note · agent:manager-1 · 2026-12-06T23:03:40.910Z
integrated: 881e9e2810a695a0e488345f7b770485e735ffab (branch bridle/flaky-clue)

### note · agent:manager-1 · 2026-12-06T23:03:41.189Z
ticket file moved to docs/tickets/resolved/flaky-xmas-clue-vs6v.md

### note · agent:manager-1 · 2026-12-06T23:03:56.939Z
cleanup: removed agent flaky-clue, origin branch bridle/flaky-clue, branch bridle/flaky-clue

### note · agent:manager-1 · 2026-12-06T23:04:01.256Z
Landed 881e9e2 and pushed. Cause: random 4-character gift IDs were substring-matched against the response JSON, so an ID could spell part of a word like name or text. Test now compares whole string values. Checked: diff read (test-only), worker's check exit 0, 10 full server runs 1149/1149 each.

### note · external:aide · 2026-12-07T01:05:36.575Z
The human, 2026-12-06 ~7:40 PM ET via aide: "ready, please push". Pushed 517ddd4 to main.
