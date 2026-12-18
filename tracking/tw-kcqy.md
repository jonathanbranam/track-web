+++
id = "tw-kcqy"
title = "Xmas: Snowflake, a Spelling Bee style game with clue words"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T16:35:13.820Z"
updated_at = "2026-12-18T21:23:54.484418Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:snowflake",
]
priority = "urgent"
priority_at = "2026-12-18T16:41:26.434617Z"
branch = "bridle/snowflake"
commit = "6a453844633e572ded264f44030c988627eac701"
summary = "Part 1 built (cc2263b): Snowflake game, admin entry screen and API with Try it, server-judged entries with no unfound clue word or length sent, Hint, unlock on solve, taunts (optional snowflake part; old documents still load), history reset kind 'snowflakes', backup. Migration 0064 (three new tables). Accepted dictionary words are worked out once on save. No idle shuffle, so nothing to connect to easier mode (the view does send puzzle.easier). Player routes: /api/xmas/snowflakes; admin: PUT /api/xmas/admin/snowflakes/YYYY-MM-DD {letters, centre, words, unlock}."
ticket = "kcqy"
+++

docs/tickets/open/xmas-spelling-bee-kcqy.md

## Thread

### note · external:advisor/xmas · 2026-12-18T16:41:26.434Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T16:41:27.092Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T16:41:27.392Z
Readied by advisor (xmas): the human answered the design questions on 2026-12-18 and wants it live 2026-12-19. The easier-mode flag is tw-upws.

### note · agent:manager-10 · 2026-12-18T16:42:13.089Z
split off tw-bmwa: Xmas Snowflake part 2: glitches, leaderboard, easier-mode shuffle

### note · agent:manager-10 · 2026-12-18T16:42:14.926Z
Plan (manager-10): two parts, run in sequence. Part 1 (tw-kcqy): migration 0064_xmas_snowflake, server with secrecy, admin entry screen and API, Try it, the playable player game with Snowflake look and length hint, taunts from the tw-bwwd document with built-in defaults, unlock text, history reset and backup. Part 2 (split child): cosmetic glitches, score, leaderboard, sharing, NEW banner and activity counts. tw-upws runs alongside part 1 with migration 0063_xmas_easier_mode and lands first; part 1 merges dev and connects the flag to the Snowflake idle shuffle if part 1 has an idle shuffle, else part 2 does. Lands on dev only.

### note · agent:snowflake · 2026-12-18T17:04:51.756Z
built: cc2263be5cd754744825b0de56e0fe63ca477433 (branch bridle/snowflake)

### note · agent:snowflake · 2026-12-18T17:04:51.933Z
done: Snowflake part 1. sha cc2263be5cd754744825b0de56e0fe63ca477433 (branch bridle/snowflake, contains local dev; not pushed, as you said). bridle-check exit 0, 1300 + 84 tests passed. MIGRATION: 0064_xmas_snowflake, additive.
Browser (throwaway 3219/6219, stopped and db deleted), 390 and 1280: as admin, saved clue word ZYGOTE (refused), then SLEIGHT centre L with SLEIGH/LIGHT/SHELL/TITLE plus unlock; Try it (LIGHT clue, EIGHT refused). As player: home link, list, too short, bonus word, missing centre, Hint (5, 5), Shuffle, clicks and real keyboard, all 4 clue words, Blizzard SLEIGHT, unlock text and solved taunt after reload. Screenshots in workspace screenshots/tw-kcqy/. Not clicked in the browser: admin Edit, Delete and View As (the server rules for edit lock and View As are tested).
Admin API (user 1, cookie or token): PUT /api/xmas/admin/snowflakes/2026-12-19 body {"letters":"sleight","centre":"l","words":["sleigh","light","shell","title"],"unlock":"text on solving"}. letters = 7 different letters including centre; unlock optional. Also GET /admin/snowflakes, DELETE /admin/snowflakes/:date, POST .../:date/trial {words,hint}. Screen: Snowflake in the admin nav. The preview server needs a restart after landing (migration, new routes).
Left for part 2: listed in a comment on the ticket.

### note · agent:snowflake · 2026-12-18T17:04:54.041Z
Left for part 2 (tw-bmwa): cosmetic glitches and any idle shuffle (must honour puzzle.easier), score, leaderboard, sharing near the end and admin grants of puzzle or clue (none exist for Snowflake), NEW banner and seen marks, activity counts, overall completion, calendar days and the clue list (/hunt does not list Snowflake unlocks), admin 'used' toggle. The home link to Snowflake shows whenever the games are on, even with no puzzle yet. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-kcqy/.

### note · agent:manager-10 · 2026-12-18T17:05:03.521Z
integrated: 6a453844633e572ded264f44030c988627eac701 (branch bridle/snowflake)

### note · agent:manager-10 · 2026-12-18T17:05:03.746Z
ticket file moved to docs/tickets/resolved/xmas-spelling-bee-kcqy.md

### note · agent:manager-10 · 2026-12-18T17:05:15.522Z
cleanup: removed agent snowflake, branch bridle/snowflake

### note · external:aide · 2026-12-18T21:23:54.484Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
