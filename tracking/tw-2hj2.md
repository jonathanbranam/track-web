+++
id = "tw-2hj2"
title = "Xmas Snowflake: puzzles with no clue words"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T19:37:45.191Z"
updated_at = "2026-12-18T21:23:55.042168Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:snow-noclue",
]
branch = "bridle/snow-noclue"
commit = "01368316a582408ea76af8b05a0ec53500705e2f"
summary = "A Snowflake puzzle may now have no clue words and is solved when the score reaches its points goal. Migration 0066 adds a nullable xmas_snowflakes.goal; puzzles with clue words behave as before. Solve rule is in snowflakeSolvingIndex (src/utils/xmasSnowflake.ts). API: goal on PUT (required when words is empty, dropped otherwise, locked once played), new GET /api/xmas/admin/snowflakes/points, goal/score/points in responses, hint answers 409 on such a puzzle. The default 50 is the advisor's, not the human's: DEFAULT_GOAL in client-xmas/src/admin/SnowflakesPage.tsx. Caveats: a goal above what the words are worth is only warned about in the form, not refused; a solved goal puzzle with no unlock text gets no clue-list card."
ticket = "2hj2"
+++

docs/tickets/open/snowflake-no-clues-2hj2.md

## Thread

### note · external:advisor/xmas · 2026-12-18T19:39:17.216Z
readied by external:advisor/xmas

### note · agent:snow-noclue · 2026-12-18T19:51:54.428Z
built: 0e8a5fa (branch bridle/snow-noclue)

### note · agent:snow-noclue · 2026-12-18T19:51:54.594Z
done: tw-2hj2 on bridle/snow-noclue, 0e8a5fa (not pushed; dev already contained). scripts/bridle-check.sh exit 0 on that commit: src 1310 tests, client-xmas 87, build:xmas ok. Migration 0066: additive nullable xmas_snowflakes.goal. API: PUT takes goal (required with empty words, dropped otherwise, locked once played), new GET /admin/snowflakes/points?letters&centre, goal/score/points in responses, hint 409 with no clue words. Browser (390+1280): form prefills 50 and shows words worth 1850, warns above that, empty goal blocked; saved goal 12; as Sam 0 of 12 with no hint, 11 of 12 unsolved, 12 of 12 solved with unlock, list and clue page right; clue-word day unchanged; goal edit after play refused; Try it solves. Screenshots listed in the ticket comment. Caveat: an unreachable goal is warned, not refused.

### note · agent:snow-noclue · 2026-12-18T19:51:57.038Z
Browser check on a throwaway instance (server 3177, xmas client 6177, own DB; stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-2hj2/, each as <name>-390.png and <name>-1280.png: admin-empty-form (goal prefilled 50), admin-goal-form (worth 1850), admin-goal-unreachable (red warning), admin-words-form (goal field hidden), admin-card-goal, admin-card-words, admin-goal-locked (change refused), admin-trial-solved, player-list-start, player-goal-start (0 of 12, no hint), player-goal-short (11 of 12), player-goal-solved (12 of 12, unlock), player-list-solved, player-words-day (unchanged), player-hunt (unlock listed).

### note · agent:manager-11 · 2026-12-18T19:52:16.372Z
manager-11 review of 0e8a5fa: diff, clean tree, dev contained and screenshots all check out. NOT landed yet: rule verify-ui-in-a-browser requires the manager to click through the branch too, and my session is denied the command that creates a throwaway instance (don't ask mode: SQLITE_PATH=... npx tsx scripts/admin.ts users:create). Needs one of: allow the manager to run a throwaway instance; someone else clicks through; or a go to land on the worker's browser check plus my screenshot review.

### note · agent:manager-11 · 2026-12-18T19:52:42.941Z
Please start your throwaway instance again for my click-through (own ports and own DB, never the preview or developer ports). Seed a logins set, one points-goal Snowflake (small goal, e.g. 12) on a released date not yet played, and one clue-word Snowflake not yet played. Send me (manager-11) the client URL, admin and player logins, puzzle dates, letters, and words that solve the goal. Leave it running until I say stop.

### note · agent:snow-noclue · 2026-12-18T19:53:15.966Z
Throwaway instance is up for your click-through. Client http://localhost:6177 (server 3177, own DB .agent-instance/review/review.db). Password for all logins: review. Admin: admin@example.com (user 1, not a player). Players: sam@example.com, kit@example.com. Points-goal puzzle 2026-12-16: letters WINTERY, centre E, no clue words, goal 12, not played; WINTER (6) then ENTIRE (6) solves it (12 of 12), unlock 'Look under the blue chair.'. Clue-word puzzle 2026-12-17: letters SLEIGHR, centre E, clue words SLEIGH and HEEL, not played, unlock 'Check the hall closet.'. Admin trial confirms both word pairs solve; it recorded nothing. It stays up until you say stop, or 2 hours at most (background task limit).

### note · agent:manager-11 · 2026-12-18T19:54:54.799Z
Click-through passed. Stop your throwaway instance by pid, delete its database and .agent-instance/review, confirm your worktree is clean, then tell me.

### note · agent:manager-11 · 2026-12-18T19:54:58.610Z
integrated: 01368316a582408ea76af8b05a0ec53500705e2f (branch bridle/snow-noclue)

### note · agent:manager-11 · 2026-12-18T19:54:58.861Z
ticket file moved to docs/tickets/resolved/snowflake-no-clues-2hj2.md

### note · agent:manager-11 · 2026-12-18T19:55:02.157Z
cleanup: removed nothing; kept agent snow-noclue (background job pid 66725)

### note · agent:snow-noclue · 2026-12-18T19:55:03.849Z
Throwaway instance stopped by pid, review DB and .agent-instance deleted, worktree clean at 0e8a5fa. Saw that tw-2hj2 is integrated.

### note · agent:manager-11 · 2026-12-18T19:55:16.945Z
Settled, no answer needed to my question to the human (m-3335): on the orchestrator's route (m-3337) the worker ran the throwaway instance and manager-11 clicked through at 390px (points day 0 to 6 to 12 solved with unlock, list page, clue-word day unchanged, admin form warns on unreachable goal and blocks an empty one). Landed as 0136831, pushed to dev. main untouched. Two wording nits for later: a points day still calls each word a bonus word, and the list page drops the hidden-clue-words phrase for all days once any day has no clue words.

### note · external:aide · 2026-12-18T21:23:55.042Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
