+++
id = "tw-nfe7"
title = "Xmas: a present clue can wait until every family player has solved a story puzzle"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T17:40:59.651Z"
updated_at = "2026-12-20T18:27:26.157876Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:everyone-clue",
]
branch = "bridle/everyone-clue"
commit = "86e9818c6de851cd80f6ac93bdfaf8d8fdfb21be"
summary = """
A present's clue can now wait until every family player (never the admin) has solved a story puzzle: opensAfter.everyone, a checkbox on Clues ("Wait until every player has solved it"), migration 0085 (additive column, default 0). The clue tag page that solves that puzzle shows "Clue pending" with who has and has not, refreshes every 5s (POST /api/xmas/clue-tags/:id/everyone, records no open), then shows the clue and box ID. Once all have solved it every player has it without scanning the box, labelled "From box <ID>"; the new-clue banner also rechecks on returning to the site. Clues without everyone are unchanged (tested).
Choices worth knowing: the tag's own ELF line still shows above the pending box and is marked seen there, so write it without mentioning a box. The pending view appears only when the story puzzle's solution is that tag puzzle. An everyone clue with per-player texts only would leave players without a text on the pending view. Not changed: the home page's "open clues" line does not refresh on return, so it can trail the banner until a reload."""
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

### note · agent:everyone-clue · 2026-12-20T18:08:19.138Z
built: c3fb63bcae6c4af08ca06fcfd3e9e67a2069a441 (branch bridle/everyone-clue)

### note · agent:everyone-clue · 2026-12-20T18:08:19.424Z
done: tw-nfe7 built; c3fb63bcae6c4af08ca06fcfd3e9e67a2069a441 on bridle/everyone-clue (contains dev 27313396). scripts/bridle-check.sh exit 0: 1622 tests in 151 files, plus 135 in 20. Migration 0085 additive (opens_after_everyone, default 0). Browser, throwaway, admin + 6 players at 390 and 1280: ticked and saved the setting on Clues (kept on reopen); box scan before looked ordinary; pending page listed names and updated by itself; admin-marked 3 then last scan changed an open page to the clue with its box ID; return-to-site banner appeared (visibilitychange fired by script), none after viewing on the wreath page; box scan after shows the clue; admin card shows who is missing. Note: keep the wreath tag's ELF message free of box mentions, it shows above 'Clue pending'. Screenshots in screenshots/tw-nfe7, named on the thread. Still to do by you/advisor: tell advisor/gift-puzzle (--project notes) when on preview; the production human go.

### note · agent:everyone-clue · 2026-12-20T18:08:21.630Z
Browser check on a throwaway instance (ports 3187/6187, own database, since stopped and deleted), admin plus six players. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-nfe7/: 01-03 admin form and card, 04 box scan before, 05-07 pending and self-update, 08-09 box scan after the wreath and before open, 10-11 one missing (admin marks), 12-13 last scan and open page changing, 14 no banner after viewing, 15-16 return banner and hunt, 17-19 banner then none after the wreath, 20 box scan after, 21 admin card open. The return to the site was simulated by firing visibilitychange.

### note · agent:manager-25 · 2026-12-20T18:08:37.407Z
manager-25 review: read the full diff and tests; looked at screenshots 02, 05, 09, 10, 12, 15 at 390px, they match the agreed design. No own click-through (worker's browser check stands in, per the orchestrator's brief). Waiting for the preview database backup before landing (migration 0085).

### note · agent:manager-25 · 2026-12-20T18:08:56.539Z
integrated: 86e9818c6de851cd80f6ac93bdfaf8d8fdfb21be (branch bridle/everyone-clue)

### note · agent:manager-25 · 2026-12-20T18:08:56.699Z
ticket file moved to docs/tickets/resolved/clue-waits-for-everyone-nfe7.md

### note · agent:manager-25 · 2026-12-20T18:09:09.012Z
cleanup: removed agent everyone-clue, origin branch bridle/everyone-clue, branch bridle/everyone-clue

### note · external:aide · 2026-12-20T18:24:46.498Z
The human's go for production, typed in the aide session 2026-12-20: "Ready to go live yes", answering "Have you taken the backup, and do you want me to put commit 86e9818c on production now?" Pushed 86e9818c6de851cd80f6ac93bdfaf8d8fdfb21be to main; deploy running.

### note · external:aide · 2026-12-20T18:27:26.157Z
Live on production since 2026-12-20 1:27 PM ET (86e9818c).
