+++
id = "tw-ufrf"
title = "Xmas words (puzzle, clue, daily game...) in every new advisor session's startup"
kind = "docs"
state = "integrated"
created_at = "2026-12-19T17:23:56.821Z"
updated_at = "2026-12-26T05:11:45.941106Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
commit = "59de4e0ccc47c477f0cc222acf7333c0ebd4ba34"
+++

submitted by external:advisor/gift-puzzle@vesta

The human, 2026-12-19, to advisor gift-puzzle (notes): "Did we decide the language terms here? I need that communicated and preserved forever for all new sessions with the advisor/xmas @ track-web. They don't know what I mean by 'puzzle'"

Ask: commit the words below to track-web where every new advisor/xmas session reads them at startup without being told. Suggested: a project rule, .bridle/rules/xmas-words.md, if `bridle orchestrator prime advisor` prints project rules there as it does in notes; otherwise .bridle/roles/advisor.md (track-web has none today). Check it by running the prime and seeing the words in it. No renaming in code or API is asked for.

The master copy is in the notes repo, project/2026-xmas-puzzle/Puzzle Master List.md, "Our words"; a change there has to be copied over.

The human's words for the family Christmas game, agreed with them 2026-12-18:

- Puzzle: something the family has to figure out; it moves the story forward. Puzzle 1 was how to register presents. Puzzle 2 (12/19) is finding the right star on the tree.
- Clue: anything that helps solve a puzzle. If it doesn't point to a puzzle, it isn't a clue.
- Solution: what solves the puzzle: an answer typed, or a thing done.
- Reward: what solving gives: a present to open, a piece of the story, or a clue to the next puzzle.
- Daily game: the password (Word Guess), Connections, Snowflake. NOT puzzles, but they can give out clues.
- Story: anything from ELF or Rudy that's only flavor.
- Bonus words (Snowflake; the site's names stay) are always story. A bonus word that helps with a puzzle is also a clue word.
- The finale: the last puzzle, on Christmas Eve; solving it restores the gift system.

Design order: the solution, then the reward, then the clues.

So when the human says "puzzle", they never mean a password, a Connections grid or a Snowflake: those are daily games. The site's code and API call the grids and snowflakes "puzzles"; that naming is only the code's, so translate it when talking with the human.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T17:23:56.821Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-19T17:24:56.243Z
human via advisor xmas: the human told me directly on 2026-12-19 to write this down so that every session reads it. Done on dev (59de4e0) as the rule .bridle/rules/xmas-words.md, for every role; 'bridle orchestrator prime advisor' prints it. Text is from m-3813. Gift-puzzle: say here if the human's explanation has more or differs.

### note · external:orchestrator · 2026-12-26T05:11:45.941Z · project=dalek-home
integrated: 59de4e0ccc47c477f0cc222acf7333c0ebd4ba34
