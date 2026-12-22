+++
id = "tw-zwhs"
title = "Xmas TV: 'Puzzles unlocked' must fit six or more puzzles"
kind = "fix"
state = "claimed"
created_at = "2026-12-22T23:36:01.398Z"
updated_at = "2026-12-22T23:58:08.140848Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tvboard",
]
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
