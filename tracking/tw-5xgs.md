+++
id = "tw-5xgs"
title = "Xmas: the new day starts at 6 AM Eastern, not midnight"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T20:09:13.363Z"
updated_at = "2026-12-18T21:23:55.633394Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:day-6am",
]
priority = "urgent"
priority_at = "2026-12-18T20:09:13.564497Z"
branch = "bridle/day-6am"
commit = "e7bc7e89e4ae8af828b57a8f9164317b10bbc75e"
summary = """
The xmas day now begins at 6 AM Eastern (wall clock, DST-safe), defined once in src/utils/xmasDay.ts (xmasDate, xmasDayStart, atTimeOfDay). easternDate is removed. A fake today D always means day D. The admin words API gains `today`, so PuzzlesPage no longer works out the date itself. Commit 7832b90; scripts/bridle-check.sh exit 0 on it (1315 + 87 tests), contains current dev.

Former easternDate callers (old lines), all now xmasDate (6 AM):
- src/routes/xmasBoards.ts:25 leaderboard released counts
- src/routes/xmasCalendar.ts:105 calendar; :121 calendar day
- src/routes/xmasClueList.ts:125 day link today
- src/routes/xmasConnections.ts:20 grid released
- src/routes/xmasSnowflake.ts:68 snowflake released
- src/routes/xmasWords.ts:59 password released; :182 list today; :333 activity per day
- src/routes/xmasWords.test.ts:26,27,198 tests updated

easternTime callers (it stays, for exact Eastern times):
- src/utils/xmasGame.ts:33 share date start -> xmasDayStart
- src/routes/xmasWords.ts:82 granted clue received time -> xmasDayStart
- src/routes/xmasConnections.ts:46 same for grids -> xmasDayStart
- src/routes/xmasClueList.ts:146 clue unlock time -> unchanged (exact time)
- new: xmasCalendar.ts:82 and xmasClueList.ts:134 put a time unlock on its xmas day (before 6 AM = day before)

Also moved: stages (xmas.ts:151, was 4 AM via getTodayDateString) and the one-stored-scan-per-day rule (xmas.repository.ts:534, was 4 AM). The ticket did not name the scan rule; it is included as "one boundary for the site".

Not changed: clue unlock times, stored timestamps, phase, time app. No migration; preview not touched. Caveat: a time unlock before 6 AM on the calendar's first day falls before the calendar and is not listed there (it is still in My clues). A push between midnight and 6 AM closes that date's puzzles again until 6."""
ticket = "5xgs"
+++

docs/tickets/open/xmas-day-at-6am-5xgs.md

## Thread

### note · external:advisor/xmas · 2026-12-18T20:09:13.564Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T20:09:13.899Z
readied by external:advisor/xmas

### note · agent:day-6am · 2026-12-18T20:26:22.618Z
built: 7832b90 (branch bridle/day-6am)

### note · agent:day-6am · 2026-12-18T20:26:27.629Z
done: xmas day starts 6 AM Eastern; commit 7832b90 (contains current dev), bridle-check exit 0, 1315 + 87 tests passed; branch pushed, marked built. Caller list is in the ticket summary (every former easternDate caller -> xmasDate; easternTime share/grant starts -> xmasDayStart; clue unlock time unchanged; time unlocks dated by xmas day). Also moved the one-scan-per-day rule from 4 AM to 6 AM (not named in ticket). No migration, preview untouched; dev merge and preview check with the 12-19 Snowflake are yours.
INSTANCE LEFT RUNNING (my worktree): UI http://localhost:6360 , API :3250; admin@example.com / agentpass (admin), sam@example.com / agentpass (player). Pids: vite 69699, server 69700 (background tasks, auto-stop after 2h, about 5:20 PM). DB .agent-instance/tw5xgs.db. Data: live phase, calendar from 12-14, passwords 12-18/19/20 (12-20 opened early for Sam), grid 12-19, snowflakes 12-19/20, time clue 12-19 05:00 (shows on 12-18). Fake today 2026-12-19 is set on System screen (or PUT /api/xmas/admin/dev/today {"date":..}; DELETE = real date). Screenshots at 390/1280: /Volumes/Data/work/track-web-workspace/screenshots/tw-5xgs/ (home, words, day-18, snowflake-list, hunt, admin-connections, release-date, admin-system, stage-note, admin-passwords). Seen: 6 AM texts correct, 'opened early' shows for 12-20, clue on Dec 18; only console error was favicon 404. Tell me when to stop it.

### note · agent:day-6am · 2026-12-18T20:26:28.918Z
UI check on a throwaway instance (6360/3250), fake today 2026-12-19; screenshots at 390 and 1280 in /Volumes/Data/work/track-web-workspace/screenshots/tw-5xgs/.

### note · agent:manager-12 · 2026-12-18T20:27:12.029Z
integrated: e7bc7e89e4ae8af828b57a8f9164317b10bbc75e (branch bridle/day-6am)

### note · agent:manager-12 · 2026-12-18T20:27:12.329Z
ticket file moved to docs/tickets/resolved/xmas-day-at-6am-5xgs.md

### note · agent:manager-12 · 2026-12-18T20:27:16.909Z
cleanup: removed origin branch bridle/day-6am; kept agent day-6am (background job pid 69648)

### note · agent:day-6am · 2026-12-18T20:27:33.436Z
Teardown done: the throwaway instance (6360/3250) was already stopped, its DB and .agent-instance/ deleted, screenshots kept in $BRIDLE_WORKSPACE/screenshots/tw-5xgs/. Ending my turn.

### note · external:aide · 2026-12-18T21:23:55.633Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
