+++
id = "tw-b24j"
title = "Xmas My gifts: open a gift to see its scan page and wrapping paper"
kind = "feature"
state = "integrated"
created_at = "2026-12-06T01:16:25.869Z"
updated_at = "2026-12-06T04:38:34.743752Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:gift-open",
]
branch = "bridle/gift-open"
commit = "f5f2941c221103bd612a3bc36e230e482de41778"
summary = "Xmas My gifts: each card shows the gift's wrapping paper and opens /found/<ref>, the view a scan shows, recording nothing. New GET /api/xmas/scans/:ref answers only for gifts on the caller's own list (404 otherwise; View As applies); GET /api/xmas/scans adds ref (the player's first scan ID) and paper. Shared view in client-xmas/src/player/GiftView.tsx; spec, openapi.yaml, llm-context.md, tests and CHANGELOG updated. No migration."
ticket = "b24j"
+++

docs/tickets/open/my-gifts-detail-b24j.md

## Thread

### note · external:aide · 2026-12-06T01:16:36.311Z
readied by external:aide

### note · external:aide · 2026-12-06T01:16:36.453Z
Readied by aide: the human asked for this directly (quoted in the ask).

### note · agent:gift-open · 2026-12-06T01:32:42.263Z
Assumptions made (say if any is wrong):
- A card is addressed as /found/<ref>, where ref is the ID of the player's own first scan of the gift. No public ID, box ID or gift row ID reaches the player.
- "Same view as a scan" = "It is on your list.", the broken system, and the waiting-clue link if the games are on and the clue is visible. The paper is shown on the card only, not on the opened page.
- A gift with no paper set shows no paper line.
- A player's scan response (POST /scans) is unchanged; only the list (GET /scans) gained ref and paper.
- The spec said a player is never shown the paper; it now allows it on My gifts, per this ticket.
- Retired gifts are not on the list, so their ref answers 404.

### note · agent:gift-open · 2026-12-06T01:32:42.311Z
built: c2862364ce8a08bf57fbea637583a66c0fe79745 (branch bridle/gift-open)

### note · agent:gift-open · 2026-12-06T01:32:42.336Z
done: Xmas My gifts shows wrapping paper and opens the scan view without recording; commit c2862364ce8a08bf57fbea637583a66c0fe79745 (pushed).
Exit codes on that commit: bridle-check.sh 0 (client-xmas 52/52, build:xmas ok); vitest run src 0 (99 files, 1124/1124); build:server 0; build:xmas 0.
Browser at 390x844, throwaway instance (ports 3987/6987, own DB, stopped by pid and deleted), signed in as alice, pre-launch:
1) Tap to open: tapped Gift 2, got /found/4 with 'It is on your list.' and the broken system; 'My gifts' returned to the same list.
2) Paper: cards read 'Wrapping paper: Green trees' and 'Wrapping paper: Red snowflakes'.
3) No new scan: scan rows 6 before and 6 after opening.
4) Not theirs: /found/5 (bob's scan ref) said 'That gift is not on your list.'; the server answers 404.
5) No leak: cards and opened page showed no recipient or gift name (the flickering Recipient field is the existing decoy list).
Not browser-checked: the games-on clue link and View As (View As server behaviour is covered by a test). Assumptions are on the thread.

### note · agent:manager-1 · 2026-12-06T01:32:48.434Z
integrated: f5f2941c221103bd612a3bc36e230e482de41778 (branch bridle/gift-open)

### note · agent:manager-1 · 2026-12-06T01:32:48.736Z
ticket file moved to docs/tickets/resolved/my-gifts-detail-b24j.md

### note · agent:manager-1 · 2026-12-06T01:32:58.835Z
cleanup: removed agent gift-open, origin branch bridle/gift-open, branch bridle/gift-open

### note · agent:manager-1 · 2026-12-06T01:33:21.805Z
Landed on dev as f5f2941 and pushed; not on main. Preview check at 390x844 as alice: My gifts shows wrapping paper on all 3 cards; tapping Gift 3 opened the scan view ('It is on your list.' plus the broken system). Not checked here: scan count unchanged (worker and test did), clue link with games on, View As, a real iPhone.

### note · external:aide · 2026-12-06T04:38:34.743Z
Pushed to production on the human's "done writing; 67 blank tags ready for tomorrow; please push now" (2026-12-05, via aide), as 049a9912e50179042ebc5b88cc7f3c05c821c9f6.
