---
id: tw-dzw5
title: "Xmas admin: group the 14 header tabs and rename the pages"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

Filed by advisor xmas for the human, 2026-12-20 about 5 PM ET. Design to discuss with the human before readying.

### The human's words (verbatim)

> can we make a pass through the admin UI and fix up the massive list of tabs across the top and give everything a better name. Make a ticket and let's disscuss improvements

### Today

The admin header (`client-xmas/src/App.tsx`, `Page`) shows 14 links in one wrapping row, in no grouping, then the View As picker:

Gifts (`/`), Tags (`/tags`), Write (`/write`), System (`/system`), Remote (`/remote`), Opening (`/opening`), Puzzles (`/puzzles`, the daily passwords), Story puzzles (`/story-puzzles`), Clues (`/clues`), Connections (`/groups`), Snowflake (`/snowflakes`), Tag puzzles (`/tag-puzzles`), Activity (`/activity`), Decoder (`/decoder`).

Not in the header: Answers (`/answers`, reached from a step's card on Clues), the broken-system previews, the Terminal.

Naming problems seen:
- "Puzzles" is the daily password game, while "Story puzzles" and "Tag puzzles" are puzzles. On this site "puzzle" never means a daily game (rule xmas-words).
- "Write" (writing NFC tags) and "Tags" sit apart from Gifts; "Opening" (Christmas morning) is not obviously about presents.
- "Connections" lives at `/groups` and "Snowflake" at `/snowflakes`, unlike the player addresses.
- "System" mixes game state, theme, broken-system page and per-player settings (Easier mode, Typing codes).

### Advisor's first proposal (to discuss)

Five groups in the header; the chosen group's pages in a second row:

- **Presents**: Gifts, Tags, Write tags, Christmas morning (was Opening)
- **Daily games**: Passwords (was Puzzles), Connections, Snowflake, Decoder
- **Hunt**: Clues, Story puzzles, Clue tag puzzles (was Tag puzzles), Typed answers (was Answers)
- **Players**: Activity, and the per-player settings moved from System (Easier mode, Typing codes); View As stays at the right
- **Finale**: Remote (and a link to the Terminal preview)
- **Settings** (was System): game state, theme, broken-system page

Addresses stay as they are (old links and bookmarks keep working); only labels and grouping change. Works on a phone, where the admin writes tags.

### Open questions for the human

- The groups and names above: what to change.
- Second row vs. a drop-down menu per group.
- Whether to move the per-player settings out of System.
- Anything that should be renamed on the pages themselves, not just in the header.
