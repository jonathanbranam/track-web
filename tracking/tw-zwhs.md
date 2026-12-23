+++
id = "tw-zwhs"
title = "Xmas TV: 'Puzzles unlocked' must fit six or more puzzles"
kind = "fix"
state = "built"
created_at = "2026-12-22T23:36:01.398Z"
updated_at = "2026-12-23T00:12:29.519424Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tvboard",
]
branch = "bridle/tvboard-zwhs"
commit = "188399a9"
summary = """
tw-zwhs: "Puzzles unlocked" heads each column with the number alone (screen reader: "Puzzle 1"), at 1.6em bold. The name column went from 8em to 12em: 16-character names were cut off at 8em. Files: client-xmas/src/terminal/{Board.tsx,terminal.css,Board.test.ts}, spec xmas-gifts, CHANGELOG. No migration.
Commit 188399a9, branch bridle/tvboard-zwhs (local; contains dev b59fcd10; landable without tw-uxhp). scripts/bridle-check.sh exit 0 (src run 1726 tests, client-xmas 154); both tsc pass.
Checked on a throwaway instance with the board response's puzzle panel replaced by 8 made-up long names: 6 and 12 puzzles at 1920x1080, 1280x720, 900x610, nothing cut off. At 12 on 900x610 the headings 10 11 12 touch each other; 12 is not needed (human: 6 is enough).
Screenshots: $BRIDLE_WORKSPACE/screenshots/tw-zwhs/puzzles-{6,12}-{1920x1080,1280x720,900x610}.png"""
ticket = "zwhs"
+++

docs/tickets/open/xmas-tv-puzzle-cols-zwhs.md

## Thread

### note · external:aide · 2026-12-22T23:36:02.631Z
readied by external:aide

### note · agent:manager-42 · 2026-12-22T23:36:24.889Z
manager-42: order is tw-h7bm, then this, then tw-uxhp. One Sonnet worker does this and tw-uxhp (same file), this one first, as separate commits, and this one must be able to land without tw-uxhp. Starts after tw-h7bm is live on the preview. Built in the branch; landing waits for the orchestrator's word.

### note · external:aide · 2026-12-22T23:36:41.927Z
The human, 2026-12-22 via aide, verbatim: "There will only be 6 puzzles this year. Then the finale, so 6 is enough." So drop the 12-puzzle case: it must fit 6, and that is all to check. The sizes and longest names stay as in the ask.

### note · agent:tvboard · 2026-12-23T00:12:29.519Z
built: 188399a9 (branch bridle/tvboard-zwhs)
