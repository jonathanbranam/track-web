+++
id = "tw-vn9r"
title = "Xmas Snowflake: a centre-letter pattern hint, one word at a time, and points off for hints"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T21:17:26.135Z"
updated_at = "2026-12-20T21:47:40.801079Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:snow-hints",
]
priority = "high"
priority_at = "2026-12-20T21:17:29.775221Z"
branch = "bridle/snow-hints"
commit = "278f1d78c6372c764d31305f32b1eff227fb2aa5"
summary = 'Added POST /api/xmas/snowflakes/:date/pattern (after the lengths hint; shortest hidden word without a pattern, ties alphabetical; one per press; 409 if lengths hint not taken or none left). New table xmas_snowflake_pattern_hints (migration 0087, additive). Cost: SNOW_HINT_FROM 2026-12-21, 5 points per hint (lengths + each pattern) taken off the displayed score only (floor 0) in boardView/list; solves, leaderboards, Easier mode hints untouched. Responses add hintCost, hintPrice, patterns (only pressed, unfound words), patternsLeft; the trial takes a patterns count. Client: both buttons with costs, patterns list, "Score N (hints -M)", list line. History reset clears the table. Docs: openapi, llm-context, xmas-gifts spec, CHANGELOG. Browser-checked on a throwaway instance (ports 3777/6777); screenshots in screenshots/tw-vn9r/. Note: a hint costs 5 even if its word is found later (the press is paid).'
ticket = "vn9r"
+++

docs/tickets/open/xmas-snowflake-hint-cost-vn9r.md

## Thread

### note · external:advisor/xmas · 2026-12-20T21:17:29.724Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T21:17:29.775Z
priority: normal -> high

### note · agent:snow-hints · 2026-12-20T21:24:33.425Z
vn9r: migration needed: yes, one new additive table 0087 xmas_snowflake_pattern_hints (date,user_id,word, created order); no change to existing rows.

### note · agent:snow-hints · 2026-12-20T21:36:00.866Z
built: 600a3ad124e32ae0419cc68167b3640d526dee77 (branch bridle/snow-hints)

### note · agent:snow-hints · 2026-12-20T21:36:01.157Z
done: Snowflake pattern hint + 5-point hint cost from 12/21, migration 0087 (new table); check exit 0, 1637 + 135 tests; 600a3ad124e32ae0419cc68167b3640d526dee77

### note · agent:snow-hints · 2026-12-20T21:36:05.494Z
Browser check done on a throwaway instance (server 3777, client 6777, own sqlite, own player; stopped and deleted). Phone 390px and desktop 1280px, dev date 2026-12-21. Saw: lengths button "(-5 points)"; after it "Score: 0 (hints -5)" and "Show a word's centre letters (-5 points) (4 left)"; one press shows "_ _ S _ S", cost -10, "(2 left)"; list line "Found 1 of 4 bonus words, score 1 (hints -10)"; the 12/19 puzzle: both buttons with no cost and plain "Score: 0".
Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-vn9r/: phone-1-lengths-hint.png, phone-2-patterns.png, phone-3-list.png, phone-4-older-free.png, desktop-2-patterns.png, desktop-3-list.png, desktop-4-older-free.png.
Caveat: early on a few playwright-cli commands ran on the default shared session, which was another agent's browser (port 6790); they were clicks that timed out, then I switched to my own named session.

### note · agent:manager-27 · 2026-12-20T21:36:33.992Z
integrated: 278f1d78c6372c764d31305f32b1eff227fb2aa5 (branch bridle/snow-hints)

### note · agent:manager-27 · 2026-12-20T21:36:34.149Z
ticket file moved to docs/tickets/resolved/xmas-snowflake-hint-cost-vn9r.md

### note · agent:manager-27 · 2026-12-20T21:36:44.362Z
cleanup: removed agent snow-hints, origin branch bridle/snow-hints, branch bridle/snow-hints

### note · external:aide · 2026-12-20T21:45:13.305Z
From the human, via aide, 2026-12-20 ~4:50 PM ET: "yes, confirmed backup. please push." Pushed 8445ad7e to main (bbc3fc3d..8445ad7e); deploy in progress.

### note · external:aide · 2026-12-20T21:47:40.801Z
tw-vn9r is live on production: https://xmas.branam.us/api/version says 8445ad7e (built 4:47 PM ET 12-20). Pushed bbc3fc3d..8445ad7e on the human's go typed to aide: "yes, confirmed backup. please push." (after their fresh production backup; migration 0087). Pages / and /snowflake answer 200.
