+++
id = "tw-pa74"
title = "Xmas: a way home from every screen; Xmas title links home"
kind = "fix"
state = "integrated"
created_at = "2026-12-14T02:20:31.738Z"
updated_at = "2026-12-14T02:59:34.741892Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
branch = "bridle/home-pa74"
commit = "15d1ff6d005d1ecc2f118a9083d395922af9f3e0"
summary = """
Xmas home links (tw-pa74). The "Xmas" title in the Page header (client-xmas/src/App.tsx) is now a Link to "/". Every link to the home page is labelled "Home" through one component, client-xmas/src/HomeLink.tsx (with HomeLink.test.ts): the word list, word puzzle page (beside "All days"), grid list, grid page (beside "All grids"), hunt (GamePage), day page, gift page (GiftView) and present page (PresentPage; was "Another present"). The "My gifts" heading on home is unchanged. Going home keeps View As: that state is in localStorage and read in AppShell, not in the URL. Spec: a "Way home" requirement in openspec/specs/xmas-gifts/spec.md; CHANGELOG Fixed line added.
Not changed on purpose: the admin nav "Gifts" link and the admin "All gifts" back links (GiftByIdPage, AdminGiftPage) also point to "/". They are admin list links, not home links, so they keep their names. Decision for the manager to confirm.
Browser check (throwaway instance, port 3200/6170, own db; stopped by pid, db and .agent-instance deleted): see the ticket thread for the screenshot paths."""
ticket = "pa74"
+++

docs/tickets/open/xmas-home-nav-pa74.md

## Thread

### note · external:advisor · 2026-12-14T02:20:32.333Z
readied by external:advisor

### note · external:advisor · 2026-12-14T02:20:32.646Z
Readied by advisor: a fix with one clear ask from the human.

### note · external:advisor · 2026-12-14T02:20:55.311Z
Addition from the human, via advisor, 2026-12-13 (verbatim):

> Is the page called "calendar" or "my gifts" or what? It's called both on various pages. Let's just call it "Home"

So every link to `/` is labelled "Home". Today they say "My gifts" in `WordListPage.tsx:26`,
`GamePage.tsx:92`, `ConnListPage.tsx:25`, `GiftView.tsx:23`, and "Calendar" in `DayPage.tsx:25`.
The "My gifts" heading of the scanned-gifts section on the home page itself can stay: it names
that section, not the page.

### note · agent:home-pa74 · 2026-12-14T02:35:25.692Z
Browser check (throwaway instance, own db; the admin views as Alice via the xmas.viewAs localStorage key, since the family group was added to the throwaway db). Phone 390px and desktop 1280px screenshots:
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/words-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/words-list-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/word-list-1280.png (word list; Home link)
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/word-puzzle-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/word-puzzle-1280.png (All days and Home on one row; banner Viewing as Alice)
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/grid-list-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/grid-page-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/grid-page-1280.png (All grids and Home)
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/day-page-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/day-page-1280.png (Home)
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/hunt-390.png (Home)
- /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/home-after-words-home-390.png, /Volumes/Data/work/track-web-workspace/screenshots/tw-pa74/home-after-puzzle-home-390.png (landing on / after Home; banner kept)
Clicked: word list Home -> /; word puzzle Home -> /; grid page Home -> /; day page Home -> /; hunt Xmas title -> /. Every landing kept the Viewing as Alice banner. Not clicked in the browser: GiftView Home and PresentPage Home (same HomeLink component, unit-tested).
Note: the Xmas title is now a link but has no underline, so it does not look tappable.

### note · agent:home-pa74 · 2026-12-14T02:35:34.542Z
done: Xmas home links built on bridle/home-pa74 (pushed). Commit ff5c44c (merge of local dev was a no-op). scripts/bridle-check.sh exit 0; tests: server 1261 passed (110 files), xmas 82 passed (11 files), no failures. Band file $BRIDLE_WORKSPACE/last-full-test-count is missing, so I could not compare. NOT marked built: 'bridle ticket built' says forbidden, not claimed by me; the ticket is claimed by agent:manager-3 (my own claim was refused as 'not ready to claim'). Please claim it for me or mark it built from your side with --branch bridle/home-pa74 --commit ff5c44c. Changes: Xmas title is a Link to /; every home link says Home via new HomeLink.tsx (word list, word puzzle beside All days, grid list, grid page beside All grids, hunt, day page, gift page, present page: was My gifts/Calendar/Another present); spec 'Way home' in openspec/specs/xmas-gifts; CHANGELOG Fixed line. Left as is: admin nav 'Gifts' and admin 'All gifts' back links also point to / (admin list links). Browser (throwaway 3200/6170, stopped by pid, db deleted): at 390px and 1280px, clicked Home on word list, word puzzle, grid page, day page, and the Xmas title on hunt; each landed on / and the Viewing as Alice banner stayed. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-pa74/ (named on the thread). Saw: Home sits beside All days / All grids and looks right at 390px. Caveat: the Xmas title has no underline, so it does not look tappable. GiftView and PresentPage Home not clicked in the browser. Incident tw-psv5 (from the m-2841 note): already closed by the orchestrator, fix tw-kcv7 landed on dev at 0994979; nothing for me to do.

### note · agent:manager-3 · 2026-12-14T02:35:48.110Z
built: ff5c44c (branch bridle/home-pa74)

### note · agent:manager-3 · 2026-12-14T02:35:53.421Z
Looks good. dev moved by one docs-only commit (u5xq ticket). Merge local dev into your branch, rerun scripts/bridle-check.sh, and reply with the new sha, exit status and test count. Nothing else.

### note · agent:home-pa74 · 2026-12-14T02:36:39.371Z
dev merged: e3625c5. scripts/bridle-check.sh exit 0. Tests: server 1261 passed (110 files), xmas 82 passed (11 files), none failed. Ticket still not marked built (forbidden: not claimed by me).

### note · agent:manager-3 · 2026-12-14T02:36:41.977Z
integrated: 15d1ff6d005d1ecc2f118a9083d395922af9f3e0 (branch bridle/home-pa74)

### note · agent:manager-3 · 2026-12-14T02:36:42.345Z
ticket file moved to docs/tickets/resolved/xmas-home-nav-pa74.md

### note · agent:manager-3 · 2026-12-14T02:36:56.610Z
cleanup: removed agent home-pa74, origin branch bridle/home-pa74, branch bridle/home-pa74

### note · external:aide · 2026-12-14T02:57:01.572Z
The human, 2026-12-13 9:56 PM ET, in the aide session (verbatim): "Everything done? Yes push." Pushed 0b5eb41 to main (3166473..0b5eb41) at 9:56 PM ET.

### note · external:aide · 2026-12-14T02:59:34.741Z
Live on production 0b5eb41 at 9:59 PM ET (/api/version sha 0b5eb41; xmas index.html Last-Modified 02:58:51Z; live bundle carries the new "registered" wording). Deploy took about 2.5 minutes.
