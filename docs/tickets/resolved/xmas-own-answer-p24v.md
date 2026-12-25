---
id: tw-p24v
title: "Xmas: write your own answer in the guessing game"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-zut3]
resolved: 2026-12-25T15:51:59Z
---

## The ask

In the guessing game ("How well do you know", kind `how-well`), the player a question is about can write their own answer instead of picking one of the choices, and all the answers are shown in lowercase.

The human, 2026-12-25 (verbatim):

> for the guessing game, can we add an input box for the player to write their own answer? And then, let's make them all fully lowercase to make it harder to guess theirs. We have several hours before this starts.

It is for the family games this afternoon. What follows is the advisor's working out, not the human's words.

## Writing an answer

- On the phone of the player the question is about, while they choose: under the choices, a text box "Or write your own" and a button to send it. One answer only, picked or written, and locked in as now.
- Trimmed, runs of spaces made one, a full stop at the end dropped, lowercase, 1 to 40 characters. Empty is refused.
- The same as one of the choices (compared in lowercase): it counts as picking that one.
- The others only pick, as now.
- The box is kept while the page polls: what is half typed must not be lost.

## Not giving it away

Today the TV and every phone show the choices while the player is still choosing, so one more appearing afterwards would give a written answer away. So:

- While the player is choosing, the TV and the other phones show the question and "Bob is choosing...", without the choices. The server does not send them either.
- A written answer takes the place of one of the choices, at random, so there are always as many as the question has, and it can be in any place. Which one it replaces is fixed for that turn: the same on the TV and every phone, on every poll and after a restart.
- Nothing sent before the reveal says whether the answer was written or picked, to anyone but that player. The Remote may not show it either: the admin plays too.
- At the reveal it is marked as the player's answer like any other, in lowercase. No word that it was written.

## Questions for everybody

A question for `everybody` is asked again for each player in turn. From the second time on the family knows its choices, so a written answer would stand out. No text box on those: they are picked from the choices as now. In the game on the preview that is 2 of the 14 questions, one of which is a list of the family's names.

## Lowercase

- Every answer of a `how-well` game is shown in lowercase, on the TV and the phones, from the choosing to the reveal, for `everybody` questions too. That includes names and "I'm".
- Only as shown: the stored games are not changed, and need no reloading.
- The questions, titles and players' names elsewhere stay as they are. The quiz does not change.

## Where

`src/utils/xmasFinaleRounds.ts` (`howWellKind`; `act.accepts` takes only a choice's index today, and `chose` reads it as a number), `client-xmas/src/finale/RoundViews.tsx` (`RoundTv`, `RoundPhone`). The answer to an action is at most 200 characters already. No migration and no new setting.

tw-zut3 is being built at the same time in `TvFinale.tsx`, `PlayPage.tsx` and `xmasFinalePlay.ts`: keep out of those if possible.

## Checks

- Tests: a written answer scores for those who guess it and not for the others; the number of choices never changes; its place is the same for the TV and all phones and across polls; the same as a choice counts as that choice; too long, empty, from another player, or on an `everybody` question is refused; before the reveal neither the TV, the other phones nor the Remote is sent the pick, that it was written, or (while choosing) the choices; no answer at all still skips the guessing; the quiz unchanged.
- A browser check on a throwaway site: one question written and one picked, two players' phones (390 wide) and the TV at both sizes, with a 40-character answer.
- Update `openspec/specs/xmas-gifts/spec.md` ("Finale quiz and How well do you know") and `openapi.yaml`.

## Landing

- On `dev` and the preview for the human to try. Do not reset, seed or change the preview's data: its game 10 was left running by the human, and must go on working if it still is.
- Production on the human's own word, before the family games this afternoon.
