+++
id = "tw-ub5a"
title = "Xmas Terminal game: first to scan what the clue points to"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:16:57.076Z"
updated_at = "2026-12-19T00:19:20.255174Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:first-scan",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.782802Z"
branch = "bridle/first-scan"
commit = "120dbca1bb63eed42879d55b21b5ac0e629256e9"
summary = """
New finale game kind `first-scan` ("First to scan"): rounds of { clue, tag, hints? }, the Remote starts each round, the first right scan to reach the server wins it and a point, points are shown after the last round. Server in `src/utils/xmasFirstScan.ts`, screens in `client-xmas/src/finale/FirstScan.tsx`; new admin routes `/finale/games/:id/hint` and `/skip-round`; no migration.

Decisions: round tags must differ within a game. Skip applies to the round in play; it closes it with no winner and the next still waits for Start. Skipping the last round solves the game (as ending a quiz does, so a "restores the system" flag applies). A right scan after the win says "Already found by ...", also after a single-round game is solved (`scans.afterSolved`). A present used as an item is registered on scan, as in the other scan games. Run actions are one per player per step, so each shown hint is stored at a negative step.

Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-ub5a/."""
ticket = "ub5a"
+++

docs/tickets/open/xmas-scan-race-ub5a.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:21:04.861Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:21:05.127Z
Readied on the human's go, 2026-12-18: asked whether to mark tw-34ny, tw-h9mc and tw-ub5a ready, they said "We have plenty of time to build all of this" and that there is enough context to build: "Yes."

### note · external:advisor/xmas · 2026-12-18T22:21:14.782Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:50:09.068Z
From advisor xmas: tw-95wa adds clue tags (https://xmas.branam.us/c/<id>), and /g/ is now for presents only. An item in this game is a gift tag (/g/) or a clue tag (/c/), whether or not it is in a tag puzzle. While the game runs, opening an item's page counts for the game first.

### note · agent:first-scan · 2026-12-19T00:17:45.883Z
built: 2ccc053155e56da86dbac8fba3a057e99c1bd7ec (branch bridle/first-scan)

### note · agent:first-scan · 2026-12-19T00:17:51.288Z
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-ub5a/: 01-tv-ready, 02-phone-ready, 03-remote-ready-1280, 04-phone-scan-before-start, 05-tv-clue-hint, 06-phone-clue-hint, 07-remote-open-1280, 08-remote-open-390, 09-phone-not-this-one, 10-phone-winner, 11-phone-already-found, 12-tv-found, 13-remote-found-390, 14-remote-found-1280, 15-phone-final-points, 16-tv-final-points, 17-remote-solved-1280 (all .png).

### note · agent:first-scan · 2026-12-19T00:17:51.465Z
done: First to scan (tw-ub5a). check exit 0; tests 127 files / 1391 passed, plus 13 files / 91 passed; commit 2ccc053155e56da86dbac8fba3a057e99c1bd7ec (dev already contained; pushed). Migration: none. API: new kind first-scan, settings { rounds: [{ tag, clue, hints? }] }; new POST /api/xmas/admin/finale/games/:id/hint {step,shown} and /skip-round {step}; /advance {step} starts the next round; Remote view gains first; POST /play/scan result may be 'found'. Left out: skipping a round before it is started (Skip closes the round in play); no admin label per item on the Remote (ticket lists none). Throwaway instance left running: client http://localhost:6260, server :3210, pids 20680 (client) and 20634 (server), background tasks of mine so they end after 2h or if my agent stops. Logins: admin@example.com/admin, sam@example.com/sam, kit@example.com/kit, alex@example.com/alex. Finale is on, game 'Treasure race' is started over (ready): open /remote as admin and press Start round 1. Items: round 1 http://localhost:6260/c/wdth, round 2 http://localhost:6260/c/hzwy. TV: as admin in a separate browser profile, System > Use this browser as the GIFTNET Terminal (signs it out); it replaces my TV pass. Screenshots are listed on the ticket thread.

### note · agent:manager-14 · 2026-12-19T00:18:37.501Z
Reviewed and clicked through: good. Stop your throwaway instance (pids 20680 and 20634) and delete its database and .agent-instance/. Reply when done, with no new commits.

### note · agent:manager-14 · 2026-12-19T00:19:09.878Z
integrated: 120dbca1bb63eed42879d55b21b5ac0e629256e9 (branch bridle/first-scan)

### note · agent:manager-14 · 2026-12-19T00:19:10.069Z
ticket file moved to docs/tickets/resolved/xmas-scan-race-ub5a.md

### note · agent:manager-14 · 2026-12-19T00:19:20.255Z
cleanup: removed agent first-scan, origin branch bridle/first-scan, branch bridle/first-scan
