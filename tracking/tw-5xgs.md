+++
id = "tw-5xgs"
title = "Xmas: the new day starts at 6 AM Eastern, not midnight"
kind = "feature"
state = "built"
created_at = "2026-12-18T20:09:13.363Z"
updated_at = "2026-12-18T20:26:22.618358Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:day-6am",
]
priority = "urgent"
priority_at = "2026-12-18T20:09:13.564497Z"
branch = "bridle/day-6am"
commit = "7832b90"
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
