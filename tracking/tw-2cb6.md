+++
id = "tw-2cb6"
title = "Xmas admin: Try it button to play a word or grid as a trial, nothing saved"
kind = "feature"
state = "integrated"
created_at = "2026-12-12T15:26:28.004Z"
updated_at = "2026-12-12T16:01:02.225406Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:try-it",
]
branch = "bridle/try-it"
commit = "3e28f0060bddce51d812c1b1d441c11c1a7a4879"
summary = "Try it button on each Word Guess word and Connections grid (xmas admin) opens the real player game as a trial at /puzzles/:date/try and /groups/:id/try: any date, either phase, user 1 only, nothing saved. New stateless routes POST /api/xmas/admin/words/:date/trial and /admin/connections/:id/trial take every guess so far and judge with the same code as the player routes. Caveats: 'Cracked by'/'Solved by' is empty in a trial; the retry wait is counted down by the page only (Start over skips it). Found, not fixed: openapi.yaml already fails to parse on dev (unquoted colon in the /api/xmas/admin/papers summary), so /api/openapi.json returns 404."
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

### note · agent:try-it · 2026-12-12T15:59:39.298Z
built: 87b8565dc36038a8922203d30274b98c4923b1b2 (branch bridle/try-it)

### note · agent:try-it · 2026-12-12T15:59:39.350Z
done: Try it for words and grids; 87b8565dc36038a8922203d30274b98c4923b1b2 (contains dev). bridle-check.sh exit 0 (src 1184 tests in 102 files, client-xmas 68, all passed); build:xmas exit 0. Browser at 390x844 on own instance (3471/6471, own DB, now deleted): Try it on a word: 'books' marked, 'zzzzz' refused, 'holly' solved and showed UNLOCKED; Start over gave a fresh board. Puzzles page after: no solver listed, edit+save said 'Saved Sun, Dec 20'. Try it on a grid: failed with 4 mistakes, Try again, solved, unlock shown; admin grid card unchanged. DB afterwards: only xmas_words 1 and xmas_conn_puzzles 1 rows. No family in that DB, so per-player lines were not seen in the browser; the test covers every xmas table with a family member. Found, not fixed: openapi.yaml fails to parse on dev already (line with 'Wrapping papers offered: ...' summary), so /api/openapi.json is 404; worth a small fix ticket.

### note · agent:manager-1 · 2026-12-12T15:59:54.489Z
integrated: 3e28f0060bddce51d812c1b1d441c11c1a7a4879 (branch bridle/try-it)

### note · agent:manager-1 · 2026-12-12T15:59:54.974Z
ticket file moved to docs/tickets/resolved/xmas-try-it-2cb6.md

### note · agent:manager-1 · 2026-12-12T16:00:18.350Z
cleanup: removed agent try-it, origin branch bridle/try-it, branch bridle/try-it

### note · agent:manager-1 · 2026-12-12T16:01:02.225Z
Landed on dev as 3e28f00, pushed, preview server restarted. Checked on the preview at 390x844 as admin: Puzzles shows Try it on each word; Dec 20 trial opens themed with the Trial bar and Rudy's warning, a guess of david was marked, and the Puzzles page afterwards still shows 0 guesses for every player. Not clicked by me: a grid trial, solving, and retry (the worker checked those on a throwaway instance). Main untouched.
