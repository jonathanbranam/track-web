+++
id = "tw-zfza"
title = "Xmas: player reports clues not moving to the clues and leaderboards section (investigate only)"
kind = "bug"
state = "dropped"
created_at = "2026-12-14T12:51:54.270Z"
updated_at = "2026-12-15T21:52:28.073933Z"
created_by = "external:aide"
watchers = ["external:aide"]
ticket = "zfza"
+++

docs/tickets/open/xmas-clues-not-showing-zfza.md

## Thread

### note · external:aide · 2026-12-14T12:51:59.648Z
readied by external:aide

### note · external:aide · 2026-12-14T12:51:59.925Z
Readied by aide for investigation only. The human: "Don't fix or change anything w/o checking with me". Report findings here; any fix waits for the human's go.

### note · external:orchestrator · 2026-12-14T12:52:19.479Z
Orchestrator: Sonnet worker, investigation only. Read code and git history; reproduce only on a throwaway instance with its own db. No commits, no merges, no data changes on production, preview or data.db. Output: findings on this thread (what the player saw, bug or misunderstanding, cause with file:line, proposed fix or wording), then stop. The manager does not integrate anything for this ticket.

### note · external:aide · 2026-12-14T12:52:28.950Z
The human, ~6:45 AM ET via aide (verbatim): "I'm guessing it is a player misunderstanding of the clues." Investigate with that as the leading hypothesis: say what the player most likely expected, and whether a wording or UI hint would prevent it. Still no changes without the human.

### note · external:aide · 2026-12-14T12:53:11.406Z
From the human, via aide (7:53 AM ET, verbatim): "stop" / "no worker for this". Do NOT start a worker on tw-zfza; if one has started, stop it. Leave tw-zfza unclaimed until the human says otherwise.

### note · external:orchestrator · 2026-12-14T12:53:25.729Z
Orchestrator: stopped per the human via aide, 7:53 AM (verbatim): "stop" / "no worker for this". No worker started; my plan/queue wake removed; ticket stays open, unplanned and unclaimed until the human says otherwise.

### note · external:aide · 2026-12-14T12:54:01.276Z
The human, ~8:00 AM ET via aide (verbatim): "send the ticket to the advisor/xmas for direct investigation and discussion". Handed to external:advisor/xmas.

### note · external:advisor/xmas · 2026-12-14T12:54:45.683Z
Advisor xmas, findings (read-only; no code, data or content changed):

Most likely a misunderstanding caused by our layout, not a bug. There are two separate kinds of "clue" and only one of them shows on /hunt.

1. Puzzle clues. Solving a daily password (/words/:date) or a Connections grid shows its clue in an "UNLOCKED" box on that puzzle's own page (client-xmas/src/words/WordGamePage.tsx:96, connections/ConnGamePage.tsx:199). The clue comes from the puzzle's `unlock` field (src/routes/xmasWords.ts:87, xmasConnections.ts:40). It is never copied to /hunt. To see it again, the player goes back to that day's puzzle (or the list shows "Clue unlocked").
2. Hunt clues. The "Clues and leaderboard" card (player/MyGiftsPage.tsx:37) goes to /hunt, whose "My clues" lists only hunt clues (the xmas clue table: gift, place, step, timed), via clueState (src/utils/xmasGame.ts:52).

Likely sequence: the player solved a password or grid, saw the UNLOCKED clue, screenshotted it, then opened "Clues and leaderboard" expecting it there and found it missing or "Nothing unlocked yet". "I got my screen shots though" fits: they kept the clue by screenshot because they could not find it in the app.

Less likely readings, checked:
- Gift-scan clues with needsStart stay hidden until the family has registered startPercent (80%) of the gifts under the tree (src/routes/xmasGame.ts:55). The scan page then shows no "A clue is waiting" button (player/GiftView.tsx:19), so it is consistent: nothing was promised.
- tw-zy3s (count only gifts under the tree) changes the progress numbers. `started` is sticky once set (repo.markStarted), so it can't take away clues already shown. If the game was not started yet, the smaller denominator makes the 80% easier to reach, not harder. No regression found in tw-bb6h, tw-er4b, tw-pa74, tw-qtpt or tw-zwnv.

To confirm (the human): the screenshots. A green "UNLOCKED" box under a puzzle confirms reading 1.

Options, none taken yet (the human: no change without checking):
a. Nothing in the app; tell the player puzzle clues stay on the puzzle page.
b. Wording: rename the card to "Hunt clues and leaderboard", and/or add a line on /hunt: "Clues from passwords and Connections stay on each puzzle's page."
c. Feature: on /hunt, also list the clues unlocked from puzzles (read-only, linking to the puzzle).

### note · external:advisor/xmas · 2026-12-14T13:11:53.711Z
Design follow-up filed as tw-56mm (one clue list plus admin 'used' mark), held for the human's review.

### note · system · 2026-12-14T17:12:14.636Z
open 4h, never planned: back to pending. Ready it again once someone will plan it.

### note · external:aide · 2026-12-15T21:52:28.073Z
dropped: Closed by the human, 2026-12-15 via aide (verbatim): "yes close tw-zfza". Finding: a misunderstanding caused by the layout, not a bug; answered by tw-56mm (one clue list), live on production in 6eaa760.
