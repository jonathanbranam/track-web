---
id: tw-zjq5
title: "Xmas: see what players typed on a puzzle step (admin log), and show players their own earlier answers"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-f3tc]
resolved: 2026-12-20T21:30:54Z
---

## Agreed (the human, 2026-12-20 about 4:30 PM ET)

> just the puzzle right now; mark it urgent, build immediately

This wins over the suggested shape below where they differ:

- Typed puzzle steps only (like the MATRIX question). No passwords, Connections, clue tags or Snowflake in the log now.
- Build both parts: the admin log of each player's typed answers (with time, right or wrong, by player and by step, linked from each step's card on the Clues page), and players seeing their own earlier answers under the question box.
- The player's list stays after the solve (the advisor's default; the human did not object).
- Urgent: build now. Production on the human's go.

## The ask

Filed by advisor xmas for the human, 2026-12-20 about 4:25 PM ET. Design to confirm with the human before readying.

### The human's words (verbatim)

> can I see people's guesses on the puzzle solutions? if not, let's add a ticket to track those as well. even in a log or something i'd like to see how people are doing.

> should we show them their previous guesses as well?

### Today (advisor's reading of the code)

- Typed puzzle steps (like the MATRIX question): every answer typed is stored with its time in `xmas_clue_attempts` (right and wrong; not those refused during the wait). The admin Clues page shows only a count per player ("3 attempts"). The player sees only "RUDY: Wrong. Try again." and never their earlier answers.
- Daily password: every guess is stored (`xmas_word_guesses`); the admin sees a count. The player sees their own board, as in Wordle.
- Connections: every guess is stored (`xmas_conn_guesses`, the four words); the admin sees counts. The player sees their own grid.
- Clue tags: every open is stored with right/wrong (`xmas_tag_opens`); the admin already sees per tag who opened it and when.
- Snowflake: found words are stored; refused entries are not.

So tracking already exists for all of them; nothing new needs storing, and the log covers history back to the start.

### Suggested shape

1. **Admin log** (admin only): what each player typed and when, newest first, marked right or wrong, filterable by player and by puzzle. Covers typed steps first; passwords, Connections guesses and clue tag opens in the same log if cheap. A link from each typed step's card on the Clues page to its answers.
2. **Players see their own earlier answers on a typed step**, under the question box: "You've tried: neo, zion" (their own only, never anyone else's, as typed). Shown while the step is open and after it is solved.
3. Nothing changes in scoring, waits or what is stored. No migration expected.

### Open questions for the human

- Typed steps only, or every game in the one log.
- Whether players' earlier answers stay listed after the solve.

Related: tw-f3tc (rank by tries) uses the same stored answers.
