---
id: tw-2hj2
title: "Xmas Snowflake: puzzles with no clue words"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcqy, tw-bmwa]
resolved: 2026-12-18T19:54:58Z
---

## The ask

Let a Snowflake puzzle have no clue words. Such a day is finished by reaching a points goal (see Decision).

The human, 2026-12-18, after trying the game on the preview (verbatim, dictated; "slay" is the sample word SLEIGH):

> I'll work with the Notes Advisor for the gift puzzle on the words, but "slay" is not really a clue, so I'll work on that. I don't know, actually: is it possible just to have "clue"? Maybe we made a distinction between clue words and target words or something. I don't know, because "slay" isn't a clue. It doesn't mean. Not everything's a clue.

> I guess they should get points for every word, and some days there'll be clue words. Is it okay if some days there aren't clue words? That probably needs to be supported.

## Today (dev at c1c6960)

- Every accepted word already scores, clue words included. No change needed there.
- The admin API and form require at least one clue word (`words` has `.min(1)` in `src/routes/xmasSnowflake.ts`).
- Solved means every clue word is found. With an empty list that would be true at once, so the unlock, the calendar, the leaderboard and overall completion would all count the puzzle as solved before anyone plays.

## Proposal (the advisor's)

- `words` may be empty. Such a puzzle has a points goal instead, set by the admin per puzzle, and is solved when the player's score reaches it. Everything that follows from solving (unlock text, calendar, leaderboard, overall completion, "solved by") then works as it does now.
- On such a day the player sees "N of GOAL points" in place of "Found N of M clue words". No clue-word list, no length hint, and nothing on the list page about hidden clue words.
- A day with clue words is unchanged. "Clue word" is kept for words that really are clues; a word that isn't one is simply left out of the list and still scores as a bonus word.
- No separate "target word" kind: the points goal covers days without clues.
- The admin form and API refuse a puzzle with neither clue words nor a goal. Show the total points the puzzle's words are worth next to the goal, so the admin doesn't set one nobody can reach.
- Changing the goal after someone has played is refused, like the letters.

## Decision

Asked whether days without clue words should have a points goal, the human said, 2026-12-18: "IDK really." So this goes ahead with the advisor's default, not a choice the human made: a points goal, prefilled with 50 (about ten 5-letter words), which the admin can change per puzzle. Keep it easy to change later.

## Done when

- Tests cover a puzzle with no clue words: not solved at the start, solved at the goal, and refused with neither words nor a goal.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated. On dev and the preview; production needs the human's go.
