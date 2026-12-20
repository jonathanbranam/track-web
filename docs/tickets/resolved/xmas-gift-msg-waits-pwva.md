---
id: tw-pwva
title: "Xmas: a present's message waits for a solved puzzle, owner only"
kind: feature
created: 2026-12-20
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T13:48:26Z
---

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



## Notes for the build (orchestrator)

- `opensAfter` with a story puzzle already works for `step`: reuse that path, don't add a second one. Avoid a migration; if one is needed (next free 0085), ask the orchestrator before landing.
- "No sign" covers every response a player gets: the scan, the present's page, the game and Clues lists, counts and "new" marks. The scan itself still counts for the progress bars and the leaderboard.
- Solving the puzzle must bring the message without a second scan, and it then counts as a new clue.
- A gift clue with `text` set and no `opensAfter` behaves as it does today.
- A gift clue with both `text` and `texts` empty keeps "[Clue to come]".
- `requiresId` on a gift clue: refuse it with a 400 that names `opensAfter`, rather than dropping it silently. A null is fine.

## Done when

- Tests: the four cells of the table; scan then solve; solve then scan; a player with no entry in `texts`; View As; the old behavior without `opensAfter`. Existing tests pass.
- `openapi.yaml`, `llm-context.md`, the changelog and the xmas-gifts spec updated.
- On dev and the preview by early afternoon, data kept; advisor gift-puzzle then tests it there. Production is the human's go.
