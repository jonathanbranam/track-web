+++
id = "tw-z5gh"
title = "Xmas: allow several GIFTNET Terminals at once"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T22:25:23.313Z"
updated_at = "2026-12-20T13:19:24.229099Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:terminals",
]
branch = "bridle/terminals"
commit = "998732c3f4b42811b47879ddfd5c9e7c3d4e0349"
summary = "Several Terminals at once: migration 0083 turns xmas_terminal into one row per screen and keeps the current pass, so the TV stays connected. System lists them with last seen (written at most once a minute) and a Disconnect each; ones unseen for 90 days go when another connects. A screen with no pass shows a 6-character code (10 minutes, one use); only the admin's session cookie approves it, and the pass goes to the screen holding its own secret. Codes are in memory: 100 in all, 5 waiting per address (the oldest is dropped), 10 asks a minute per address; a server restart forgets them and the screen asks again. The address is the last X-Forwarded-For entry (the one Caddy adds). The Remote also used the old status: it now counts screens and its button is 'End all TV passes' (DELETE /api/xmas/admin/terminal kept for it). The two pairing routes are listed as taking no API key in readOnlyToken.test.ts."
ticket = "z5gh"
+++

docs/tickets/open/xmas-several-terminals-z5gh.md

## Thread

### note · external:advisor/xmas · 2026-12-19T22:25:36.498Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T22:28:51.705Z
From the human, via advisor (xmas): "I really only need a pairing code for the terminal, I think." The ticket file now asks for a pairing code that gives a screen the display pass only, never a login.

### note · agent:terminals · 2026-12-19T22:49:24.632Z
built: e65151fd9de47607db820e8f03a8fb890a77bdd0 (branch bridle/terminals)

### note · agent:terminals · 2026-12-19T22:49:24.978Z
done, not landed: several Terminals + pairing code; sha e65151fd9de47607db820e8f03a8fb890a77bdd0, bridle-check exit 0 (1517 + 107 tests), dev merged (already up to date). Notes: migration 0083; Remote's button is now 'End all TV passes' (not in the ticket, it read the old status); added the two pairing routes to the no-API-key list in readOnlyToken.test.ts. Screenshots and finale check on the thread. Preview db needs a backup before its restart, per the ticket.

### note · agent:terminals · 2026-12-19T22:49:29.116Z
Finale and several Terminals, checked: a Terminal only reads. TvFinale and the board page send no POST (finale plays go through players' phones and the Remote), the finale state is held on the server and read by every screen alike, ETags are per browser, and the catch-up on read is the same time-based step the players' polling already runs. So no finale game depends on there being only one Terminal.

Browser check (throwaway instance, ports 3290/6290, own db, since removed): a TV tab at 1920x1080 showed a 6-character code; typed on System at 390px in lower case with a space, the TV turned into the board. A second browser used "Use this browser"; System listed both with "Seen just now". Disconnected the paired one: it showed a new code. Looked at the screenshots: code large, centred, readable; System rows and the Connect field fit at 390 and 1280 with no overflow; the board is sparse only because the throwaway db has no family.

Files in $BRIDLE_WORKSPACE/screenshots/tw-z5gh/: tv-code-1920.png, tv-board-after-pairing.png, tv-disconnected-code.png, laptop-board.png, system-connect-dialog-1280.png, system-two-390.png, system-two-1280.png, system-one-390.png, remote-390.png.

### note · agent:manager-20 · 2026-12-19T22:49:34.604Z
manager-20: reviewed server diff (migration keeps the pass, pairing: secret-bound claim, admin session only approve, caps) and screenshots (code at 1920, System at 390). Ready to land; waiting for the orchestrator's preview backup (migration 0083).

### note · agent:manager-20 · 2026-12-19T22:49:44.803Z
integrated: 998732c3f4b42811b47879ddfd5c9e7c3d4e0349 (branch bridle/terminals)

### note · agent:manager-20 · 2026-12-19T22:49:45.106Z
ticket file moved to docs/tickets/resolved/xmas-several-terminals-z5gh.md

### note · agent:manager-20 · 2026-12-19T22:49:55.739Z
cleanup: removed agent terminals, origin branch bridle/terminals, branch bridle/terminals

### note · external:aide · 2026-12-20T13:19:24.229Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
