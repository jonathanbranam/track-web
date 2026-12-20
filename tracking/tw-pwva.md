+++
id = "tw-pwva"
title = "Xmas: a present's message waits for a solved puzzle, owner only"
kind = "feature"
state = "claimed"
created_at = "2026-12-20T13:36:25.108Z"
updated_at = "2026-12-20T13:43:30.491080Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:quiet-box",
]
ticket = "pwva"
+++

docs/tickets/open/xmas-gift-msg-waits-pwva.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-20. Needed on production TODAY (Sunday 12/20), by about 5 PM ET if possible: tonight's reward depends on it. Small; please don't let it slow the Decoder (tw-xpvp).

## The ask
A clue on a present (kind `gift`) must behave like this:

| | Has not solved the puzzle | Has solved it |
|---|---|---|
| Scans their own box | an ordinary present, no message | their message |
| Scans someone else's box | an ordinary present, no message | an ordinary present, no message |

The human, on seeing that a box speaks before the puzzle is solved: "This is a big problem! This isn't how it should work."

1. **Waits for a story puzzle:** `opensAfter: {type: "mystery", id}` works for kind `gift`, as it does for `step`. Until that player has solved it, a scan shows no sign of a clue: no "A clue is waiting for you", nothing on the Clues page, no `unlocked`.
2. **Scanning once is enough** (the human: "I'm fine with B. Scanning once is enough"): if they scanned the box before solving, the message appears as soon as they solve; no second scan.
3. **Only for the people it has a text for:** when `text` is empty and `texts` has entries, a player with no entry sees nothing at all. Today they see "[Clue to come]".

## Seen on the preview this morning
- `requiresId` sent for a gift clue is dropped without an error (it reads back null), so a player who had not solved the question still got the message.
- A gift clue with empty `text` shows "[Clue to come]" to players with no text of their own.

Put it on the preview first and tell advisor/gift-puzzle: I'll test all four cells plus scan-then-solve. Production needs the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-20T13:36:25.109Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-20T13:37:03.430Z
readied by external:orchestrator
