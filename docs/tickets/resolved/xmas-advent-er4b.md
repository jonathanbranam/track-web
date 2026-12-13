---
id: tw-er4b
title: "Xmas: advent calendar on the player home page"
kind: feature
created: 2026-12-13
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-13T22:36:04Z
---

## The ask

An advent-calendar view on the Christmas site's player home page: the days until Christmas,
each day leading to that day's puzzles and whether the player has finished them.

The human, 2026-12-13 (verbatim):

> What does it look like for people after a few days have passed? I was thinking we should have an advent calendar type of thing showing the days left until Christmas. They can click on the days that have puzzles or clues or anything, and then go to a page about that day that would show the puzzles and whether they've finished them or not. If they've finished everything for that day, it should be filled out and completed, and then the days before today that don't have anything should be empty.

Then, on the advisor's proposal:

> I think the calendar would be part of the homepage. I don't know if it sits above my gifts or not. Either way, I'm fine. The game starts today one way or another, so we could just fill in. I like the idea of a calendar theme, like Sunday to Saturday, and ending on Christmas. It starts today, or it starts two weeks ago. I don't really care that much. It could start today.

## Design (agreed in conversation; advisor's choices where the human left it open)

- **Where:** the player home page (`/`, MyGiftsPage), above My gifts (human: either is fine).
- **Layout:** a calendar grid, Sunday to Saturday, ending on Christmas (2026-12-25, a Friday).
  It starts 2026-12-13 (today, a Sunday), so two weeks: Dec 13-19 and Dec 20-26, with the 26th
  shown blank. A header: "N days until Christmas". Make the start date an admin setting on
  `/system` (default 2026-12-13) rather than hard-coding it.
- **Day cells:**
  - future: locked, shows nothing about its content;
  - today: highlighted;
  - past or today with content: clickable; filled in / marked complete when everything that day
    is finished, partly marked when started, plain when untouched;
  - past with no content: empty.
- **A day's content:** what is released on that date: the Daily Word for the date, Connections
  puzzles whose release date is that day, and time-unlock clues whose not-before date is that
  day. Clues unlocked by scanning a present or place tag have no date and stay on `/hunt` only.
- **Day page** (`/day/<YYYY-MM-DD>`): lists that day's items, each with not started / in
  progress / done, linking to the game or clue.
- **Done:** solved, or out of tries (a failed word or grid counts as finished for the
  calendar; advisor's call, the human didn't say otherwise).
- **No spoilers:** follow "No gift details for players" and the game rules (no words, groups or
  answers in any response). Future days reveal nothing.
- In the `opening` phase the calendar gives way to the opening UI like the other games.
- Phone first (iPhone Safari), in the current player theme.

Do not reset or reseed the preview's content (rule dev-servers).
