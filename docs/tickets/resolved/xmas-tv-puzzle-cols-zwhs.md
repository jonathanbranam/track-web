---
id: tw-zwhs
title: "Xmas TV: 'Puzzles unlocked' must fit six or more puzzles"
kind: fix
created: 2026-12-22
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-uxhp, tw-hbmf]
resolved: 2026-12-23T01:20:56Z
---

## The ask

The human, 2026-12-22 about 6:38 PM ET, via aide, verbatim: "Also for the puzzle board, they aren't going to fit once we get to six. We could either drop puzzle 1 from the display or shorten it to "Pzl 1" or something?"

### Today

`StoryPuzzles` in `client-xmas/src/terminal/Board.tsx` ("Puzzles unlocked: N") has one column per puzzle, headed "Puzzle 1", "Puzzle 2"...; the cells don't wrap and are cut off (`.tv-table.tv-solves th`), with an 8em name column.

### Wanted

- The column headings are the number alone: "1", "2", "3". The panel's title already says they are puzzles. This is aide's pick from the human's "or something"; puzzle 1 stays. A screen reader still hears "Puzzle 1".
- The numbers as large as the room allows, so they read from across a room.
- It fits, with nothing cut off, with 6 puzzles, and with 12, with the whole family and the longest names.
- Only this panel. "First to solve" keeps "Puzzle 3": it has a row for each.

### Done when

- Looked at on a throwaway instance with 6 and 12 puzzles, at 1920x1080, 1280x720 and one window that isn't 16:9 (about 900x610).
- On dev and the preview. Wanted before the sixth puzzle opens on production. Production on the human's go.
