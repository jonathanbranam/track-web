---
id: tw-dgjz
title: "Xmas: puzzles with solves per player; a solved puzzle takes its clues"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T17:42:57Z
---

## The ask

Track puzzles as their own thing: who solved each one and when, and move a puzzle's clues from the open clues to that puzzle's page once the player has solved it.

### The human's words, 2026-12-19 (verbatim)

> are we tracking puzzle completion now in the database? If not we should add that. I want to track, for each puzzle, individual solves including the timestamp. Then we will show different UI for this. Also that will trigger moving the clues from "open clues" or whatever to "clues used for this puzzle".
>
> The concept is:
>
> 1. open clues are added to the main clue page, no indication which puzzle they are for
> 2. solved puzzles only show up and indicate "you have solved this puzzle" and associated clues live there now. kind of like "read messages" in an inbox
> 3. clues for a solved puzzle aren't listed on the unused clues page. but there is a blurb explaining "clues that have been used for a puzzle are moved to that puzzle's page"

> I don't mean the games. I mean puzzles which is a different thing

> We have two puzzles; puzzle 1) is "how to register gifts" and 5/6 players have solved it. The time of solve is the time they scanned their first gift; a migration should set it for anyone

### Words (the human's, agreed 2026-12-18 with advisor gift-puzzle)

- **Puzzle**: something the family has to figure out; it moves the story forward. Puzzle 1 was how to register presents. Puzzle 2 (12/19) is finding the right star on the tree.
- **Clue**: anything that helps solve a puzzle.
- **Solution**: what solves it: an answer typed, or a thing done.
- **Reward**: what solving gives: a present to open, a piece of the story, or a clue to the next puzzle.
- **Daily game**: the password, Connections, Snowflake. NOT puzzles, though they can give out clues. The code and API call grids and snowflakes "puzzles"; that is the code's naming only. Choose a name in the code for this new thing that can't be confused with them.

## Today (dev at cf534e1)

- No record of a puzzle or of its solve exists. What is stored, per player with a time: daily game guesses and finds, present scans, clue tag opens (xmas_tag_opens), hunt step answers. The right star's open is Puzzle 2's solve in all but name.
- Nothing says which puzzle a clue is for. A clue knows only where it came from.
- "Used clues" on /hunt is an admin mark, for the whole family at once. A Snowflake's clue has no mark.

## Design (the advisor's proposal)

**Admin, screen and API (session or token).** A puzzle has:
- a name players see once they have solved it, and an admin-only note;
- its clues: any of the password, Connections and Snowflake clues, hunt clues and right clue tags;
- its solution: a right tag in a chosen tag puzzle, registering a first present, a solved hunt step, or the admin marking a player (or the family) as having solved it.

The admin sees who has solved each one and when, and can undo a mark they made.

**Solves.** One stored record per player and puzzle, with the time and how. Solves from before this existed (stars opened, presents registered) are filled in with their real times, also when a puzzle is created after the fact.

**Player:**
- Open clues: as My clues now, less the clues of puzzles this player has solved. Nothing says which puzzle a clue is for. Blurb: "Clues that have been used for a puzzle are moved to that puzzle's page."
- Solved puzzles: only those this player has solved, each opening a page that says "You have solved this puzzle", when, and its clues in full. An unsolved puzzle never shows in any player response: no name, count, or hint that one exists.
- Per player: one player's solve moves nothing for another. Nobody is told of another's solve.
- A clue for two puzzles stays open until the player has solved both. It is then on both pages.
- A clue received after the puzzle is solved goes straight to the puzzle's page, and is not NEW.
- The reward text (ELF's line for the right star) shows on the puzzle's page. It also stays in open clues while it is a clue for a puzzle not yet solved, or is linked to none.
- The admin's family-wide used mark keeps working for clues linked to no puzzle.

**First content.**
- Puzzle 1, "How to register gifts", is made by the migration. It is solved by the player's first present scan. The migration records a solve for every family member who has scanned one, at the time of their first scan; 5 of 6 have on production. The sixth gets theirs on their first scan. The admin's own scans make no solve.
- Puzzle 2, the right star, is made over the API by the human or advisor gift-puzzle (its tag puzzle has a different ID on each site). Star opens from before then are filled in with their times.
- The clues of both puzzles are linked over the API or the admin screen, by them, not by the worker or the migration.

## Out of scope

- The finale's puzzle steps (tw-y53p). It should be possible to make the finale a puzzle here later.
- A typed answer as a new kind of solution, beyond hunt steps.

## Done when

- Tests: the migration, on a copy of the preview's database and on an empty one: right first-scan times, no solve for a player with no scan, the admin left out; a solve is recorded once, with its time, for that player only; earlier solves are filled in; clues move on solving and only for the solver; a clue for two puzzles; no player response gives away an unsolved puzzle or what a clue is for; View As records nothing; a play history reset clears solves and keeps puzzles.
- Checked in a browser at phone size: open clues with the blurb, solved puzzles, a puzzle's page, the admin screen. Screenshots named on this thread for the human.
- openapi.yaml, llm-context.md and the xmas-gifts spec updated.
- On dev and the preview; production needs the human's go.
