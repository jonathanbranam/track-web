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
resolved: 2026-12-20T18:08:56Z
---

## Agreed design (the human with advisor xmas, 2026-12-20 afternoon ET)

This section wins wherever the ask below differs, including its "no new player screen" and "each player who has scanned the box".

The human's words:
- "Somehow, the system needs to track who has scanned it and who hasn't. The page should show "clue pending" or "clue not available" until everyone has scanned it, and show the list of people who successfully scanned it."
- "The box ID and info should not be revealed until everyone has scanned the clue"
- "Nobody will read the code or source or network calls" (so no extra work or test for hiding it in network calls)
- "Once the last person scans can there be a banner please for everyone who hasn't viewed the clue? That is perhaps already been buikt"
- On the whole sequence below: "Yes approved"

The sequence (the wreath page is the clue tag's page, `/c/<id>`):

1. Before the puzzle opens, scanning the wreath shows the usual too-early message. That scan does not count.
2. A player scans the wreath: their solve is saved as today. They see "Clue pending", "This clue opens when everyone has scanned it.", who has scanned ("Scanned (1 of 6)" and the names) and who is still to scan. No mention of a box or a present.
3. While that page is open it updates by itself within a few seconds, so new names appear.
4. Scanning box PR8D early looks like scanning any other present, with no hint of a clue, also for a player who has already scanned the wreath.
5. Reopening or rescanning the wreath shows the current list. A player counts once.
6. A solve the admin marks for a player counts, and is shown as scanned. If it is the last one, the clue opens then.
7. On the last solve the wreath page shows every player the clue, with the box ID. Pages still open change to it within a few seconds. No box scan is needed.
8. Everyone who has not viewed the clue gets the existing new-clue banner (`client-xmas/src/words/NewBanner.tsx`), which links to `/hunt`.
   - Today it only checks when the page changes. Make it also check when the player comes back to the site (no timer).
   - Seeing the clue on the wreath page counts as viewing it: no banner for it afterwards.
   - It stays hidden over a daily game, as now.
9. Afterwards the clue is in all six players' clue lists, and scanning the wreath or the box shows it too.

"Everyone" is the family players, not the admin. The MATRIX box clues must behave exactly as they do now.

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
