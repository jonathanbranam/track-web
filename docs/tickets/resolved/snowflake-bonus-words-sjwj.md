---
id: tw-sjwj
title: "Xmas Snowflake: bonus words score extra and solve the puzzle; clue words are some of them"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcqy, tw-2hj2, tw-bmwa]
resolved: 2026-12-18T20:20:07Z
---

## The ask

Change what the words in Snowflake are called, scored and needed for. **Wanted in the same production push as the rest of Snowflake,** for the first puzzle on Saturday 2026-12-19.

The human, 2026-12-18, after trying the preview, via advisor gift-puzzle (notes), message m-3361, verbatim:

> snowrlake improvement:
> 1. "bonus word" sounds like "yeah! I got a bonus" so, therefore
> 2. Change the current regular words into just regular words. don't call them anything
> 3. Bonus words are words that count for extra points
> 4. Clue words are bonus words that are also clues
> 5. "Solving" the puzzle means finding all bonus words (including clue words, since they are also bonus words)
> 6. regular words count points as well, but fewer

## What to build

| Kind | Who picks it | Label | Points | Needed to solve |
|---|---|---|---|---|
| Regular word | any dictionary word | none | as today | no |
| Bonus word | the admin | bonus word | as today, plus an extra | yes |
| Clue word | the admin, marked among the bonus words | clue word | as a bonus word | yes |

- Solved means every bonus word is found, clue words included.
- A regular word is just accepted: no "bonus word" message, no "bonus words" heading on its list.
- A Blizzard (all seven letters) keeps its name and its 7 points, for any kind of word.

## Details (the advisor's choices, not the human's; easy to change)

- The extra for a bonus word is 5 points, on top of its normal score.
- The player sees "Found N of M bonus words". A found clue word is marked as a clue in the bonus list and keeps its own message. How many of the bonus words are clues is not shown up front.
- The hint gives the lengths of all bonus words not found yet.
- A puzzle with no bonus words keeps the points goal (tw-2hj2). Don't remove that. A puzzle with bonus words but no clue words is solved by finding them and needs no goal.
- Secrecy as now: no response to a player holds an unfound bonus or clue word, its length before the hint, or which kind it is.
- Say "bonus words" wherever players or the admin now read "clue words" for the whole list: list page, calendar, leaderboard, admin.

## Keep existing puzzles

Puzzles already saved keep their words, all as clue words. The human's real puzzle for 2026-12-19 is on the preview (TROUBLE, ROBOT, REBEL, REBOOT, centre R): don't delete or re-enter it, and check it is intact after the preview restarts.

## Done when

- Tests cover: solved only with all bonus words, the three kinds' points, a puzzle with bonus words and no clues, a goal-only puzzle unchanged, a saved puzzle kept as all clues, and secrecy.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated.
- On dev and the preview. external:advisor/gift-puzzle (project notes) is told if the admin API format changed, with the new format. Production needs the human's go.
