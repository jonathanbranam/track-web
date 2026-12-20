---
id: tw-f3tc
title: "Xmas: rank the family by tries to solve each typed puzzle step (like the MATRIX question)"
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

Filed by advisor xmas for the human, 2026-12-20 about 4:15 PM ET. Not urgent.

### The human's words (verbatim)

> we shoudl track how many tried people take to solve a puzzle like the current MATRIX puzzle and rank everyone on that as well (not urgent ticket to do). include a migration for the current puzzle

"A puzzle like the current MATRIX puzzle" is a typed puzzle step: a hunt clue of kind `step`, answered in the question box ("The other program", answers "matrix" and "the matrix").

### Today (advisor's reading of the code)

- Every typed answer is already stored, right or wrong, in `xmas_clue_attempts` (since migration `0049_xmas_game`, `POST /game/clues/:id/answer` in `src/routes/xmasGame.ts`). The right one is also a find with source `answer` in `xmas_clue_finds`.
- Answers refused during the lock-out wait or before the step opens are not stored, so they don't count.
- So tries for the MATRIX question already exist on production, back to its first answer. The "migration for the current puzzle" may need no data change at all: the count can be worked out from the stored rows. If a stored count is chosen instead, the migration fills it for the existing steps from those rows.
- The admin already sees an attempt count per player on each step (`GET /api/xmas/admin/game`).
- No board shows typed steps today (`/leaderboard`, `/words`, `/connections`, `/snowflake`).

### Suggested shape (to decide with the human)

- Tries to solve = that player's stored answers to the step up to and including the right one.
- A board for typed steps, beside the others: per player, steps solved, and per step who solved it in the fewest tries (ties all count), like "fewest mistakes" on the other boards.
- A step solved by the admin's mark or by the family share, with no typed right answer, counts as not solved by that player here.
- No response names an answer, right or wrong, to players.

### Open questions for the human

- Where it shows: a new section on `/leaderboard`, a column in the overall table, or its own page.
- Only fewest tries, or also the try count per player per step.
- Typed steps only, or tag puzzles too (a wrong clue tag as a try).
