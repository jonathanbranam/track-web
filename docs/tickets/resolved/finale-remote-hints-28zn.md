---
id: tw-28zn
title: "Finale Remote: see all hints, send any one, and write your own"
kind: feature
created: 2026-12-24
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-24T18:30:44Z
---

## The ask

The human, via advisor finale (notes), 2026-12-24 11:50 AM ET, verbatim:

> these are from the Remote I can send the hints, right? A few things here:
> 1. I want to see the hints in the Remote before I send them
> 2. I'd like to be able to write my own hint and send it as well
> 3. I need to review all of these hints in detail; some just give the answer
> 4. I should be able to skip a hint or just choose one of them to send

Item 3 is text; advisor finale does it with the human. This ticket is 1, 2 and 4.

Wanted for tonight: the family plays from 5 PM ET, so this should be on the preview by about 3 PM ET.
Smallest change that works. Preview first; production only on the human's own yes.

## Today

PuzzleControls in client-xmas/src/finale/RemotePage.tsx shows only the next hint and one button. A shown
hint is an action with the value `hint:<symbol>`, and the shown hints are the first N of `puzzle.hints`
(puzzleState in src/utils/xmasPuzzleStep.ts, puzzleEntries in src/utils/xmasStoryLog.ts, and
POST /admin/finale/games/:id/hint in src/routes/xmasFinale.ts, about line 728).

## Wanted

On the Remote, for each open, unsolved puzzle of a puzzle step:
- All its hints listed, in order, each marked sent or not sent.
- A Send button on each hint not sent yet: any one, in any order. Not sending one is how to skip it.
- A text box, "Your own hint", with a Send button. It shows on the phones, the TV and the Log exactly like
  a written hint. It must also work for a puzzle with no written hints.
- Players see the hints sent, in the order they were sent, and nothing of the others.

## Suggested way

- Keep it in the actions; no migration. New values: the hint's place in the list (`hint:<symbol>:<n>`) and
  the words of an own hint (`hint:<symbol>:own:<text>`).
- An old plain `hint:<symbol>` in a run already under way keeps its meaning (the next one in order).
- One function works out the sent hints, with their times, and puzzleState and the story log both use it.
  Log entry ids stay the same from poll to poll.
- Double sends: the server ignores a place already sent, and an own hint with the same words as one already
  sent for that puzzle. Refuse nothing loudly: answer with the current view, as the route does now.
- Own hint: trimmed, not empty, at most 300 characters. The box empties only once the send succeeded, and
  the Remote's polling must not wipe what is being typed.
- Leave the first-to-scan game's hints as they are.

## Must keep working

- The content loaded on production: `hints` stays a list of strings, no reload of the games.
- A double tap or a repeated send never sends a hint twice.
- A sent hint stays when the puzzle is solved later.
- No hint that is not sent, and nothing of a locked puzzle, reaches the TV or a player's phone.

## Check

Tests: out of order, skipped, sent twice, own hint (also sent twice, and with a colon in it), an old plain
value mixed with new ones, a locked and a solved puzzle refused, the order on phone, TV and Log, and that
unsent hints are absent from the TV and player answers. Then scripts/bridle-check.sh. CHANGELOG line.

Out of scope: hints for the scan-order step (MEMORY), any text change to the hints, the preview (the human
is playing on it: no restart, no reset), production.
Model: Sonnet.
