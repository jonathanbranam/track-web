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
resolved: 2026-12-19T21:36:14Z
---

## The ask

On the player's "Clues and puzzles" page, show each puzzle that is unlocked and ready to solve, as "Puzzle N unlocked", with who else has solved it. Filed by advisor xmas for the human, 2026-12-19.

"Puzzle" here is a story puzzle (a "mystery" in the code), never a daily game (rule xmas-words).

### The human's words, 2026-12-19 (verbatim)

> ok, the next thing I do want built is for an unlocked, ready to solve puzzle, to show something on the clues and puzzles page. I think it will only show "Puzzle N unlocked" and that's all. it should not reveal which clues are connected. it should also show which other players have solved the puzzle.

### Today

`/hunt` (`client-xmas/src/game/GamePage.tsx`) shows questions waiting for an answer, open clues and solved puzzles. A puzzle the player has not solved is not mentioned anywhere, and the spec forbids it ("No player response SHALL contain the name, count or existence of a puzzle the player has not solved"). This ticket relaxes that, for unlocked puzzles only.

### The design, agreed with the human 2026-12-19

The human, on when a puzzle opens (verbatim):

> puzzle 1 is open for everyone always. it's solved when they register a gift. Other puzzles should open on the day at 6am, generally. Or after they are unlocked e.g. puzzle 3 unlocks after puzzle 2.
>
> So, we want to avoid a direct trigger of "doing X, unlocks puzzle N" because they can make it very clear about the answer;

They agreed to this table ("yes, this is fine") and to showing who solved a solved puzzle ("yes"):

| Puzzle | Shows as unlocked |
|---|---|
| 1 | always, for everyone, until they register a gift |
| 2 | 2026-12-19 6 AM ET, for everyone |
| 3 | 2026-12-20 6 AM ET, once they have solved Puzzle 2 |
| later | 6 AM ET on their day, plus an earlier puzzle if the admin chooses one |

Why it matters now (the human, 2026-12-19): "there's a running discussion \"Is there another puzzle to solve?\" nobody knows", and "this is definitely something that needs built". Wanted on the live site tonight with tw-bh3b, if it is checked in time.

### What to build

- **An opening per puzzle**, set by the admin: always, or a date and time (Eastern, like `releaseAt`), an earlier story puzzle the player must have solved, or both. With none set the puzzle never shows as unlocked. On the Story puzzles screen and on `POST`/`PUT /api/xmas/admin/mysteries` (left out on PUT, it is kept), and returned by the GET. Refuse a loop. A deleted required puzzle keeps it closed, with a warning to the admin, as typed steps do.
- **Never work it out from anything else**: not from the solution, its tag puzzle's or question's own locks, or a daily game. Only the date and an earlier puzzle can make the line appear.
- **It is display only.** It changes nothing about when a tag, question or clue works. Puzzle 2 shows as unlocked while the stars still refuse a player who has not solved the 12/19 Connections; the human knows and said "I think the conflict here is OK". Don't change the stars or their message. A puzzle solved before it opens goes to Solved puzzles as now.
- **On `/hunt`**, above "Needs your answer", a box for each puzzle that is open for this player and that they have not solved: "Puzzle 2 unlocked", and under it "Solved by Alice, Bob", or "Nobody has solved it yet." Nothing else: not its name, its clues or how many, how it is solved, or a link to its question.
- **When none is open and unsolved** for this player, one line in the same place: "No puzzle to solve right now. Watch for the next one." Leave it out while a question they can answer now is showing. It never says when the next one opens or how many are left.
- **On a solved puzzle**, in the Solved puzzles list and on `/solved/<id>`, "Also solved by Alice, Bob" (nothing when no one else has).
- Names are the other family members with a solve, earliest first, without times.
- **N** is the puzzle's place in the admin's list, by id (How to register gifts 1, The Missing Star 2, The First Program 3). Show the number on the admin's Story puzzles screen too.
- The server sends only the number and the names for an open, unsolved puzzle, and nothing at all for one that is not open, not even a count. `/solved/<id>` still answers 404 for both. Open clues still don't say which puzzle they are for.
- It follows the preview's fake date and time. View As shows the viewed player's.
- **Migration**: the opening's columns. Set only Puzzle 1 ("How to register gifts", the one solved by a first present) to always; the others stay unset, and gift-puzzle sets them over the API. Back up the preview database before its restart, data kept; back up the live site before the release.
- Update `openapi.yaml` and the spec ("Clue list" and "Story puzzles", which today forbids any mention of an unsolved puzzle).

### Done when

- Server tests: not sent before its time and sent after; with an earlier puzzle, only for the player who solved that one; both together need both; unset never shows; solving a Connections, password or Snowflake, or opening a question, never makes one appear; another player's solve adds the name and unlocks nothing; gone once solved; no name, clue or solution of an unsolved puzzle in any player response.
- Screenshots at phone width: no puzzle open, nobody has solved it, one has, two unlocked together, a solved puzzle with "Also solved by", and the admin's opening setting.
- On dev and the preview, data kept. To production on the human's go.

Order: before tw-kcpy if that has not started (the human, 2026-12-19: "it cuold go before other tickets that haven't started yet"); after tw-bh3b, which changes the same page and must be live tonight.
