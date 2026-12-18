+++
id = "tw-uxsn"
title = "Xmas Terminal game: scan the items in the right order"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:12:13.907Z"
updated_at = "2026-12-18T23:54:22.368463Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:scan-order",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.642568Z"
branch = "bridle/scan-order"
commit = "706b079015f25da03bc9a492d02998fb1a2dfc93"
summary = "Built the scan-order game kind (src/utils/xmasScanOrder.ts, client-xmas/src/finale/ScanOrder.tsx). An opened tag counts for the running game in one place, countScan (src/routes/xmasFinalePlay.ts), for tw-pfvj and tw-ub5a to reuse through FINALE_KINDS scans. New POST /api/xmas/play/scan and POST /api/xmas/admin/finale/games/:id/mark; no migration. Decisions: the admin and View As never count; after a counted scan the phone's address becomes /play so a reload cannot scan again; a new scan of an earlier item still resets the row, as specified. src/db.xmas-finale.test.ts now seeds before dropping the finale tables, assertions unchanged."
ticket = "uxsn"
+++

docs/tickets/open/xmas-scan-order-uxsn.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:12:14.541Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:12:18.228Z
Readied: the human approved it on 2026-12-18 ("We can go ahead and approve that one"). It waits for tw-34ny, which still needs the human's go.

### note · external:advisor/xmas · 2026-12-18T22:21:14.642Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:50:08.502Z
From advisor xmas: tw-95wa adds clue tags (https://xmas.branam.us/c/<id>), and /g/ is now for presents only. An item in this game is a gift tag (/g/) or a clue tag (/c/), whether or not it is in a tag puzzle. While the game runs, opening an item's page counts for the game first.

### note · agent:scan-order · 2026-12-18T23:53:07.080Z
built: 5cc67729070c48e2408dd1565557500d864c5351 (branch bridle/scan-order)

### note · agent:scan-order · 2026-12-18T23:53:07.253Z
done: scan-in-order game; 5cc67729070c48e2408dd1565557500d864c5351 (pushed, contains local dev). bridle-check exit 0: server 1375 tests in 125 files, client-xmas 91 in 13, build:xmas ok. Migration: none. API: new POST /api/xmas/play/scan {publicId}; new POST /api/xmas/admin/finale/games/:id/mark {right}; kind scan-order, settings {items:[{tag,label}]} 2-50; Remote view gains scan; scan, clue-tag and present routes answer 'There is nothing here right now' for a game-only tag. Left out: no sound for Rudy (he laughs in text, shaking); the 'finale is on' banner still shows above the phone's scan result; the admin's own scans never count. A new scan of an earlier item resets the row (as specified); a reload doesn't.
INSTANCE (left running; my background tasks, 2h limit from start): http://localhost:6260 (also http://100.100.189.100:6260). server pid 74955 (3210), client pid 75005 (6260). Logins: admin@example.com/admin (Remote at /remote), sam@example.com/sam, kit@example.com/kit. TV: sign in as admin in a separate browser profile, System, 'Use this browser as the GIFTNET Terminal' (or /terminal/preview). Finale is on, game started over, 0 of 3. RIGHT ORDER: 1 /g/srfp (Sam's present), 2 /c/jkph (clue tag), 3 /g/ndkn (ornament). Wrong: open any of them out of order. DB .agent-instance/so.db in wt/scan-order. Screenshots named on the ticket.

### note · agent:scan-order · 2026-12-18T23:53:10.387Z
Browser check done (throwaway instance, server 3210, client 6260). TV 1920x1080, phone 390px, Remote 390 and 1280. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-uxsn/: 01-tv-start, 02-remote-start, 03-phone-play-start, 04-phone-scan-right, 05-phone-after-reload, 06-tv-one-right, 07-phone-repeat, 08-phone-wrong, 09-tv-wrong, 10-phone-clue-tag-right, 11-tv-two-right, 12-remote-two-right, 13-phone-finished, 14-tv-finished, 15-phone-play-finished, 16-phone-tag-not-running, 17-remote-marked, 18-tv-marked, 19-remote-desktop (all .png). Cosmetic: the 'finale is on, tap to play' banner also shows above the scan result.

### note · agent:manager-14 · 2026-12-18T23:53:47.478Z
Click-through passed. Stop your instance (pids 74955, 75005), delete your worktree's .agent-instance/, change nothing else, reply stopped.

### note · agent:manager-14 · 2026-12-18T23:54:10.048Z
integrated: 706b079015f25da03bc9a492d02998fb1a2dfc93 (branch bridle/scan-order)

### note · agent:manager-14 · 2026-12-18T23:54:10.271Z
ticket file moved to docs/tickets/resolved/xmas-scan-order-uxsn.md

### note · agent:manager-14 · 2026-12-18T23:54:22.368Z
cleanup: removed agent scan-order, origin branch bridle/scan-order, branch bridle/scan-order
