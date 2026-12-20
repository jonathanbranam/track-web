---
id: tw-epnt
title: "Xmas finale: quiz-type games get an intro screen that waits until everyone is ready"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-cqju, tw-h9mc]
---

## The ask

Filed by advisor xmas for the human, 2026-12-20. **Wait: the human is testing the finale and has more feedback. Don't ready it without their word.** Needed for the finale, 12/24.

### The human's words, 2026-12-20 (verbatim)

> on the finale: The Quiz should have an intro screen before showing the first question to wait for everyone to be ready. (make a ticket I'm testing everything I'll have more feedback)

### Today

Starting a quiz on the Remote shows the first question at once, with its time limit running. The steps are in `roundsKind` (`src/utils/xmasFinaleRounds.ts`): step 0 is the first question's answer phase. "How well do you know" uses the same code.

### What to build (the advisor's proposal)

- Starting the quiz shows an intro on the TV: the game's title, how many questions there are, and each family player's name, lit up once they are ready. No question or choice is shown or sent yet, and no clock runs.
- Each phone on `/play` shows the title and a large "I'm ready" button, then "Waiting for the others".
- When everyone is ready, the first question starts by itself.
- The Remote shows who is still missing and has a "Start now" button, so one missing phone can't hold up the game.
- Starting the game over brings the intro back. A server restart keeps who is ready.
- Scores and question numbers are unchanged: the intro counts as no question. Take care with the step arithmetic, which tw-cqju also touches.
- No migration expected. Update the spec, `openapi.yaml`, `llm-context.md` and the changelog.

### Which games

The human, 2026-12-20, asked whether "How well do you know" should get it too: "yes anything like that should".

- The quiz and "How well do you know", and any later game of questions answered on the phones: build the intro once, in the code they share.
- Not the scan games, as the advisor reads it: in First to scan the Remote already starts each round, and the clock of Scan together starts with the first scan. Not Message or Roll call.

### Further feedback from the human

None yet.

### Done when

- Tests: nothing of the first question reaches the TV or a phone during the intro; the last player ready starts it; Start now starts it with someone missing; the first question's clock starts only then; scores and numbering as before; start over.
- Checked in a browser at TV and phone sizes and on the Remote, with screenshots.
- On dev and the preview, data kept. Production is the human's separate go.
