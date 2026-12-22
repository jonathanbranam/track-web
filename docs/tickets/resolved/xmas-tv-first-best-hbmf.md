---
id: tw-hbmf
title: "Xmas TV: today's first and best solves, and who solved each puzzle first"
kind: feature
created: 2026-12-22
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-f3tc]
resolved: 2026-12-22T22:26:55Z
---

## The ask

Two more screens on the TV (the GIFTNET Terminal): today's daily games with the first and the best solve of each, and who solved each story puzzle first. Filed by advisor xmas for the human, 2026-12-22. Useful only until Christmas, so sooner is better, but it is not urgent.

Words: a "puzzle" here is a story puzzle ("mystery" in code); the password, Connections and Snowflake are daily games.

### The human's words, 2026-12-22 (verbatim)

> Let's add some more leaderboards to the TV. Fastest solve for puzzles and each day show for that day the best and first solves. Show hints used and retries taken

Then, on the advisor's proposal:

> Right, so sorry, fastest solve is just first solve of the day, whoever solved it first. If people get up in the morning and solve it first, they win.
>
> Best solve, I think what you said makes sense. It's just fewest attempts, fewest hints, fewest retries. For Wordle, guessing in one is the best, and then down the list, and then retries count against you. For Connections, it's fewest failures. If you get everything, you get all four correct the first time. That's the best score you can get, and then failures, and then retries. A retry is the worst.
>
> Somebody solving it with a hint gets a higher score if they solved it without failing, but they would score lower than somebody who solved it with no hints. It all kind of makes sense, and sure, for anyone on easier mode, it just shows their hints. That's fine. It's only Esther.

### Today

`terminalBoard` in `src/routes/xmasTerminal.ts` builds the board; `client-xmas/src/terminal/Board.tsx` shows it in panels that take turns. "Daily games solved today" lists the solvers' names only, and the "Puzzles unlocked" panel has ticks only. Everything below can be worked out from what is stored (`solvesOfWord` and `solvesOfGrid` in `src/routes/xmasBoards.ts`, `snowStandingOf`, `countRetries`, `xmas_hints_opened`, the Snowflake hint tables, `xmas_mystery_solves`). No migration should be needed.

### Screen 1: "Today's best"

For each daily game out today (each grid, if there are several), by the site's 6 AM day:

- **First**: whoever solved it first, by time alone, retries or not. Name and time.
- **Best**: among those who solved it. Everyone who ties is named.

| Game | Best, in this order |
| --- | --- |
| Password | fewest retries, then fewest guesses, then fewest hints |
| Connections | fewest retries, then fewest wrong guesses, then fewest hints |
| Snowflake | highest score now (it already loses points for hints), then fewest hints |

- Beside each name: password "3 guesses", Connections "1 wrong" ("no mistakes" for none), Snowflake "84 points"; then "2 hints" and "1 retry". Hints and retries are left out at zero. Guesses and wrong guesses count over every try. Snowflake has no retries.
- Hints: for the password and Connections, how many Easier mode hints the player opened for it. For Snowflake those, plus the length hint and each pattern hint.
- A game nobody has solved: "Nobody yet". No games today: "No games today."

### Screen 2: "First to solve"

- One row per story puzzle that a family member has solved: "Puzzle 3", the first solver's name, when ("Sat 7:12 AM", with the date if it is more than 6 days ago), and that player's wrong tries before the solve ("2 wrong tries", left out at zero).
- Wrong tries: wrong typed answers for a typed step, wrong orders for a put-in-order puzzle, wrong tags opened for a tag puzzle. None for the others.
- A solve the admin marked doesn't count. A puzzle with only those has no row. Puzzle 1 is included.
- Newest puzzle first; if they don't all fit, the oldest are left off. No solves: no screen.
- By number only, as on the "Puzzles unlocked" panel: never a name, clue, answer or what kind of puzzle it is.

### For both

- They join the panels that take turns, with the buttons and arrow keys. Screen 1 comes after "Leaderboard / Daily games", screen 2 after "Puzzles unlocked". The existing panels stay as they are.
- Times are US Eastern. Readable from across a room, fitted to the window with no scrolling, with the longest family names and ties.
- The rule for the TV stands: the server builds these from an allow-list, and nothing sent holds a word, group, clue, answer or tag.
- The players' leaderboards (`/words`, `/connections`, `/leaderboard`) don't change. Their "first solves" leave out a password solved after a retry; the TV's First does not, on purpose ("whoever solved it first").

Update `openapi.yaml`, `llm-context.md` and `openspec/specs/xmas-gifts/spec.md` (GIFTNET Terminal; and Easier mode hints, which says hints count for nothing: they now break ties for Best on the TV).

### Done when

- Server tests: first by time, also after a retry; best for each game in the order above (a hint with no failure beats a failure with no hint; the same with no hint beats it; any retry loses to none); ties named; hints counted from each source; yesterday's games gone at 6 AM; only released games; first solver of a puzzle, with wrong tries of each kind; an admin's mark left out; an unsolved or unopened puzzle nowhere in the response; nothing forbidden in the response; nothing of this in pre-launch or present opening.
- Looked at in a browser at 1920x1080 and 1280x720 on a throwaway instance, with screenshots: nobody solved yet, some solved, ties, hints and retries, and six or more puzzles.
- On dev and the preview, data kept. To production on the human's go.
