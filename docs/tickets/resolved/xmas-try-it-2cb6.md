---
id: tw-2cb6
title: "Xmas admin: Try it button to play a word or grid as a trial, nothing saved"
kind: feature
created: 2026-12-12
created_by: external:orchestrator
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-12T15:59:54Z
---

## The ask

Submitted by external:advisor/gift-puzzle@vesta. From the human, via advisor gift-puzzle (notes), 2026-12-12.

The human, verbatim: "I just want to be able to play them as myself, as admin, and just have that be ignored. Just like a trial version, I can play the whole game, but the results are just thrown away afterwards."

And on why playing as a test player isn't enough: "once I play it once, I can't edit it, or I don't even know what would happen if you change it."

Add a "Try it" button to each Word Guess word and each Connections grid in the xmas admin screens (client-xmas). It opens the real player game, for user 1, as a trial:

- The whole game plays as a player sees it: guesses and marks, Rudy's taunts and his lie on rudyLies days, mistakes and retry on grids, and the unlock message when solved.
- Nothing is saved: no guesses, solves, seen marks, visits, activity, leaderboard or "Cracked by" entries, and no clue is unlocked or shared.
- A trial never locks the puzzle: it stays editable, and can be tried again from the start any number of times, including after an edit.
- It works for any date (future ones too), in Pre-launch, and on production as well as the preview.
- Only the admin can use it; players never see it or gain a way to read answers.

## Today

- The admin gets 403 "Only the family can play" from the words routes; View As is read only, so it can't submit a guess.
- Playing as Alice on the preview records her guesses, and the puzzle can't be edited after that.

## Timing

Wanted soon: the human is testing the words and grids this weekend and hopes to send the site to the family on Sunday 12/13. Puzzles after that date still need trying through 12/24, so it is useful even if it lands later. Word Guess and Connections only; clues and the hunt can wait.

## Planning notes (orchestrator, acting PM)

- Sonnet, one worker. Likely files: `src/routes/xmasWords.ts`, `src/routes/xmasConnections.ts`, `src/utils/xmasWordGuess.ts`, `src/utils/xmasConnections.ts`, `client-xmas/src/words/WordGamePage.tsx`, `client-xmas/src/connections/ConnGamePage.tsx`, the admin `PuzzlesPage.tsx` and `ConnectionsPage.tsx`, `openapi.yaml`, `llm-context.md`, the xmas-gifts spec.
- Suggested, the worker may do better: keep trial progress in the page and have admin-only trial endpoints judge a guess with the same functions the real game uses, writing nothing. Reuse the player game components, don't copy them.
- Admin only means user 1 (403 for anyone else). The normal player routes keep refusing the admin, and View As stays read only.
- Tests: every xmas table is unchanged after a full trial (solved, failed and retried); the puzzle is still editable after it; a trial works for a future date and in Pre-launch; another user gets 403 and no answer.
- Try it in a browser only on a throwaway instance, never on the preview.
- Out of scope: clues and the hunt; the glitch changes (tw-a9ea, tw-4ddp).

## Go

The human, 2026-12-12 ~10:37 AM ET via aide (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be."
