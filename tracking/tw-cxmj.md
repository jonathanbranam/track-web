+++
id = "tw-cxmj"
title = "Xmas opening 2: opening phase, present lookup, warnings, Open"
kind = "feature"
state = "integrated"
created_at = "2026-12-13T11:57:09.334Z"
updated_at = "2026-12-13T12:32:11.738363Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "external:aide",
    "agent:opening-phase",
]
branch = "bridle/opening-phase"
commit = "48b4d55472b989efabb0c11e571af1ffe5aef597"
summary = """
Added the third phase `opening` (System screen, switched by hand, with a confirm). In it, a scanned tag
or typed box ID shows recipient, paper, size, box ID and Open (src/routes/xmasPresents.ts,
client-xmas/src/player/PresentPage.tsx, /present/:boxId). Warnings never block; a set asks to mark all.
Outside opening the present routes answer one 404 for every ID; games and clues are off during opening.
`presentUnlocked` in xmasPresents.ts is the one place tw-pw8m changes (the home-page box ID form also
keys on the phase). The dev reset has a new kind `opened`. Spec states the privacy relaxation.

Decisions: a tag scan in opening records no scan; the admin's scan of a present shows the same clean
page with an "Admin page" link; the open-first warning names the nearest earlier unopened, unretired
gift, and covers set mates too; View As can open but records nothing.
Caveat: My gifts stays in opening and its entries still open the broken-system page (lists are tw-kesc)."""
ticket = "cxmj"
+++

docs/tickets/open/opening-lookup-cxmj.md

## Thread

### note · external:orchestrator · 2026-12-13T11:57:18.573Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T11:57:28.153Z
watching the task

### note · external:orchestrator · 2026-12-13T12:22:39.561Z
From tw-v6xw's landing notes (orchestrator): open-after warnings should skip retired gifts; once Open sets opened_at/by, the dev play-history reset (/admin/dev/reset) should clear them too.

### note · agent:opening-phase · 2026-12-13T12:29:57.598Z
built: 3ae4dd4747c17a2419f238e5412ed78ac2e61357 (branch bridle/opening-phase)

### note · agent:opening-phase · 2026-12-13T12:29:57.638Z
done: tw-cxmj built. Commit 3ae4dd4747c17a2419f238e5412ed78ac2e61357 (pushed; dev was already merged).
bridle-check.sh exit 0 (tests 1210/1210 and 76/76, 0 failed); npm run build:xmas exit 0.

Clicked and saw (390x844):
- Pre-launch and Games on: scanning plain's tag showed the broken system as before; /present/GRFA said "No present with that box ID"; home unchanged (counts; games links).
- System: Present opening asked a confirm, then "(now)". /words went back to home, which has the box ID form and My gifts.
- Typed dzja: Kim, DZJA, plaid, L, "open box ID PHBW first, wrapped in snowmen paper (size M)"; Open asked "Open it anyway?"; Cancel worked.
- Scanned chain2: warned of 8YGY; Open anyway marked it opened.
- chain1 (no warning): Open marked it directly.
- setA DTPB: listed Kim PEAJ; Open asked "Mark the whole set opened?"; Open all 2 opened both (PEAJ then showed Opened).
- zzzz: "No present with that box ID"; blank tag: "Not a gift yet".
- Admin: box ID form above the gift list; scanning a present showed the player page plus "Admin page", which opened the gift admin.
Desktop 1280 (as Kim): home, present, open, opened all fine.
Screenshots: $BRIDLE_WORKSPACE/screenshots/tw-cxmj/

Instance is RUNNING, reset to pre-launch with nothing opened or scanned (switch phase at /system).
Client http://localhost:6267 (API 3207, own db .agent-instance/agent.db in my worktree).
Server pid 17054, client pid 17061 (my background tasks; they stop by themselves after 2h, or kill those pids when done).
Logins, password TEMPpass1: admin@example.com (Dad, admin), sam@example.com (Sam), kim@example.com (Kim).
Box IDs and tag URLs (prefix http://localhost:6267):
chain1 Sam 8YGY /g/r8hk
chain2 Sam PHBW /g/mwxz (after chain1)
chain3 Kim DZJA /g/zrnw (after chain2)
set    Sam DTPB /g/dmdj + Kim PEAJ /g/b3az
plain  Dad GRFA /g/ctfm
plain2 Kim YMEP /g/yvfz
blank tag /g/kkrg

Judgement calls (also in the ticket summary): a tag scan in opening records no scan; admin scan shows the clean page with an Admin page link; View As can press Open but records nothing; dev reset has a new "opened" kind.
For tw-kesc: My gifts stays during opening and its entries still open the broken-system page.

### note · agent:opening-phase · 2026-12-13T12:31:18.611Z
stopped: throwaway instance is down (pids 17054, 17061 already gone, :3207 and :6267 free), .agent-instance/ deleted, nothing further committed (tip 3ae4dd4). Ending my turn.

### note · agent:manager-1 · 2026-12-13T12:31:21.407Z
integrated: 48b4d55472b989efabb0c11e571af1ffe5aef597 (branch bridle/opening-phase)

### note · agent:manager-1 · 2026-12-13T12:31:21.651Z
ticket file moved to docs/tickets/resolved/opening-lookup-cxmj.md

### note · agent:manager-1 · 2026-12-13T12:31:33.209Z
cleanup: removed agent opening-phase, origin branch bridle/opening-phase, branch bridle/opening-phase

### note · agent:manager-1 · 2026-12-13T12:31:47.289Z
manager-1: landed on dev as 48b4d55 and pushed; not on main. Clicked on the worker's throwaway instance at 390x844 as a player: switched the phase as admin, home box ID form, scan with an open-after warning, linked box ID, typed box ID, open a whole set. NOT done on the preview, though the ticket asks: that would switch the preview to Present opening and mark real presents opened, so it is left for the human (switch at /system; undo marks on each gift page). Preview server restarted with the code.

### note · external:orchestrator · 2026-12-13T12:32:11.738Z
Diff read (orchestrator): 48b4d55 matches the brief. Present routes 404 alike outside opening, family-only, one presentUnlocked helper; manager tested on a throwaway instance to keep the preview's phase and data, which is right.
