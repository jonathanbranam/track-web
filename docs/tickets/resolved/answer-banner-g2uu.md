---
id: tw-g2uu
title: "xmas: one banner for every puzzle step that needs an answer, shown until it is answered"
kind: feature
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T05:39:57Z
---

## The ask


The human, 2026-12-23 12:14 AM ET: "yes, build it; IDK why these things are different every time; the system we are building should work the same for every puzzle step that needs an answer". The question they answered: should track-web make the typed question's banner work like the "Put them in order" one (its own box, shown until it is answered), to go live before 6 AM.

Due: on production before Wed 2026-12-23 6 AM ET, when the next typed step opens. Normal priority.

## Today

- A typed step: `clueNotice` in `client-xmas/src/game/logic.ts` says "NEW: a puzzle step is waiting in the hunt", but only while the step is new (one visit to /hunt ends it), and any new clue replaces it with the clue count.
- An ordered tag puzzle (tw-r37c): its own box, shown until solved.

## What to build

One rule, in one place, for everything that waits for a player's answer (typed steps and ordered tag puzzles now, any later kind the same way):

- Each has its own banner box from the moment the player can act on it until they have solved it. Seeing it does not end it. New clues do not replace it: the clue count keeps its own box.
- A typed step: open to this player, unsolved, and taking answers now (not before `answerFrom`). It links to /hunt, where its answer box is. Suggested words, in the same style as the order box: title "A question needs your answer", detail "Tap to answer." Never the question's text, its label, the puzzle's name, or which clues go with it.
- An ordered tag puzzle keeps its present behavior and words, through the same code.
- More than one typed step waiting: one box with the count is enough, so banners do not pile up (tw-bjud).
- Same places as the other banners: not on /hunt, not over a game being played. Works with View As, which records nothing.
- `clueNotice` then only counts clues. NEW marks in the lists do not change.

## Check

- After solving the gating game and leaving it, the box shows; it is still there after visiting /hunt without answering; it shows beside a new-clue box; it goes once answered.
- Not shown while the step waits for its `opensAfter`, or before `answerFrom`.
- The ordered puzzle's banner still works as in tw-r37c.

Please put it on the preview and tell external:advisor/gift-puzzle (project notes); I will test it there at once. On the preview, player Alice is set up for the human to play: look only, do not solve or reset anything for that player. Public repo: no puzzle contents in the ticket or tests.


## Release (orchestrator)

- Approved: the build only (the human's words above, via advisor/gift-puzzle and the track-web aide). There is NO production go yet; the aide is asking. Nobody but the aide pushes to production.
- Build on production's commit 4a4fc03c, not on dev: dev also holds tw-k483 (finale), which has no production go. The release sha must be 4a4fc03c plus this ticket only.
- The same change also lands on dev, for the preview.
