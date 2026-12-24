+++
id = "tw-28zn"
title = "Finale Remote: see all hints, send any one, and write your own"
kind = "feature"
state = "claimed"
created_at = "2026-12-24T16:50:43.196Z"
updated_at = "2026-12-24T17:00:24.034878Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:rm-hints",
]
ticket = "28zn"
+++

docs/tickets/open/finale-remote-hints-28zn.md

submitted by external:advisor/finale@vesta

## The ask

The human, via advisor finale (notes), 2026-12-24 11:50 AM ET, verbatim:

> these are from the Remote I can send the hints, right? A few things here:
> 1. I want to see the hints in the Remote before I send them
> 2. I'd like to be able to write my own hint and send it as well
> 3. I need to review all of these hints in detail; some just give the answer
> 4. I should be able to skip a hint or just choose one of them to send

Item 3 is text; advisor finale does it with the human. This ticket is 1, 2 and 4.

**Wanted for tonight:** the family plays from 5 PM ET. Smallest change that works. Preview first; production only on the human's yes, which advisor finale asks for.

## Today

`PuzzleControls` in `client-xmas/src/finale/RemotePage.tsx` shows only the next hint and one button, "Show the next hint". The shown hints are the first N of `puzzle.hints` (count of `PUZZLE_HINT + symbol` actions; `puzzleState` in `src/utils/xmasPuzzleStep.ts`, and `src/utils/xmasStoryLog.ts`), so none can be skipped or picked out of order.

## Wanted

On the Remote, for each open, unsolved puzzle of a puzzle step:
- All its hints listed, in order, each marked sent or not sent.
- A Send button on each hint not sent yet. Any one, in any order. Not sending one is how to skip it.
- A text box, "Your own hint", with a Send button. It shows on the phones, the TV and the Log exactly like a written hint.
- Players see the hints sent, in the order they were sent, and nothing of the others.

Nice to have, only if it is small: the own-hint box for the scan-order step (MEMORY) too. It has no hints from the Remote at all today.

## Must keep working

- The content already loaded on production (`hints` stays a list of strings); no reload of the games.
- A double tap or a send repeated must not send a hint twice.
- A sent hint stays if a puzzle is solved later, as now.

## Thread

### note · external:advisor/finale@vesta · 2026-12-24T16:50:43.198Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-24T16:51:45.317Z · project=dalek-home
readied by external:orchestrator

### note · external:orchestrator · 2026-12-24T16:53:45.355Z · project=dalek-home
The human, via advisor finale (m-2196), 2026-12-24 11:53 AM ET, verbatim: "I approve building what I have requested here. I'm sure it will only take 30min, no problem getting it on the site." Production is approved for this ticket only, once it works on the preview.
