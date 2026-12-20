---
id: tw-dzw5
title: "Xmas admin: a ribbon of six groups, clearer page names, System split up, forms start closed"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T22:15:28Z
---

## Agreed design (the human with advisor xmas, 2026-12-20 about 5 PM ET)

This section wins over the proposal further down. Approved for the preview: "I approve for the preview site I want to click around with it there and see". Production needs its own go.

The human's words, in order:

> ok, so like a ribbon UI? And yes, system is overloaded and huge to scroll, so very happy to split it up

> I'm doing most edits through the API, not through the UI, so on every page, the edit/add at the top can start collapsed and only show if I expand it

> in hunt; Story puzzles == Puzzles and is first. Clues is second. what is a "clue tag puzzle" I want to keep puzzles meaning puzzles. We have 4 puzzles currently. Everything else is not a puzzle

> good except not "typed answers" something better than that

> this is only for the admin site, correct? no renaming for the players here

> nothing so far sounds better than "typed answers" I guess, so stick with that.

### Scope

Admin screens only. Player screens, their wording, the TV, the API (paths, fields, kinds such as `step`) and page addresses do not change. Old admin addresses keep working.

### Ribbon

A row of six group tabs; under it, the chosen group's pages. The current group and page are highlighted. On a phone each row scrolls sideways instead of wrapping. View As stays at the right.

| Group | Pages, in order |
|---|---|
| Presents | Gifts, Gift tags (was Tags), Write tags (was Write), Christmas morning (was Opening) |
| Daily games | Passwords (was Puzzles), Connections, Snowflake, Decoder |
| Hunt | Puzzles (was Story puzzles), Clues, Clue tags (was Tag puzzles), Typed answers (was Answers) |
| Players | Activity, Easier mode, Typing codes (both moved from System) |
| Finale | Remote, TV screens (the GIFTNET Terminal connect section moved from System), and a link to the TV preview |
| Settings (was System) | Game (game state and advent calendar start), Look (player theme), Story (broken-system page: names, dates, rogue lines, previews) |

### Words on the admin pages

- "Puzzle" means only the story puzzles (4 today). Nothing else on the admin pages is called a puzzle: no "story puzzle", "tag puzzle" or "puzzle step". The daily games are passwords, Connections grids and Snowflakes.
- A clue of kind `step` is a "typed answer" clue (was "puzzle step" or "step"); its log page is Typed answers. Example on Clues: "Opens after puzzle: The other program".
- Clue tag sets are "clue tags"; gift tags are "gift tags".

### Forms start closed

On every admin page, the add and edit forms start collapsed behind a button (e.g. "+ Add a password", "Edit"), open when pressed, and close after a save. Edit on a list item opens that item's form filled in. Read-only status (who has solved it, answers, progress) shows at once. Nothing is remembered between visits.

### Done when

- A browser check of every admin page at phone and desktop width, with screenshots.
- Client tests where pages have them; no server change expected.
- On dev and the preview, data kept. The human clicks around there before any production go.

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

Six groups in the header; the chosen group's pages in a second row:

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
