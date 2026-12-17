---
id: tw-7bug
title: "Xmas: retry a failed daily password, with a bad score for failing"
kind: feature
created: 2026-12-17
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-17T01:33:49Z
---

## The ask

URGENT: a child is stuck on this now. Smallest change that works; build and land it right away.

The human, 2026-12-16 ~8:20 PM ET via aide (verbatim): "Let's add the ability for people to retry the Wordle and then just give them a really bad score for failing it. You can go ahead and ship that up and push it to production. Josiah's crying."

"The Wordle" is the daily password game (Password Cracker, `/words/:date`).

### What to build

- When a player has used all their guesses without solving, show a "Try again" button on the game page. It starts a fresh board with the full number of guesses, at once (no lockout), as many times as they need.
- It must work for games **already failed** before this ships (Josiah's), with no data fix.
- Solving on a retry is a real solve: the clue unlocks, "Cracked by" lists them, it counts as solved and in overall completion.
- The word is still never shown after a failure.
- **The bad score** (aide's reading of "a really bad score"): guesses from failed tries all count as mistakes, and a solve that came after a failed try never earns "first" or "fewest" on the leaderboard; those go to the best solver without a failed try, if any.
- Nothing else changes for players who solve on the first try.

### Pointers (read, not tried)

- Copy the Connections retry: `POST /connections/:id/retry` (`src/routes/xmasConnections.ts`), where failed tries stay in history and `board()` gives the current try.
- `wordStandingOf` in `src/routes/xmasWords.ts` sets `over` from all guesses; the board, `tries`, and Rudy's lie (`rows`) need the current try only.
- Leaderboard: `wordSolves` and `standings` in `src/routes/xmasBoards.ts`. Already counts every earlier guess as a mistake.
- Client: `client-xmas/src/words/WordGamePage.tsx`. View As must not be able to retry.
- Keep existing guess rows: no deleting players' history. Any migration must be additive.

### Done when

Tests cover: fail, retry, solve gives the clue; a game failed before the change can be retried; retry refused while a game is running or solved; no first/fewest after a failed try. Checked in a browser on a throwaway instance (rule dev-servers).

### Production

The human has already approved the production push for this ticket (quote above). When it lands on dev, message external:aide at once; aide pushes to main.
