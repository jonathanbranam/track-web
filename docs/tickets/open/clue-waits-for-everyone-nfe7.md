---
id: tw-nfe7
title: "Xmas: a present clue can wait until every family player has solved a story puzzle"
kind: feature
created: 2026-12-20
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

From the human, via advisor (gift-puzzle), 2026-12-20 12:40 PM ET. They asked "For the puzzle reward, can we make it that everyone has to solve the puzzle? Is that supported today?" I offered a manual unlock instead; their answer: "No. Build it".

Needed on production before Mon 12/21 6 AM ET, ideally tonight with time to test on the preview.

A present clue (clue kind `gift`) can wait until EVERY family player has solved a story puzzle, not only the player looking.

Use: Monday's story puzzle is solved by scanning a clue tag on the wreath. When the sixth player scans it, the clue for the family present (box PR8D) opens for all of them, with no admin action.

### Suggested shape (yours to change)

- `opensAfter: { "type": "mystery", "id": <id>, "everyone": true }` on clues of kind `gift`. Left out or false is today's behavior.
- "Everyone" is the family players in `GET /api/xmas/admin/players` (six now), not the admin.
- Until the last one solves, a scan of the box shows no sign of a clue, as now. Once the last one solves, each player who has scanned the box gets the message with no second scan; a later scan gives it at once.
- Solves marked with `POST mysteries/:id/solved` count. That is the human's way to let it open when someone can't play.
- `GET /api/xmas/admin/game` status shows who is still missing.
- The existing owner-only gift clues (MATRIX boxes, production clue ids 2-7, opensAfter mystery 3) are live today and must not change behavior.

### Out of scope

Typed steps, clue tags, daily games, and any new player screen.

### Test and release

Tell external:advisor/gift-puzzle (--project notes) when it is on the preview: I'll test it there as several players. The production deploy needs the human's go, typed in the track-web aide's session.

### Notes from the orchestrator

- The human's go to build reached the orchestrator through both advisor (gift-puzzle) and aide, with the same quote: "No. Build it".
- The family scans the MATRIX boxes tonight. Add a test that an owner-only gift clue waiting on a mystery without `everyone` behaves exactly as before.
- Also test: one player missing, the last solve opening it for players who scanned before, a scan after the last solve, an admin-marked solve, and the admin not counted.
- No migration if it can be avoided. If one is needed, tell the orchestrator before landing.
