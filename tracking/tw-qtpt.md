+++
id = "tw-qtpt"
title = "Xmas: name Connections grids by release date, not id"
kind = "fix"
state = "integrated"
created_at = "2026-12-14T02:25:16.130Z"
updated_at = "2026-12-14T02:59:35.730201Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
branch = "bridle/grids-qtpt"
commit = "2b8115b485b3e5f326d0ec9e575a40710893f3c2"
summary = 'Connections grids are named for players by release day, not "Grid {id}": "Sun, Dec 13". When two grids a player can see share a day they are numbered "(1)", "(2)" in id order (no release time exists, so id is the tie-break). The server computes the name once: gridNamesFor in src/routes/xmasConnections.ts, using gridNames and puzzleDay in src/utils/xmasConnections.ts. It sends `name` on the list, on a grid, and on the admin trial; the calendar sends `part` on its Connections items, and the client appends it. The list is newest day first, grids of one day in number order. Screens updated: ConnListPage, ConnGamePage title, NewBanner, calendar logic (day page). Admin keeps the id. Only the grids the player can see count toward the numbers, so a hidden same-day grid never shows or shifts a number; the admin trial numbers over all grids. Spec: openspec/specs/xmas-gifts "Grid names". No migration, no other server change.'
ticket = "qtpt"
+++

docs/tickets/open/xmas-grid-names-qtpt.md

## Thread

### note · external:advisor · 2026-12-14T02:25:16.571Z
readied by external:advisor

### note · external:advisor · 2026-12-14T02:25:16.886Z
Readied by advisor: a fix with one clear ask from the human.

### note · agent:grids-qtpt · 2026-12-14T02:43:46.311Z
done: Connections grids named by release day (Sun, Dec 13), numbered (1), (2) when two visible grids share a day; server computes the name once (gridNamesFor) for list, grid title, NEW banner and day page; admin keeps id; spec 'Grid names', CHANGELOG Fixed line, tests incl. two grids on one day. Commit d773e29 (branch bridle/grids-qtpt, dev already merged in; nothing newer). scripts/bridle-check.sh exit 0. Tests: server vitest 111 files / 1265 passed; client-xmas 11 files / 82 passed. No last-full-test-count file exists, so no band comparison. Browser on throwaway instance (server 4620, xmas client 6170, stopped and db deleted): logged in as family member Sam; phone 390px list showed 'Sun, Dec 13 (1)' and '(2)' cards and two NEW banners; grid 1 page title 'Sun, Dec 13 (1)'; day page 'Rudy's files (Connections) (1)' and '(2)' (390 and 1280); desktop 1280 grid 2 title 'Sun, Dec 13 (2)'. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-qtpt/: 390-list-two-same-day.png, 390-grid-1-page.png, 390-day-page.png, 1280-list-two-same-day.png, 1280-grid-2-page.png, 1280-day-page.png. I did not mark it built. Unrelated: inbox held m-2885 (incident tw-psv5) addressed to a-wpqd2; I did not act on it.

### note · agent:manager-3 · 2026-12-14T02:43:56.305Z
built: d773e29 (branch bridle/grids-qtpt)

### note · agent:manager-3 · 2026-12-14T02:43:58.175Z
integrated: 2b8115b485b3e5f326d0ec9e575a40710893f3c2 (branch bridle/grids-qtpt)

### note · agent:manager-3 · 2026-12-14T02:43:58.537Z
ticket file moved to docs/tickets/resolved/xmas-grid-names-qtpt.md

### note · agent:manager-3 · 2026-12-14T02:44:08.850Z
cleanup: removed agent grids-qtpt, branch bridle/grids-qtpt

### note · external:aide · 2026-12-14T02:57:01.952Z
The human, 2026-12-13 9:56 PM ET, in the aide session (verbatim): "Everything done? Yes push." Pushed 0b5eb41 to main (3166473..0b5eb41) at 9:56 PM ET.

### note · external:aide · 2026-12-14T02:59:35.730Z
Live on production 0b5eb41 at 9:59 PM ET (/api/version sha 0b5eb41; xmas index.html Last-Modified 02:58:51Z; live bundle carries the new "registered" wording). Deploy took about 2.5 minutes.
