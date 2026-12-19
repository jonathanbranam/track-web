---
id: tw-hkn3
title: "Xmas: show a puzzle that is ready to solve on Clues and puzzles"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bh3b, tw-kcpy]
---

## The ask

On the player's "Clues and puzzles" page, show each puzzle that is unlocked and ready to solve, as "Puzzle N unlocked", with who else has solved it. Filed by advisor xmas for the human, 2026-12-19.

"Puzzle" here is a story puzzle (a "mystery" in the code), never a daily game (rule xmas-words).

### The human's words, 2026-12-19 (verbatim)

> ok, the next thing I do want built is for an unlocked, ready to solve puzzle, to show something on the clues and puzzles page. I think it will only show "Puzzle N unlocked" and that's all. it should not reveal which clues are connected. it should also show which other players have solved the puzzle.

### Today

`/hunt` (`client-xmas/src/game/GamePage.tsx`) shows questions waiting for an answer, open clues and solved puzzles. A puzzle the player has not solved is not mentioned anywhere, and the spec forbids it ("No player response SHALL contain the name, count or existence of a puzzle the player has not solved"). This ticket relaxes that, for unlocked puzzles only.

### What to build

- A box for each unlocked puzzle the player has not solved, at the top of the page above "Needs your answer": "Puzzle 2 unlocked", and under it "Solved by Alice, Bob", or "Nobody has solved it yet." Nothing else: not its name, its clues or how many, how it is solved, or a link to its question.
- **Unlocked** is per player, and worked out from the puzzle's solution, with the checks that already decide it:
  - a right tag: its tag puzzle is open for this player (`isTagPuzzleOpen`: launch time passed, and what it waits for solved). So Puzzle 2 unlocks for a player who has solved the Connections it waits for.
  - a typed question: the question shows for this player (`clueState` is `answer`), also while tw-bh3b holds its answer box back.
  - a first present: while the games are on.
  - only the admin's mark, or a solution that has been deleted: never shown as unlocked.
- **N** is the puzzle's place in the admin's list (by id: How to register gifts is 1, The Missing Star 2, The First Program 3). Show the number on the admin's Story puzzles screen too, so the human can check it.
- "Solved by" lists the other family members with a solve, by name, earliest first. No times.
- When the player solves it, the box goes and the puzzle is under Solved puzzles as now.
- The server sends only the number and the names for an unlocked puzzle. Nothing at all for a puzzle that is not unlocked, not even a count, and `/solved/<id>` still answers 404 for both. Open clues still don't say which puzzle they are for.
- View As shows the viewed player's. No migration should be needed. Update `openapi.yaml` and the spec ("Clue list" and "Story puzzles").

### Done when

- Server tests: not sent before it unlocks, and sent after, for a tag and for a typed question; another player's solve adds the name and unlocks nothing; gone once solved; the response has no name, clue or solution of an unsolved puzzle.
- Screenshots at phone width: nobody has solved it, one has, and two puzzles unlocked together.
- On dev and the preview, data kept. To production on the human's go.

Order: after tw-bh3b and tw-kcpy, which change the same page and route.
