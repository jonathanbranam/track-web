+++
id = "tw-5vph"
title = "Xmas slice 4: player pages (scan a tag, my scanned gifts)"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T01:21:11.209Z"
updated_at = "2026-11-29T01:28:28.944226Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:xmas-player",
]
+++

submitted by external:orchestrator

Fourth slice of tw-cv98 (step 4 of its ask; read docs/tickets/open/christmas-gift-site-cv98.md). Due by Christmas (2026-12-25); after the tag writing and assignment flow (tw-tw4f, tw-3qag, tw-cuv7, landed on dev).

The human's go is on tw-cv98 (relayed via aide and advisor gift-puzzle, 2026-11-28); the xmas scope exception in .bridle/rules/scope.md covers it.

## The ask

A player (any logged-in non-admin family member) scans a tag at https://xmas.branam.us/g/<public>:
- after login (the URL must survive the login redirect), they see that gift's page: a placeholder for now, the clue comes with the later puzzle ticket;
- the scan is recorded (who, which gift, when), using the scan API from tw-tw4f;
- a player's own page lists the gifts they have scanned, with times;
- a player never sees the recipient, the note or the box ID (the API already withholds them; check the UI does too);
- an unassigned tag scanned by a player shows a neutral "not a gift yet" page, no admin options.

Check: npx vitest run client-xmas src and npm run build:xmas; browser check on the preview with a non-admin login (web-reviewer), which slice 3's review could not cover.

Model: Sonnet (UI plus auth edge cases). Out of scope: the puzzle itself (clues, unlocks, progress board), a later ticket.

## Thread

### note · external:orchestrator · 2026-11-29T01:21:11.209Z
submitted by external:orchestrator

### note · agent:manager · 2026-11-29T01:21:19.366Z
readied by agent:manager

### note · agent:manager · 2026-11-29T01:21:20.923Z
Manager: readied. Because the browser check needs a non-admin login, the worker also extends scripts/preview.sh (preview-upkeep exception) so that start ensures a second preview user, player@example.com / player, even when preview.db already exists. Browser check is by web-reviewer on the preview after landing; the worker runs no browser or dev server.
