---
id: tw-cqju
title: "Xmas finale quiz: put-in-order questions"
kind: feature
created: 2026-12-20
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-cz39]
resolved: 2026-12-20T14:20:13Z
---

## The ask

From the human, via advisor (gift-puzzle), 2026-12-19: "also tell them that this is a capability that should be in the quiz Kahoot-style thing as well (the reordering)." Needed for the finale on Christmas Eve, 12/24, on the preview with time to try it.

### What to build

The finale's quiz game (kind `quiz`, `/api/xmas/admin/finale/games`) gets a second type of question: **put the items in order**. A quiz may mix both types.

- Players drag the items into order on their own phones and submit, within the question's time. Reuse `client-xmas/src/order/DragOrder.tsx` (tw-cz39), with its up and down buttons. Each phone gets the items shuffled, and never already in the right order.
- An order not submitted when the time ends counts as no answer.
- The TV shows the question while it runs (the items in a shuffled order, never the right one), and the right order when the question ends, with how many got it fully right. Each phone then shows how its own order did.
- The admin enters the items in their right order, 3 to 8 of them, through the same API as the other questions.
- The right order is never in a TV or player response before the question ends, and neither is anything that gives it away (ids or positions in order).

### Scoring: partial points

The human, 2026-12-20: "I think partial points is good just rank-order matching or something. 12345 is full points 12534 scores for 1234 in the right order but 5 is wrong. something like that."

- Take the largest set of items that are in the right order relative to each other (the longest increasing subsequence). The player gets that share of the points a fully right answer would have earned at that moment, with the quiz's usual speed rule, rounded as the quiz rounds.
- 12345 = 5 of 5. 12534 = 4 of 5. 21345 = 4 of 5.
- A set of one item is no match: a fully reversed order (54321) scores 0.
- Anything in the quiz that asks "was it right" (streaks, the count on the TV) means fully right.

### Done when

- Tests: the scoring examples above; both question types in one quiz; no submission; the shuffle is never the right order; the secrecy rule. Existing quiz tests pass.
- Checked in a browser at TV and phone sizes and on the Remote; screenshots named on the thread.
- `openapi.yaml`, `llm-context.md`, the changelog and the xmas-gifts spec updated. Avoid a migration if the questions are stored as JSON.
- On dev and the preview, data kept. Production is the human's separate go.
