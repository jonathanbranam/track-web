---
id: tw-q2d4
title: "Xmas: the TV drops a clue once everyone has solved its puzzle"
kind: fix
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-twq8]
resolved: 2026-12-20T01:55:49Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-19. "Puzzle" is a story puzzle (a "mystery" in the code), never a daily game (rule xmas-words).

### The human's words, 2026-12-19 (verbatim)

> on the giftnet terminal, when every player has solved a puzzle, the clues associated with that solved puzzle, should no longer show on the giftnet. Is that implemented?

### Today

Not implemented. `clueSummary` in `src/routes/xmasTerminal.ts` shows the three newest clue texts that every family member has ("Everyone has") and never looks at puzzles. The phones already do it per player: `clueSorting` in `src/utils/xmasMysteries.ts` moves a clue out of Open clues once that player has solved every puzzle it belongs to.

### What to build

- On the GIFTNET Terminal's Clues panel, leave a clue's text out once every family member has solved every puzzle it is linked to. Same rule as the phones, so use `clueSorting` for each family member; don't write a second one.
- If even one family member has not solved it, the clue stays. A clue of two puzzles stays until everyone has solved both. A clue of no puzzle stays as today.
- Leave them out before picking the three newest, so older clues still in play move up.
- The count of clues found and who found the latest stay as they are.
- With no text left to show, the panel must still look right.
- No migration. Update the spec ("GIFTNET Terminal").

### Done when

- Server tests: the clue stays with all but one solved, goes when the last one solves, stays for a clue of two puzzles with one solved, stays for a clue of no puzzle, and an older clue takes the freed place; the count is unchanged.
- A screenshot of the Clues panel with no texts left.
- On dev and the preview, data kept. To production on the human's go.
