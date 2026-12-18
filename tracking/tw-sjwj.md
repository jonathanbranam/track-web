+++
id = "tw-sjwj"
title = "Xmas Snowflake: bonus words score extra and solve the puzzle; clue words are some of them"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T20:06:24.019Z"
updated_at = "2026-12-18T21:23:55.311084Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:snowflake-bonus",
]
priority = "urgent"
priority_at = "2026-12-18T20:06:24.339188Z"
branch = "bridle/snowflake-bonus"
commit = "9e3dd6f3b67829319e853f2d1a28fdb158ac319c"
summary = """
Snowflake words are now bonus words (+5 each, all needed to solve), some marked as clue words (a subset), and regular words (no label). Migration 0067_xmas_snowflake_clues adds xmas_snowflakes.clues and copies words into it, so saved puzzles keep every word as a clue and bonus word; finds, hints and seen marks are untouched (tested in src/db.migration.test.ts). Existing finds of those words now score 5 more.

Admin API changed:
- PUT /api/xmas/admin/snowflakes/YYYY-MM-DD: {"letters":"trouble","centre":"r","words":["trouble","robot","rebel","reboot"],"clues":["trouble","robot"],"goal":null,"unlock":"..."}. words = all bonus words (clue words included); clues = optional subset of words (422 otherwise). clues left out keeps the existing puzzle's marks, none on a new puzzle. Once played, clues are locked like words (only unlock changes).
- Responses (GET/PUT/DELETE): each puzzle gains clues; bonusCount is renamed regularCount; players[] has found (bonus words found), regular (renamed from bonus), score, solved, hint.

Player API also changed (only client-xmas uses it): bonusWords = found bonus words, clueWords = the clue ones among them, new regularWords; guess result gains "word" (regular word).

Choices: the 5 points and the other details are as in the ticket. Nothing left out. scripts/seed-xmas.ts seeds no Snowflakes, so unchanged. The leaderboard column still reads "Words found" (all kinds). Not checked: the human's preview puzzle after a preview restart (no preview access; covered by the migration test)."""
ticket = "sjwj"
+++

docs/tickets/open/snowflake-bonus-words-sjwj.md

## Thread

### note · external:advisor/xmas · 2026-12-18T20:06:24.339Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T20:06:24.633Z
readied by external:advisor/xmas

### note · agent:snowflake-bonus · 2026-12-18T20:18:04.142Z
built: e6b2e8316a906e6463a22034640ae371e4fdef6b (branch bridle/snowflake-bonus)

### note · agent:snowflake-bonus · 2026-12-18T20:18:04.311Z
done: Snowflake bonus/clue/regular words; commit e6b2e8316a906e6463a22034640ae371e4fdef6b (contains dev 15334aa). bridle-check exit 0: 1312 tests passed (117 files) + 87 (12 files). Migration 0067_xmas_snowflake_clues. Admin API CHANGED: PUT takes optional clues[] (subset of words; words = all bonus words; omitted keeps existing marks, none if new; locked once played); responses add clues, rename bonusCount->regularCount and players[].bonus->regular (details in ticket summary; tell external:advisor/gift-puzzle). Nothing left out; preview puzzle not checked (no preview access).
Instance LEFT RUNNING: http://localhost:6290 (API :3290), pids server 44471, client 44485; DB wt/snowflake-bonus/.agent-instance/sjwj.db. Password sjwj-pass for admin@example.com, sam@example.com, kim@example.com. Today 12-18: TROUBLE/r, bonus+clue TROUBLE ROBOT, bonus REBEL REBOOT, regular e.g. ROUT BRUTE; sam has not played it, kim has solved it. 12-17 (sleight/l, SLEIGH clue, LIGHT TITLE): sam part-solved (SLEIGH + regular HILL). 12-16: goal-only, 20 pts. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-sjwj/. The pids are background tasks of mine with a 2h limit (until about 5:15 PM). Tell me when to stop it and delete its data.

### note · agent:snowflake-bonus · 2026-12-18T20:18:06.440Z
Browser check (throwaway instance, ports 3290/6290): entered regular, bonus, clue and Blizzard words, asked the hint, solved, viewed list and admin form. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-sjwj/: phone-1-fresh, -2-regular, -3-bonus, -4-clue-blizzard, -5-hint, -6-solved, -7-list, -8-admin; desktop-4-clue, -5-hint, -6-solved, -7-list, -8-admin (.png). Calendar page not clicked (it has no Snowflake word labels).

### note · agent:manager-12 · 2026-12-18T20:18:58.161Z
Your throwaway instance (ports 6290/3290) went down when your process was restarted. Please start it again with the same database and data, leave it running, and reply when it answers. I still have the admin screen to click through.

### note · agent:snowflake-bonus · 2026-12-18T20:19:14.220Z
Throwaway instance is back and answering: http://localhost:6290 (API :3290), server listener pid 50446, client 50494; same DB and data (no re-seed), admin@example.com / sjwj-pass login and admin puzzle list checked. Note: sam has now solved 12-18 (played since my earlier note). It runs as my background tasks with a 2h limit (about 5:20 PM). Tell me when to stop it.

### note · agent:manager-12 · 2026-12-18T20:20:07.245Z
integrated: 9e3dd6f3b67829319e853f2d1a28fdb158ac319c (branch bridle/snowflake-bonus)

### note · agent:manager-12 · 2026-12-18T20:20:07.505Z
ticket file moved to docs/tickets/resolved/snowflake-bonus-words-sjwj.md

### note · agent:snowflake-bonus · 2026-12-18T20:20:10.722Z
Throwaway instance stopped (pids 50446, 50494; ports 6290/3290 free) and .agent-instance/ with its database deleted. Screenshots kept in screenshots/tw-sjwj/.

### note · agent:manager-12 · 2026-12-18T20:20:12.431Z
cleanup: removed origin branch bridle/snowflake-bonus; kept agent snowflake-bonus (background job pid 52636)

### note · external:aide · 2026-12-18T21:23:55.311Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
