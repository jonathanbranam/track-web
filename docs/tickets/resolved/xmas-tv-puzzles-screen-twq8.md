---
id: tw-twq8
title: "Xmas: a puzzles screen on the TV, and buttons to change screens"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-hkn3]
resolved: 2026-12-19T22:39:31Z
---

## The ask

On the GIFTNET Terminal (the TV board, `/terminal`): a new screen with the puzzles and who has solved each, and a way to change screens by hand. Filed by advisor xmas for the human, 2026-12-19.

"Puzzle" here is a story puzzle (a "mystery" in the code), never a daily game (rule xmas-words).

### The human's words, 2026-12-19 (verbatim)

> Add puzzle tracking to the gift net showing total unlocked puzzles (by anyone) and who has solved which puzzles. As a new screen it switches between.
>
> Also one more thing on terminal: add Prev and Next or arrows to change screens and also allow left and right keyboard buttons to change screens

> Let's go ahead and add a pause button to the GiftNet terminal as well, but after, say, 5 minutes on one page, it begins switching pages again.

> And all of this is just for the page that's visible now, the one that shows the leaderboard things, not for the finale.

And on the Clues panel, after the human sent photos of the TV (two of three clues end in "..."):

> Yeah, the cutoff is a little annoying there. If you can find a way to fix that or make it a little bit better, maybe a smaller font.

> Also, yes. Go ahead and try to fix the layout and font sizing issues that you see.

### Today

`client-xmas/src/terminal/Board.tsx` turns three panels every 20 seconds and takes no input; `src/routes/xmasTerminal.ts` builds the board from an allow-list, with nothing about story puzzles.

### What to build

Only the status board (`client-xmas/src/terminal/Board.tsx`). The finale's TV screens (`client-xmas/src/finale/`) don't change: no puzzles screen, buttons or keys there.

**1. The puzzles screen**, a fourth panel in the rotation:

- "Puzzles unlocked: N", large. A puzzle counts once it is unlocked for, or solved by, at least one family member (the opening rules of tw-hkn3, `openPuzzles` in `src/routes/xmasMysteries.ts`; share the check, don't copy it).
- Under it a grid: a row per family member, a column per unlocked puzzle headed by its number ("Puzzle 1"), and a clear mark where they have solved it. Columns in number order. It fits without scrolling with 8 puzzles.
- Numbers only: never a puzzle's name, note, clues, solution or question, and nothing at all about a puzzle nobody has unlocked, not even a count. The TV is in plain view, and some players have not solved these.
- With nothing unlocked, the panel is left out.
- Add it to the server's allow-list for the games phase only.
- The existing "Solved today" heading and its "No puzzles today." are about the daily games. Say "Daily games solved today" and "No games today." so the two are not mixed up.

**2. Changing screens by hand:**

- A left and a right arrow button on the screen, beside the dots, quiet but easy to see across a room, and at least 48 px so a TV browser's pointer can hit them (`.tv-marks` has `pointer-events: none` today). Labels "Previous screen" and "Next screen".
- The left and right arrow keys do the same. Both wrap around.
- After a change by hand the screen stays 60 seconds, then the 20 second turns go on from there.
- **A pause button** between the arrows, the same size. It stops the turns on the screen showing, and becomes a play button, with the word "Paused" beside it. Pressing it again starts the turns at once. After 5 minutes on one screen the turns start again by themselves, so the TV is never left stuck.
- Changing screens by hand while paused stays paused, and the 5 minutes start over on the new screen.
- The typed messages, the polling and the figures on the screen go on while it is paused.
- The buttons must not cover or move the panels, or the typed messages. Other keys do nothing. While the finale has the screen, and in pre-launch and present opening, there are no arrows and the keys do nothing.
- The same in the admin's preview of the board.

**3. Clues shown in full**, in the Clues panel ("Everyone has"):

- Today each text is cut at 2 lines (`.tv-clue`, `-webkit-line-clamp: 2`) while about a quarter of the box is empty. Show whole texts: use the free height first, then a somewhat smaller font for the clue texts, still readable across a room (not under about 75% of the panel's text).
- If the three newest still don't fit, show fewer, newest first, rather than cutting one. Only a single text too long for the whole box may be cut.
- Check with the longest clue texts on the preview.

**4. Use the empty space.** In the human's photos (a 16:9 Sony TV, six family members) the bottom quarter to third of these boxes is empty: Leaderboard, "Solved today" and Gifts registered. Let their rows grow to fill the box: bigger text and more space between rows, the same in both boxes of a screen. With more rows (8 people, 5 daily games) they shrink back to today's size, never cut off or overlapping. The calendar and the header are right as they are.

The board looks good on the TV now (the human: "the giftnet terminal looks great on the TV"), so keep its look, and don't change how it scales to the window. No migration. Update the spec ("GIFTNET Terminal", which says it takes no input) and `openapi.yaml`.

### Done when

- Server tests: a puzzle unlocked for only one member counts; one unlocked for nobody is absent; solves show for the right people; no name, clue, question or solution of any puzzle in the response.
- Tests for next, previous, wrapping, the 60 seconds after a change by hand, pause and play, the turns starting again after 5 minutes, and changing screens while paused.
- Screenshots at 1920x1080 and 1280x720 of the new screen with the buttons, playing and paused, with 3 and with 8 puzzles, of the Clues panel with three long texts, of the leaderboard and gifts panels with six people and with eight, before and after.
- On dev and the preview, data kept. To production on the human's go.

Build this before the takeover ticket (tw-xjg4), which also changes the TV.
