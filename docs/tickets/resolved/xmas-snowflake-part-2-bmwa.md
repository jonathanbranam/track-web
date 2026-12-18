---
id: tw-bmwa
title: "Xmas Snowflake part 2: glitches, leaderboard, easier-mode shuffle"
kind: feature
created: 2026-12-18
created_by: external:orchestrator
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcqy, tw-upws, tw-bwwd]
resolved: 2026-12-18T17:18:53Z
---

## The ask

The rest of the Snowflake first version, split from tw-kcqy so the playable game could land first (commit 6a45384). Wanted live Saturday 2026-12-19.

The human approved this scope on tw-kcqy (its "Decided (2026-12-18)" section, which wins over the proposal below it there). On shuffling, verbatim:

> The system randomly shuffling is good but it really frustrates Esther so that is the first behavior that needs a flag for "make the game easier" - remove the random shuffling from connections and spelling bee and future similar games.

### Build, in this order

1. Fit with the rest of the site, as the other games do: calendar day, NEW banner, activity counts, sharing near the end. Check that backup covers the new tables.
2. Rudy's idle rearranging of the six outer letters, using Connections' idle timer and tap guard. It never runs for a player in easier mode (the puzzle response already carries `easier`). The centre and the word being typed stay put.
3. Leaderboard: solved, first solves, most words found; overall completion counts these puzzles.
4. Score: 1 point for a 4-letter word, 1 per letter for longer ones, 7 extra for a Blizzard. Never "of N" for bonus words.
5. Cosmetic glitches: a letter garbles for a moment; one outer tile shows static, labelled TAP TO REPAIR, until tapped; a wrong word shudders the board. A glitch never costs anything, changes an answer, or lets a tap land on the wrong tile. With Reduce Motion there is no animation.

If time runs short, cut from the end of this list.

### Out of scope

Recovery meter, frozen letter, family total, Lost letter, Rudy lies, and hints for flagged players (tw-3yd2).

### Done when

- No response to a player holds an unfound clue word, or its length before the hint is asked for; one player's bonus words are never shown to another. Tests cover any new response.
- Tests show the idle rearranging off for a player in easier mode and on for others.
- The worker also clicks the admin Edit, Delete and View As for Snowflake, which part 1 left unchecked.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated.
- On dev only. Production needs the human's go to push to main.
