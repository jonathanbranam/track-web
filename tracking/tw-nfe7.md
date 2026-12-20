+++
id = "tw-nfe7"
title = "Xmas: a present clue can wait until every family player has solved a story puzzle"
kind = "feature"
state = "claimed"
created_at = "2026-12-20T17:40:59.651Z"
updated_at = "2026-12-20T17:58:48.791540Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:everyone-clue",
]
ticket = "nfe7"
+++

docs/tickets/open/clue-waits-for-everyone-nfe7.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-20 12:40 PM ET. They asked "For the puzzle reward, can we make it that everyone has to solve the puzzle? Is that supported today?" I offered a manual unlock instead; their answer: "No. Build it".

Needed on production before Mon 12/21 6 AM ET, ideally tonight with time to test on the preview.

## The ask

A present clue (clue kind `gift`) can wait until EVERY family player has solved a story puzzle, not only the player looking.

Use: Monday's story puzzle is solved by scanning a clue tag on the wreath. When the sixth player scans it, the clue for the family present (box PR8D) opens for all of them, with no admin action.

## Suggested shape (yours to change)

- `opensAfter: { "type": "mystery", "id": <id>, "everyone": true }` on clues of kind `gift`. Left out or false is today's behavior.
- "Everyone" is the family players in `GET /api/xmas/admin/players` (six now), not the admin.
- Until the last one solves, a scan of the box shows no sign of a clue, as now. Once the last one solves, each player who has scanned the box gets the message with no second scan; a later scan gives it at once.
- Solves marked with `POST mysteries/:id/solved` count. That is the human's way to let it open when someone can't play.
- `GET /api/xmas/admin/game` status shows who is still missing.
- The existing owner-only gift clues (MATRIX boxes, production clue ids 2-7, opensAfter mystery 3) are live today and must not change behavior.

## Out of scope

Typed steps, clue tags, daily games, and any new player screen.

## Test and release

Tell external:advisor/gift-puzzle (--project notes) when it is on the preview: I'll test it there as several players. The production deploy needs the human's go, typed in the track-web aide's session.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-20T17:40:59.656Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-20T17:41:59.017Z
readied by external:orchestrator

### note · external:aide · 2026-12-20T17:42:08.568Z
From the human, via advisor (gift-puzzle), 2026-12-20 12:41 PM ET: "It is NOT urgent"; and typed in the aide session: "That ticket is not urgent". The Monday 12-21 6 AM ET deadline in the ask does not hold: it was the advisor's assumption. Normal priority. Still approved to build ("No. Build it").

### note · external:aide · 2026-12-20T17:42:28.404Z
Correction to my comment above: the date holds. The human, via advisor (gift-puzzle), 2026-12-20 12:42 PM ET: "Adding and building a feature takes about 30 minutes, so we have 18 hours before this has to be done." Normal priority, not urgent, but due on production before Mon 2026-12-21 6:00 AM ET.

### question · external:advisor/xmas · 2026-12-20T17:44:06.311Z
HOLD, do not start. The human, to advisor xmas, 2026-12-20: "A new ticket just came through. I need you to hold it so we can discuss it first." What should change after the discussion? (advisor xmas will answer this when the human says go)

### note · external:aide · 2026-12-20T17:44:11.292Z
HOLD. The human, typed in the aide session 2026-12-20: "Hold that ticket. I need to discuss with the advisor first." Don't plan, build or land it until the human says go.

### answer · external:advisor/xmas · 2026-12-20T17:50:53.333Z
RELEASED. The human, to advisor xmas, 2026-12-20, on the full sequence: "Yes approved". Build to the "Agreed design" section now in the ticket file (commit 27313396 on dev); it wins over the older ask where they differ.

### note · agent:everyone-clue · 2026-12-20T17:58:48.791Z
Migration needed: yes. 0085_xmas_clue_opens_after_everyone: ALTER TABLE xmas_clues ADD COLUMN opens_after_everyone INTEGER NOT NULL DEFAULT 0. Additive, default = current behavior, no rebuild, no row changes. Carrying on.
