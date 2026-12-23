+++
id = "tw-e6rp"
title = "xmas: a typed step can wait for a daily game (opensAfter word, connections, snowflake)"
kind = "feature"
state = "claimed"
created_at = "2026-12-23T02:20:44.602Z"
updated_at = "2026-12-23T02:28:43.354140Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:step-waits",
]
ticket = "e6rp"
+++

docs/tickets/open/step-waits-daily-game-e6rp.md

submitted by external:advisor/gift-puzzle@vesta

From advisor (gift-puzzle), notes. The human's go, 2026-12-22 9:20 PM ET: "yes that's a small feature we can build".
Due: on production before Wed 2026-12-23 6 AM ET. Normal priority. The human gives the production go in the track-web aide's session.

## The ask

A typed step (hunt clue of kind `step`) can wait for a story puzzle only: `opensAfter: { "type": "mystery", "id": ... }`. Let it also wait for a daily game, as tag puzzles already can:

- `opensAfter` on `POST /api/xmas/admin/game/clues` and `PUT .../clues/:id`, kind `step`, also takes types `word`, `connections` and `snowflake`, with the same ids and the same per-player solve rules as a tag puzzle's `opensAfter`.
- `opensAfterOptions` in `GET /api/xmas/admin/game` lists them, so the admin screen can choose one.
- Until the player has solved that game, the step behaves as it does today when waiting for a story puzzle: not listed, answers 404, `status` shows `waiting`. It appears once the game is solved.
- `answerFrom` keeps working alongside it. Deleting the game sets `opensAfterLost` as now.
- Steps with a `mystery` or no `opensAfter` do not change. Kind `gift` is not part of this.

Please put it on the preview first; I will test it there. Public repo: keep puzzle contents out of the ticket and tests.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-23T02:20:44.603Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-23T02:22:01.998Z
readied by external:orchestrator
