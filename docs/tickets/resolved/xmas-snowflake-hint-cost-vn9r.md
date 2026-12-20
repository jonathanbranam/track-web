---
id: tw-vn9r
title: "Xmas Snowflake: a centre-letter pattern hint, one word at a time, and points off for hints"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T21:36:33Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-20 afternoon ET. Approved to build: "yes approved". Wanted live today if it can be, like tw-3yd2; production on the human's go.

### The human's words (verbatim, in order)

> ok, let's talk about snowflake in particular, the hints that everyone gets

> I want to add some hints

> for each bonus word in snowflake, an additional hint is __X____ where X is any occurence of the center letter

> also, for the snowflake hints, we should subtract points

> it doesn't matter, only apply the hint penalty to new games; show the penalty in the UI; use the existing scores to decide the penalty

> ok, should the hint be only for one word at a time, or all the bonus words all at once?

On the advisor's answer (lengths all at once as now, patterns one word at a time, 5 points each, shortest first): "yes approved".

### Today

On a Snowflake with bonus words, any player can press "Hint: how long are the bonus words?" once; it shows "Bonus words still hidden have 5, 6, 8 letters." It is free. Pressing it is stored in `xmas_snowflake_hints` and locks the puzzle's letters for the admin. Production scores so far: solvers 49 to 221, mostly 50 to 110; a bonus word is worth 6 to 19.

### What to build

1. **The lengths hint** stays as it is (all hidden bonus words at once), but costs **5 points**.
2. **A new pattern hint**, after the lengths hint has been taken: a button "Show a word's centre letters (-5 points)" with how many are left (e.g. "2 left"). Each press reveals the pattern of one more hidden bonus word, **shortest first** (ties in a fixed order). The pattern is the word's length in blanks with every occurrence of the centre letter shown, e.g. with centre S: `_ _ S _ _`. Each press costs **5 points**.
   - A found word's pattern goes away, and the next press skips found words. The button is gone when no hidden word is left without its pattern.
   - Clue words are bonus words here, as now: nothing says which is which.
   - The server sends only the patterns the player has revealed, never a word, and no pattern before it is pressed.
3. **Points off show in the UI:** each button says its cost, and the score reads e.g. "Score 41 (hints -15)". The puzzle list shows the same score.
4. **Only new games:** points come off only on Snowflakes dated 2026-12-21 or later. On earlier dates the hints stay free and the scores don't change (12/19 and 12/20 are already played).
5. The score never goes below 0.
6. Easier mode hints (tw-3yd2, the admin-written list) stay free.
7. Everyone gets both hints, as with the lengths hint. Puzzles with no bonus words (points goal) have no hints, as now.
8. A pattern press counts like the lengths hint: the puzzle counts as started (not new) for that player, and it locks the puzzle for the admin.
9. View As shows the viewed player's hints and records nothing; "Try it" may show them without saving. The admin's dev reset of `snowflakes` clears the pattern presses too.
10. Solves and the Snowflake leaderboard (solved, first solves, words found) are unchanged: they don't use the score.

### Done when

- Server tests: the costs on a 2026-12-21 puzzle and none on an earlier one; patterns shortest first, skipping found words, one per press; the pattern of a word with the centre letter twice; no unrevealed pattern or word in any response; the score floor at 0; an Easier mode hint costs nothing.
- A browser check at phone width.
- A migration, if needed, is additive only. `openapi.yaml`, `llm-context.md` and the xmas-gifts spec ("Snowflake") are updated.
- On dev and the preview, data kept. To production on the human's go.
