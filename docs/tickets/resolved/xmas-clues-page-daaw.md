---
id: tw-daaw
title: "Xmas: the Clues and puzzles page: sections, counts and clearer clue labels"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-dgjz]
resolved: 2026-12-19T19:10:07Z
---

## The ask

Fix up the player's `/hunt` page and its box on the home page: sections with headings, counts and a line saying what each is for, and plain words for where each clue came from. Filed by advisor xmas for the human, 2026-12-19, who approved the design below in conversation.

"Puzzle" here is the human's word (rule xmas-words): the story puzzles, called mysteries in the code. Not the daily games.

### The human's words, 2026-12-19 (verbatim)

> we need to fix up this /hunt link thing. It might be fine to have on one page, but there is a lot going on here and the UI labels don't give enough info

On the design:

> the proposal looks good. Yes, updating the text and description on the main page and then also adding the sections. I'd like to see it on the preview site

### What to build

**The page, `/hunt`**, titled "Clues and puzzles". Three sections, each with a heading and one line under it:

1. **Needs your answer (N)**: "Work this out from your clues, then type the answer." The typed steps, as now. Shown only when there are some. Showing that such a puzzle exists is intended.
2. **Open clues (N)**: "Each one helps solve a puzzle. We won't say which one." Newest first, as now. With none, say so in plain words.
3. **Solved puzzles (N)**: "Clues you've used are kept here." The player's solved puzzles listed on this page, each opening its own page `/solved/<id>`. With none, say so.

- No separate list page: `/solved` sends the player to `/hunt`, and the solved puzzle's page links back to "Clues and puzzles".
- The family progress bar goes from this page; it stays on the home page.
- "Used clues" (clues the admin marked used by hand) stays at the bottom, shown only when there are some.

**Where a clue came from**, in place of today's labels, on this page and on a solved puzzle's page:

| Today | New |
| --- | --- |
| Password, Dec 13 | From the password, Dec 13 |
| Connections, Dec 19 (with its number when the day has several) | From Connections, Dec 19 (same number) |
| Snowflake, Dec 19 | From Snowflake, Dec 19 |
| Gift 3 / Gift | From gift 3 / From a gift |
| Unlocked (timed) | From ELF, Dec 15 |
| Step | From an answer you typed, when the player did; else From a puzzle step |
| Hidden clue (clue tag) | From a star on the tree: text the admin writes; blank gives From a hidden clue |
| Hidden clue (place tag) | From a hidden clue |

- The clue tag's text is a new optional field for players on the tag puzzle's admin form and API. Don't reuse the tag's existing `label`: that is the admin's own note and may say which tag is right.
- The link on a clue reads `Go to ${clue.label}` today (`client-xmas/src/game/Clue.tsx`); it must still read properly.

**The home page**: two boxes in place of the one.

- The gift progress bar.
- "Clues and puzzles", linking to `/hunt`, with a line such as "3 open clues, 1 needs an answer, 2 solved" (singular and plural right; leave out the answer and solved parts at zero) and the NEW badge as now.

### Must not change

- No response or page says which puzzle an open clue is for, or the name, count or existence of an unsolved puzzle, other than the typed steps above.
- When a clue leaves Open clues, the NEW marks and banner, and View As recording nothing.

### Where

`client-xmas/src/game/` (GamePage, SolvedListPage, SolvedPuzzlePage, Clue), `client-xmas/src/player/MyGiftsPage.tsx`, `client-xmas/src/App.tsx`, labels in `src/routes/xmasClueList.ts`, tag puzzle form in `client-xmas/src/admin/TagPuzzlesPage.tsx`.

### Done when

- Tests cover the new labels, including the clue tag's text set and blank, and that the admin's tag `label` never reaches a player.
- Checked in a browser at phone width: no clues, open clues only, all three sections, and the home box in each case.
- The xmas-gifts spec (Clue list, solved puzzles, Used clues, home page, clue tags), `openapi.yaml` and `llm-context.md` updated.
- On dev and running on the preview; its data is kept. The human wants to look at it there. Not to production without the human's go.
