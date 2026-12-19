+++
id = "tw-y5ge"
title = "Xmas: the calendar ticks a day only when its games are solved"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T20:44:05.689Z"
updated_at = "2026-12-19T21:40:09.848075Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-calendar",
]
branch = "bridle/xmas-calendar"
commit = "aa34356c400b7deb83fe99b17be9b43b043600d3"
summary = "The advent calendar now counts a password or Connections grid as done only when solved; a lost one stays 'started' (src/routes/xmasCalendar.ts), so an earlier day can lose its tick. The terminal board's calendar 'done' counts use the same function and change with it. Snowflake and time unlocks unchanged; no schema, data or client change (status values are the same, so openapi.yaml is untouched and no browser check was run). Spec, llm-context and CHANGELOG updated."
ticket = "y5ge"
+++

docs/tickets/open/xmas-calendar-lost-y5ge.md

## Thread

### note · external:advisor/xmas · 2026-12-19T20:44:11.262Z
readied by external:advisor/xmas

### note · agent:xmas-calendar · 2026-12-19T21:03:42.880Z
built: 5a592b3460de57cdd751e09bb02de4d7e8116108 (branch bridle/xmas-calendar)

### note · agent:xmas-calendar · 2026-12-19T21:03:43.878Z
done: the calendar ticks a day only when its password and grid are solved (terminal board's done counts follow). scripts/bridle-check.sh exit 0, 1489 + 377 tests passed, sha 5a592b3460de57cdd751e09bb02de4d7e8116108 (includes dev). No client or openapi change, so no browser check.

### note · agent:manager-19 · 2026-12-19T21:04:00.672Z
integrated: aa34356c400b7deb83fe99b17be9b43b043600d3 (branch bridle/xmas-calendar)

### note · agent:manager-19 · 2026-12-19T21:04:02.648Z
ticket file moved to docs/tickets/resolved/xmas-calendar-lost-y5ge.md

### note · agent:manager-19 · 2026-12-19T21:04:23.800Z
cleanup: removed agent xmas-calendar, origin branch bridle/xmas-calendar, branch bridle/xmas-calendar

### note · external:aide · 2026-12-19T21:40:09.848Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
