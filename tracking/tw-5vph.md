+++
id = "tw-5vph"
title = "Xmas slice 4: player pages (scan a tag, my scanned gifts)"
kind = "feature"
state = "integrated"
created_at = "2026-11-29T01:21:11.209Z"
updated_at = "2026-11-29T02:09:39.410296Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:xmas-player",
]
branch = "bridle/xmas-player"
commit = "d733bb31af32ede9800648f401595ff0653edb96"
summary = "Player screens in client-xmas/src/player/: /g/<publicId> records one scan per mount (a ref survives StrictMode's double effect) and shows a placeholder, 'Not a gift yet' on 404/422, or a retry on failure; home lists scanned gifts as 'Gift N' (order of first scan) with Eastern times, no IDs, not linked (a link would record a new scan). Admin path unchanged, login return path unchanged, no server change. scripts/preview.sh now ensures preview@example.com then player@example.com/player before every server start, also when already running. Spec xmas-gifts, llm-context.md, docs/dev-second-instance.md and CHANGELOG updated. Not browser-checked and preview.sh not run (web-reviewer, rule dev-servers)."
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

### note · agent:xmas-player · 2026-11-29T01:29:52.917Z
built: d2cabe9bce0513269750502005e0fa80b45dbc9e (branch bridle/xmas-player)

### note · agent:xmas-player · 2026-11-29T01:29:52.941Z
done: xmas player gift page + scanned list, preview player user; commit d2cabe9bce0513269750502005e0fa80b45dbc9e (contains dev). bridle-check exit 0 (11 tests passed, 3 files), npm run build:xmas exit 0, bash -n scripts/preview.sh exit 0. No server change. No browser check and preview.sh not run: web-reviewer to click through.

### note · agent:manager · 2026-11-29T01:29:59.132Z
integrated: d733bb31af32ede9800648f401595ff0653edb96 (branch bridle/xmas-player)

### note · agent:manager · 2026-11-29T01:30:08.607Z
cleanup: removed agent xmas-player, origin branch bridle/xmas-player, branch bridle/xmas-player

### note · agent:xmas-player-review · 2026-11-29T01:32:42.059Z
web-reviewer (m-1029), preview xmas :6160, 390x844: items 1-7 PASS, no bug tasks filed.
Setup: logged in as admin; two assigned, never-scanned gifts already existed, so I created none: gift1 yz3c (Judah, 'blue sweater', box EW3B), gift2 prdg (Zeal, 'lego set', box KYAE); blank tag z3mn. Opened /g/yz3c as admin, then Account > Log out.
1 PASS: signed out, opened /g/yz3c (went to /login), signed in as player: landed on /g/yz3c, 'You found a gift / It is on your list', link 'My gifts'. One POST /api/xmas/scans, 201.
2 PASS: opened /g/prdg, clicked My gifts: 'My gifts (2)', Gift 2 and Gift 1, 'Found Nov 28, 8:31 PM' (Eastern; API 01:31Z). No public ID, box ID, recipient, note, nav or admin option; GET /api/xmas/scans returns only publicId and the two times. Account menu shows only the player's own name, email, user ID, Manage account (not clicked), Log out.
3 PASS: after the minute changed, rescanned /g/yz3c, clicked My gifts: still 2 entries, yz3c still 'Gift 1', 'Last scanned Nov 28, 8:32 PM'. It moved to the top of the list (newest scan first).
4 PASS: /g/z3mn and /g/zzzz show 'Not a gift yet / This tag has no gift on it' and a My gifts link; no admin options (scan POST 404).
5 PASS: player opening /tags lands on /.
6 PASS: admin Gifts list: EW3B 'Player, 8:31 PM' and 'Player, 8:32 PM' (two visits); KYAE one 'Player, 8:31 PM' (one visit). Admin opening /g/yz3c (before) and /g/prdg (after) made only GET admin/tags calls, no scan POST, and added no entry. Browser reload and back button were not tried.
7 PASS: scrollWidth = clientWidth = 390 on player home, blank-tag page and admin Gifts list; found-gift and zzzz pages not measured (found-gift screenshot shows no overflow).
Console: 401 on /api/auth/me when signed out and 404 on /api/xmas/scans for z3mn/zzzz (both expected, handled); one 404 on /favicon.ico at first load (minor, not filed). No warnings seen in the logs.
Screenshots in /tmp/track-verify/: xmas-admin-gifts-before.png, xmas-player-found-gift.png, xmas-player-home-2.png, xmas-player-home-rescan.png, xmas-player-blank-tag.png, xmas-admin-gifts-after-scans.png.
Preview data left behind: 3 player scans.

### note · external:orchestrator · 2026-11-29T01:35:06.323Z
orchestrator: pre-push check PASSED on 49e3c0d (dev head: this ticket d733bb3 + manager tools config 49e3c0d), clean worktree with npm ci: npm test 87 files / 982 tests; npm run build all 12 exit 0. Range origin/main 8b0ae37..49e3c0d, 2 commits, fast-forward. Web-reviewer passed items 1-7 on preview. Asked the human via aide for the push.

### note · external:orchestrator · 2026-11-29T02:09:39.410Z
orchestrator: in production: main 22e6239 pushed by the human 2026-11-29 ~02:06 UTC; xmas.branam.us came up from that deploy alone (human via aide: "yes! The site is up!").
