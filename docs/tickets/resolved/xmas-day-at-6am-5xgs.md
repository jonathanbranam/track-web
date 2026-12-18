---
id: tw-5xgs
title: "Xmas: the new day starts at 6 AM Eastern, not midnight"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-sjwj, tw-kcqy]
resolved: 2026-12-18T20:27:12Z
---

## The ask

The xmas site's new day starts at 6 AM Eastern instead of midnight. **Wanted in the same production push as Snowflake, tonight (2026-12-18).**

The human, 2026-12-18 (verbatim):

> I have another change: I want the new day to start at 6 am Eastern Time instead of at midnight.

## What to build

One day boundary for the whole xmas site, 6 AM Eastern, in one place. From midnight to 5:59 AM it is still the day before. It covers everything that asks what day it is, or when a date begins:

- the daily password, Connections release dates and Snowflake;
- the advent calendar: today, locked days, "N days until Christmas", and which day a time unlock belongs to;
- leaderboards, "released" counts, the NEW banner, and activity counts per day;
- the share date (`shareFrom`) and the received time of a shared or granted clue, which use 00:00 of a date now;
- the broken-system stages, which turn over at 4 AM now (the advisor's choice: one boundary for the site).

Not changed: a hunt clue's own unlock date and time (the admin sets the exact time), stored timestamps, the phase the admin sets by hand, and other apps. The time app keeps its 4 AM day.

## Watch out for

- `easternDate` (`src/utils/xmasWordGuess.ts`) is the main "what day is it"; `easternTime(...T00:00:00)` is used where a date begins. Check every caller; also the stage date code.
- The development-only fake today (`src/utils/xmasClock.ts`) puts the real time of day on the fake date. Between midnight and 6 AM that would now give the day before. A fake today of D must always mean day D.
- Clock changes: the boundary is 6 AM by the Eastern clock, not midnight plus 6 hours.
- Text that says midnight: `client-xmas/src/words/WordListPage.tsx` ("every night at midnight Eastern"), `client-xmas/src/admin/ConnectionsPage.tsx` ("Release date (midnight Eastern)"), the xmas-gifts spec, `openapi.yaml` and `llm-context.md`. Look for others, including the new Snowflake screens.
- `snowflake-bonus-words` (tw-sjwj) is being built now and changes the Snowflake route and spec; land after it.

## Done when

- Tests cover 5:59 and 6:00 AM Eastern for the password, a grid, a Snowflake, the calendar and a stage, and the fake today in the small hours.
- On dev and the preview, with the human's 2026-12-19 Snowflake puzzle intact. Production needs the human's go. If it is pushed between midnight and 6 AM, that day's puzzles would close again until 6.
