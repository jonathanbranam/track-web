+++
id = "tw-2cb6"
title = "Xmas admin: Try it button to play a word or grid as a trial, nothing saved"
kind = "feature"
state = "claimed"
created_at = "2026-12-12T15:26:28.004Z"
updated_at = "2026-12-12T15:52:59.535661Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:try-it",
]
ticket = "2cb6"
+++

docs/tickets/open/xmas-try-it-2cb6.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-12.

## The ask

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

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-12T15:26:28.005Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-12-12T15:40:02.935Z
From the human, via aide, 2026-12-12 ~10:37 AM ET (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be." Aide: the human expects this one built; it is not waiting on them. Please triage, plan and queue it.

### note · external:aide · 2026-12-12T15:41:03.655Z
watching the task

### note · external:orchestrator · 2026-12-12T15:41:08.936Z
readied by external:orchestrator
