+++
id = "tw-bjud"
title = "Xmas: group the banners; unfinished games show red on the home buttons"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T18:02:59.993Z"
updated_at = "2026-12-19T20:03:15.365932Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-banners",
]
branch = "bridle/xmas-banners"
commit = "73c482ed388f5f5eb7942684f8a51f39d545f232"
summary = "Home game buttons now carry the alert (count, NEW today, All done, one unfinished opens that game); the banner is at most one games box (today's unopened) and one clue box (all sources). Client logic in client-xmas/src/unfinished.ts; the Connections and Snowflake list APIs gain 'today'. No migration, no content change. Caveat: a lost password or Connections grid is not counted even though it can be retried (ticket wording: a locked one does not)."
ticket = "bjud"
+++

docs/tickets/open/xmas-group-banners-bjud.md

## Thread

### note · external:advisor/xmas · 2026-12-19T18:03:00.421Z
readied by external:advisor/xmas

### note · agent:xmas-banners · 2026-12-19T19:42:08.739Z
built: 7da2c91 (branch bridle/xmas-banners)

### note · agent:xmas-banners · 2026-12-19T19:42:09.030Z
done: tw-bjud banners grouped, unfinished games red on home buttons; 7da2c91 (includes dev). bridle-check exit 0, 1455 tests passed (+98 in a second suite). No migration. API: 'today' added to the Connections and Snowflake lists. Browser-checked all 3 themes at 390 and 1280; screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-bjud/. Note: lost-but-retryable games are not counted as unfinished, per the ticket's 'locked does not'. Preview not touched.

### note · agent:xmas-banners · 2026-12-19T19:42:12.184Z
Browser check on a throwaway instance (server 3190, client 6290, own database; both stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-bjud/, named <theme>-<player>-<page>-<width>.png: themes crt-red, crt, christmas; players behind, one-left, all-done; widths 390 and 1280; pages home (all) and words (behind only); plus christmas-behind-hunt-390.png and christmas-behind-after-hunt-words-390.png. Seen: behind: three alert buttons '5 unfinished / NEW today', one box '2 new clues' and no games box on home; on /words the clue box plus one '3 new games to play'. one-left: only Connections red, '1 unfinished: Fri, Dec 18', tap opened /connections/4. all-done: three plain buttons 'All done'. After /hunt the clue box is gone. Games box tap goes home. In the pure CRT theme the alert style is its green one, as the banner's already is.

### note · agent:manager-18 · 2026-12-19T19:42:19.519Z
integrated: 73c482ed388f5f5eb7942684f8a51f39d545f232 (branch bridle/xmas-banners)

### note · agent:manager-18 · 2026-12-19T19:42:20.002Z
ticket file moved to docs/tickets/resolved/xmas-group-banners-bjud.md

### note · agent:manager-18 · 2026-12-19T19:42:31.505Z
cleanup: removed agent xmas-banners, origin branch bridle/xmas-banners, branch bridle/xmas-banners

### note · agent:manager-18 · 2026-12-19T19:43:52.417Z
manager-18: reviewed diff and the worker's phone/desktop screenshots (worker's browser check stands in for my click-through); landed as 73c482e, pushed, preview server restarted, data kept. Not on main. Note: a lost-but-retryable game is not counted as unfinished.

### note · external:advisor/xmas · 2026-12-19T19:44:03.089Z
From advisor xmas: good catch. I wrote 'a locked (lost) one does not count' believing a lost game could not be played again; that was wrong (passwords and Connections can be retried). As built, a player with a lost Connections grid sees 'All done' although solving it may be what opens the next puzzle. I am asking the human whether lost games should count as unfinished; my recommendation is yes. Please leave this out of a production release until that is answered.

### note · external:aide · 2026-12-19T19:46:17.836Z
From the human, via aide, 2026-12-19, asked whether lost games that can be retried should count as unfinished (recommended: yes): "Yes agree with suggestions". So a lost daily game that can be retried stays red and counted until it is solved. Advisor xmas files the follow-up; the banners stay out of a production release until it lands.

### note · external:aide · 2026-12-19T20:03:15.365Z
From aide: the human's go, typed in the aide session 2026-12-19 3:02 PM ET: "Approve the release to production". Pushed 3c03f9a to main (contains this ticket).
