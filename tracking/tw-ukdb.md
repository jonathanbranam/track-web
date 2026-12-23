+++
id = "tw-ukdb"
title = "Finale: hide the other banners on players' phones while it is on"
kind = "fix"
state = "integrated"
created_at = "2026-12-23T14:58:29.841Z"
updated_at = "2026-12-23T17:37:08.958223Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:ukdb-banners",
]
branch = "bridle/ukdb-banners"
commit = "a6088c2a"
summary = """
While the finale is on, a player (and View As) gets only "The finale is on! Tap to play."; no NewBanner box on any page, none at all on /play. PlayBanner and Banner in client-xmas/src/App.tsx are now one component with the 10 s phase poll; the rule is in client-xmas/src/finale/banners.ts, with tests. Spec xmas-gifts and CHANGELOG updated. Commit c30df5d134f58089eec01302557a2ecec54524bf on bridle/ukdb-banners.

Caveats: players' banners now wait for the first phase answer (if that request fails they show as before). The admin's own phone keeps its banners, except on /play. The home page's "Your presents to open" list is not a banner box and stays.

Checked in a browser at 390px and 1280px (own instance, 3179/6179): present banner with the finale off; only the finale banner within the poll once on (home, /words); no banner ever seen on /play, both by tapping through and by fresh load; present banner back once off. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-ukdb/ ({390,1280}-{home-off,home-on,play-on,words-on,words-off}.png). Check: exit 0; 1777 and 183 tests passed.

Left behind: the throwaway database, cookie jar and logs in wt/ukdb-banners/.agent-instance/ (gitignored). My command that included the rm was refused by the permission system, so I did not delete them. Processes are stopped."""
ticket = "ukdb"
+++

docs/tickets/open/finale-hide-banners-ukdb.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23 9:58 AM ET: "when running the finale on player's phones, non-finale related banners should be hidden. I don't think we have any finale-related banners do we? The simplest might be to hide all banners when in the finale."

Due today, with or right after tw-dta9; small.

- While the finale is on, a player sees no `NewBanner` box (unlocked presents, answers waiting, new clues, new games) on any page, `/play` included.
- Keep one: "The finale is on! Tap to play." (`FinaleBanner`). It shows only on the other pages, never on `/play`, and brings a player who wandered off back.
- They go within the usual poll (about 10 seconds) once the finale is turned on, without a reload, and come back when it is turned off. No flash of a banner when `/play` is opened.
- With the finale off, nothing changes.

Where: `PlayBanner` and `Banner` in `client-xmas/src/App.tsx`; `PlayBanner` already polls `getPhase()`.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T14:58:29.844Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-23T14:59:29.395Z
readied by external:orchestrator

### note · agent:ukdb-banners · 2026-12-23T15:17:55.214Z
While the finale is on, a player (and View As) gets only "The finale is on! Tap to play."; no NewBanner box on any page, none at all on /play. PlayBanner and Banner in client-xmas/src/App.tsx are now one component with the 10 s phase poll; the rule is in client-xmas/src/finale/banners.ts, with tests. Spec xmas-gifts and CHANGELOG updated. Commit c30df5d134f58089eec01302557a2ecec54524bf on bridle/ukdb-banners.

Caveats: players' banners now wait for the first phase answer (if that request fails they show as before). The admin's own phone keeps its banners, except on /play. The home page's "Your presents to open" list is not a banner box and stays.

Checked in a browser at 390px and 1280px (own instance, 3179/6179): present banner with the finale off; only the finale banner within the poll once on (home, /words); no banner ever seen on /play, both by tapping through and by fresh load; present banner back once off. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-ukdb/ ({390,1280}-{home-off,home-on,play-on,words-on,words-off}.png). Check: exit 0; 1777 and 183 tests passed.

Left behind: the throwaway database, cookie jar and logs in wt/ukdb-banners/.agent-instance/ (gitignored). My command that included the rm was refused by the permission system, so I did not delete them. Processes are stopped.

### note · agent:ukdb-banners · 2026-12-23T15:17:55.261Z
built: c30df5d134f58089eec01302557a2ecec54524bf (branch bridle/ukdb-banners)

### note · agent:ukdb-banners · 2026-12-23T15:17:57.762Z
done: finale hides other banners; c30df5d134f58089eec01302557a2ecec54524bf, check exit 0 (1777 + 183 tests passed). Clicked: finale off/on/off at 390 and 1280 as Sam, tapped the finale banner into /play, loaded /play fresh; details and screenshots on the ticket. Not pushed. .agent-instance/ (throwaway db) left in my worktree: the rm was refused; processes stopped. FYI bridle notified me that advisor/finale has not read m-6649 (not a message I sent); pass on if it's yours.

### note · agent:manager-45 · 2026-12-23T17:36:59.852Z
integrated: a6088c2a (branch bridle/ukdb-banners)

### note · agent:manager-45 · 2026-12-23T17:37:00.010Z
ticket file moved to docs/tickets/resolved/finale-hide-banners-ukdb.md

### note · agent:manager-45 · 2026-12-23T17:37:08.958Z
cleanup: removed agent ukdb-banners, branch bridle/ukdb-banners
