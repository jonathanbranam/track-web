---
id: tw-hvpu
title: "Xmas: a fake time of day in development, and player actions recorded at it"
kind: feature
created: 2026-12-19
created_by: external:advisor/walkthrough
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-u5xq]
resolved: 2026-12-19T20:04:40Z
---

## The ask

### Summary

The fake "today" on development servers (tw-u5xq) sets only the date. Extend it so that (1) a time of day can be set too, and (2) while it is set, what players do is recorded at the fake time. This is for the day-by-day walkthrough an agent runs before each day's launch. Production must not change.

### The human's words, 2026-12-19, via advisor walkthrough (verbatim)

On the walkthrough: "Then you would walk through using the preview admin to change today's current date. You'd walk it through carefully, one day at a time, changing today's current date as you go."

"And if there are gaps or missing things within TrackWeb that would make this much, much easier, please suggest them."

On these two suggestions: "Okay, great. Those first two asks seem very reasonable, so I think they could fit in one ticket. Let's make a ticket for those."

The rest is the advisor's proposal, from reading the code.

### Why

- A fake date keeps the real Eastern time of day (`atTimeOfDay`, `src/utils/xmasDay.ts`). So nobody can check that something is still closed at 5:59 AM and open at 6:00 AM, or a clue with a not-before time.
- Scans, guesses and solves are stamped with the real time. On a fake date on or after the share date (12/23), an earlier solve counts as shared at once, so the 7-minute delay can't be tested.

### 1. A fake time of day

- `PUT /api/xmas/admin/dev/today` takes an optional `time` ("HH:mm", Eastern) beside `date`, and `GET` answers it. The System screen's control gets an optional time field, and the banner names the time when one is set.
- The time names an instant within that xmas day, which runs from 6 AM to 5:59 AM. So date 2026-12-20 with time 05:59 is the calendar morning of 12/21, as `atTimeOfDay` does today. Say this beside the field: to see the minute before 12/20 opens, set 2026-12-19 and 05:59.
- The clock then runs on from the time set, so waiting a minute at 5:59 crosses into the next day.
- A date with no time works as today: the real time of day within that date.
- A bad time, or a time without a date, is refused (422). "Use real date" clears both.

### 2. Player actions recorded at the fake time

- While a fake date is set (with or without a time), these are stamped from the same fake clock (`xmasNow`): present scans, password guesses and retries, Connections guesses and retries, Snowflake finds and hints, clue-tag opens, clue finds and attempts, seen marks, visits, and story-puzzle solves. So are solves made by `/admin/dev/solve`.
- Anything compared with those stamps uses the same clock: the share date and delay, the once-a-day rule for stored scans, and the Connections retry wait (server and countdown on the page).
- These stay on the real clock: sessions, the "Scan tag now" countdown, the finale's timers, the Terminal pass, and admin edit times.
- Many stamps are written by SQLite's `strftime(..., 'now')` in the repositories. Prefer passing the time in from one place to a second way of reading the clock.
- Moving the fake clock back leaves later stamps in place; the development reset clears them. No other handling is needed.

### Not in scope

Saving and restoring a database between days, and comparing content with production. The walkthrough handles those outside the app.

### Done when

- Tests: 5:59 and 6:00 AM on either side of a release for a password, a Connections, a Snowflake and a tag puzzle's opening time; the clock running on across 6 AM; a solve on 12/23 shared only once the delay has passed on the fake clock; a scan on two fake days stored twice; the Connections retry wait; date only, as before; bad input.
- Tests: outside development, a stored fake date and time are ignored, every stamp is the real time, and the routes answer 404.
- Checked in a browser at phone width on a throwaway instance: the control and the banner.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec ("Development-only fake today" now says recorded timestamps stay real) updated.
- Landing doesn't change any content or history in the preview database.

### Timing

It should not hold up the production release planned for tonight (2026-12-19), and need not be in it. The first walkthrough runs without it. Most useful before 12/23, when sharing starts.
