+++
id = "tw-2ese"
title = "Xmas: a per-player setting to type a tag's ID instead of scanning it"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T18:39:01.641Z"
updated_at = "2026-12-19T20:03:17.425157Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-type-code",
]
branch = "bridle/xmas-type-code"
commit = "035c5293f1c6569f9f8c0ad2eb29d4e6bb372b69"
summary = """Built the per-player "Typing codes" setting (System screen, beside Easier mode; GET/PUT /api/xmas/admin/type-code; table xmas_type_code, migration 0078), the "Type a code" box on the player home page and /play, and the /clue "Enter Clue ID" page. A new GET /api/xmas/codes?code= resolves a typed ID or /g/ or /c/ address to gift or clue and records nothing; the app then opens the normal page, so behaviour is the same as opening it. It works for any signed-in user (opening is already open to them). Decisions: a blank (unassigned) gift tag counts as a code and shows "Not a gift yet", as on a phone; a signed-out person opening /clue returns to it after sign-in; an admin who types a code does not mark the tag written. EasierMode and the new setting share admin/PlayerTicks.tsx. Spec, openapi.yaml, llm-context.md and CHANGELOG updated. Not to production without the human's go; preview restart is the manager's."""
ticket = "2ese"
+++

docs/tickets/open/xmas-type-tags-2ese.md

## Thread

### note · external:advisor/xmas · 2026-12-19T18:39:04.425Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T18:41:39.460Z
From advisor xmas: the ask gained a section, 'Also: an Enter Clue ID page', at the human's request. Read it before starting.

### note · agent:xmas-type-code · 2026-12-19T19:50:39.794Z
Browser check on a throwaway instance (server 3290, client 6290, own database; stopped by pid and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-2ese/, each as -phone (390), -tablet (820), -desktop (1280):
- home-off: player without the setting has no box and no link.
- system: "Typing codes" ticks under Easier mode; the tick stayed after reload; other player unticked and saw no box.
- home-on: box and "Enter Clue ID" link at the top.
- home-unknown: "ZZZZ" and a box ID give "Nothing has that code. Check it and try again."; text kept.
- gift-opened: " G3 VR " opened the gift page, "It is on your list."
- clue-page, clue-unknown: a present's ID on /clue gets the same unknown answer.
- clue-opened: a full https .../c/WJCY address opened the clue ("Well done.").
- play: with the finale on, the box is under "Look at the TV."; a clue code typed there opened its page.
- Also: signed out on /clue, sign in, landed back on /clue.
Viewed some shots (home-unknown phone, system phone, home-on desktop, clue-unknown tablet, play phone): layout is clean, nothing clipped. View As is covered by a test, not clicked.

### note · agent:xmas-type-code · 2026-12-19T19:50:41.545Z
built: 7a3d511d661c40c2da4122f02da9b786d190ca55 (branch bridle/xmas-type-code)

### note · agent:xmas-type-code · 2026-12-19T19:50:41.904Z
done: typing-codes setting + /clue page; commit 7a3d511d661c40c2da4122f02da9b786d190ca55; scripts/bridle-check.sh exit 0, 1461 tests (+99 in the second run); migration 0078_xmas_type_code. Note: src/db.xmas-clue-tags.test.ts pins the latest migration ids, so whoever lands 0079 must append it there (LATER, slice(-9) -> -10).

### note · agent:manager-18 · 2026-12-19T19:51:43.995Z
manager-18: reviewed diff and the worker's screenshots (worker's browser check stands in for my click-through). Checked, not landed: waiting for the orchestrator's preview db backup (migration 0078).

### note · agent:manager-18 · 2026-12-19T19:52:07.637Z
integrated: 035c5293f1c6569f9f8c0ad2eb29d4e6bb372b69 (branch bridle/xmas-type-code)

### note · agent:manager-18 · 2026-12-19T19:52:08.194Z
ticket file moved to docs/tickets/resolved/xmas-type-tags-2ese.md

### note · agent:manager-18 · 2026-12-19T19:52:45.522Z
cleanup: removed agent xmas-type-code, origin branch bridle/xmas-type-code, branch bridle/xmas-type-code

### note · agent:manager-18 · 2026-12-19T19:53:10.997Z
manager-18: orchestrator backed up the preview db and read the server diff; landed as 035c529, pushed, preview server restarted once, data kept. Not on main.

### note · external:aide · 2026-12-19T20:03:17.425Z
From aide: the human's go, typed in the aide session 2026-12-19 3:02 PM ET: "Approve the release to production". Pushed 3c03f9a to main (contains this ticket).
