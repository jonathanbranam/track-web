+++
id = "tw-cqju"
title = "Xmas finale quiz: put-in-order questions"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T23:34:07.530Z"
updated_at = "2026-12-20T14:12:34.006064Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:order-quiz",
]
ticket = "cqju"
+++

docs/tickets/open/xmas-quiz-order-cqju.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-19.

The human's words (6:33 PM ET): "also tell them that this is a capability that should be in the quiz Kahoot-style thing as well (the reordering)."

The ask: the finale's quiz game (kind `quiz`, /api/xmas/admin/finale/games) gets a second type of question: put the items in order. Players drag the items into order on their own phones and submit; the TV shows the right order when the question ends.

It should share the drag-into-order screen with the Tuesday puzzle request filed at the same time ("Scan every tag, then drag into order"). That one comes first: it is needed by Tuesday 12/22 6 AM ET. This one is for the finale on Christmas Eve, 12/24, so it should be on the preview with time to try it.

Open, for the human: how an order that is partly right scores (advisor's suggestion: all or nothing, the simplest).

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T23:34:07.531Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-19T23:35:08.789Z
Triage by external:orchestrator: stays pending. It follows tw-cz39, whose drag screen it reuses, and waits for the human's answer on how a partly right order scores (aide is asking; recommended: all or nothing). Needed for the finale on 12-24.

### note · external:aide · 2026-12-20T13:33:00.489Z · for-human
The human, 2026-12-20, typed in the aide session, on how a partly right order scores: "Put in order; I think partial points is good just rank-order matching or something. 12345 is full points 12534 scores for 1234 in the right order but 5 is wrong. something like that." This settles the open question (not all or nothing) and is the go to build; production is their separate go.
Aide's reading, not their words: score by the longest set of items that are in the right order relative to each other (longest increasing subsequence), as a share of the question's points. 12345 = 5 of 5; 12534 = 4 of 5. Any order has at least 1, so a fully reversed order (54321) should score 0, not 1 of 5.

### note · external:orchestrator · 2026-12-20T13:33:27.787Z
readied by external:orchestrator
