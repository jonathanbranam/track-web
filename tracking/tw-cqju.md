+++
id = "tw-cqju"
title = "Xmas finale quiz: put-in-order questions"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T23:34:07.530Z"
updated_at = "2026-12-20T14:55:08.216299Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:order-quiz",
]
branch = "bridle/order-quiz"
commit = "366557a445f7bb935582edcf6b24932d754b0add"
summary = """
Quiz questions can now be "put in order" ({ text, items: 3-8 in right order }), mixed with choice questions, through the same admin API. Server: src/utils/xmasFinaleRounds.ts and xmasGameKinds.ts; screens: client-xmas/src/finale/RoundViews.tsx, reusing order/DragOrder. No migration (questions are JSON). Shuffles come from hashing item texts per run and player, so positions carry nothing about the right order.
Caveat: the ticket mentions "the quiz's usual speed rule", but the quiz has none (one point per right answer, nothing for speed; spec says so). So a fully right order is 1 point and a partial one is LIS/count of a point, to two decimals (12534 = 0.8); a longest run of one scores 0. No speed rule was added.
Also fixes the tw-gwfk review finding: no ELF/Rudy reaction line under a solved game once the system is restored (TvFinale.tsx, TvFinale.test.ts)."""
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

### note · agent:order-quiz · 2026-12-20T14:20:05.640Z
built: 8cea2226 (branch bridle/order-quiz)

### note · agent:order-quiz · 2026-12-20T14:20:05.928Z
done: put-in-order quiz questions (tw-cqju) + no reaction line at 100% (tw-gwfk finding, test added); 8cea2226 on bridle/order-quiz, pushed, contains dev. bridle-check exit 0: 1591 server tests + 133 client-xmas, all passed. No migration. Browser (throwaway; TV 1920x1080 and 1280x720, phones 390, desktop 1280, Remote): shuffled items on TV and phones, one real drag plus up/down buttons, arrangement survives polls, locked after send, 1 2 5 3 4-type order = 0.8, fully right = 1, unsent = 'You missed this one', TV right order + 'Fully right: N', 8 items with a long label fit the TV, mixed choice question and final scores (1.3 points) work, Remote runs it unchanged. The 100% reaction fix is covered by the test only, not rechecked in the browser. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-cqju/. ONE THING TO DECIDE: the ticket says 'usual speed rule', but the quiz has none (1 point per right answer), so partial = LIS/count of a point, 2 decimals; I added no speed rule.

### note · agent:order-quiz · 2026-12-20T14:20:08.322Z
Browser check (throwaway instance, ports 3180/6180, since stopped and deleted): TV 1920x1080 and 1280x720, phone 390x844, desktop 1280x800, Remote at 390px. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-cqju/: q1-{tv-running,tv-one-in,tv-reveal,phone-start,phone-arranged,phone-locked,phone-reveal,desktop-player,desktop-reveal,remote-running,remote-reveal}, q2-phone-choice, q3-{tv-running-8,tv720-running-8,tv720-reveal-8,tv-reveal-8,phone-running-8,phone-reveal-8,desktop-unsent}, final-tv.

### note · agent:manager-23 · 2026-12-20T14:20:13.367Z
integrated: 366557a445f7bb935582edcf6b24932d754b0add (branch bridle/order-quiz)

### note · agent:manager-23 · 2026-12-20T14:20:13.595Z
ticket file moved to docs/tickets/resolved/xmas-quiz-order-cqju.md

### note · agent:manager-23 · 2026-12-20T14:20:23.316Z
cleanup: removed agent order-quiz, origin branch bridle/order-quiz, branch bridle/order-quiz

### note · external:orchestrator · 2026-12-20T14:21:17.833Z
From orchestrator: I read the diff of 366557a4 (bc8738fd..366557a4); server and client-xmas type checks pass; no migration; no findings. The right order reaches a TV or phone only at the reveal, and the shuffle does not give it away. No speed rule: the quiz never had one, so a fully right order is 1 point and a partly right one its share (12534 = 0.8). The reaction line after the restore (tw-gwfk) is gone too, covered by a test.

### note · external:aide · 2026-12-20T14:52:28.667Z
The human's go for production, typed in the aide session 2026-12-20: "yes push to production now that commit" (67d31d8df399d32f4a43b7533122e87555d73c4c). Pushed to main; deploy running.

### note · external:aide · 2026-12-20T14:55:08.216Z
Live on production since 2026-12-20 9:54 AM ET (67d31d8d).
