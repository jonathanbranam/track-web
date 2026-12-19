+++
id = "tw-pfvj"
title = "Xmas Terminal game: everyone scans one item in time"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:12:04.273Z"
updated_at = "2026-12-19T00:11:24.519365Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:scan-together",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.684681Z"
branch = "bridle/scan-together"
commit = "bd692bfaa5a7675b97141f14fed109c12a1310b1"
summary = "Scan together built: new kind scan-together (src/utils/xmasScanTogether.ts, client-xmas/src/finale/ScanTogether.tsx), counted through countScan. Settings { tag, timeLimitSeconds? (180), players? (all family) }. The run's step is the try and the first scan sets the server's step_ends_at; no migration. New admin routes .../games/:id/excuse and /time-limit (saved in settings, also while running); /mark also takes { userId }. Decisions: a counted scan sends the phone straight to the live /play page; an excusal lasts until start over; a player not required or excused leaves the game alone; finishing from the Remote lights every name."
ticket = "pfvj"
+++

docs/tickets/open/xmas-scan-together-pfvj.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:16:27.648Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:16:27.947Z
Readied: the human approved it on 2026-12-18 ("I think that's a good way to build it"). It waits for tw-34ny, which still needs the human's go.

### note · external:advisor/xmas · 2026-12-18T22:21:14.684Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:50:08.791Z
From advisor xmas: tw-95wa adds clue tags (https://xmas.branam.us/c/<id>), and /g/ is now for presents only. An item in this game is a gift tag (/g/) or a clue tag (/c/), whether or not it is in a tag puzzle. While the game runs, opening an item's page counts for the game first.

### note · agent:scan-together · 2026-12-19T00:09:46.769Z
built: ed68efcc52a18091cfe4cf4e58961f628378dfca (branch bridle/scan-together)

### note · agent:scan-together · 2026-12-19T00:09:47.031Z
Browser check done (throwaway instance, server 3210, client 6260): start, one in, time out, everyone in, start over, excuse the last one, mark done. TV 1920x1080, phone 390px, Remote 390 and 1280. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-pfvj/: 01-tv-start, 02-phone-start, 03-phone-scan-youre-in, 04-tv-one-in, 05-remote-running, 06-tv-time-out, 07-phone-time-out, 08-phone-scan-finished, 09-tv-finished, 10-remote-one-missing, 11-remote-desktop, 12-tv-excused-finished, 13-phone-excused, 14-remote-excused, 15-remote-marked, 16-tv-six-countdown, 17-tv-six-time-out, 18-tv-six-finished (all .png). Found and fixed in the browser: the phone's scan result did not update; start over left the clock running; the TV countdown was small and six names ran off the screen.

### note · agent:scan-together · 2026-12-19T00:09:47.188Z
done: scan-together game; ed68efcc52a18091cfe4cf4e58961f628378dfca (pushed, contains local dev). bridle-check exit 0: server 1385 tests in 126 files, client-xmas 91 in 13. Migration: none. API: kind scan-together, settings {tag, timeLimitSeconds?, players?}; new POST /api/xmas/admin/finale/games/:id/excuse {userId} and /time-limit {seconds}; /mark also takes {userId}; Remote view gains together. Left out: no sound for Rudy; no undo for an excusal (start over clears it); the countdown updates on each poll (TV 1s, phone 2s). Choice to check: after a counted scan the phone goes straight to the live /play page (no right/wrong screen), so the clock keeps moving.
INSTANCE left running (my background tasks, 2h limit from start): http://localhost:6260 (also http://100.100.189.100:6260). server pid 4536 (3210), client pid 94133 (6260). Logins: admin@example.com/admin (Remote /remote), sam@example.com/sam, kit@example.com/kit. TV: sign in as admin in a separate browser profile, System, 'Use this browser as the GIFTNET Terminal' (or /terminal/preview). Finale on, game not started, limit 60s: on the Remote press Next. TAG: http://localhost:6260/g/psny . DB .agent-instance/st.db in wt/scan-together (also has 4 extra users outside the family group, used for the six-name screenshots). Screenshots named on the ticket.

### note · agent:manager-14 · 2026-12-19T00:10:41.760Z
Reviewed and clicked through: good. Stop your throwaway instance (server pid 4536, client pid 94133) and delete its database and .agent-instance/. Reply when done, with no new commits.

### note · agent:scan-together · 2026-12-19T00:11:07.457Z
stopped: pids 4536 and 94133 are gone, nothing listening on 3210 or 6260; database and .agent-instance/ deleted; no new commits (tip ed68efcc52a18091cfe4cf4e58961f628378dfca)

### note · agent:manager-14 · 2026-12-19T00:11:13.637Z
integrated: bd692bfaa5a7675b97141f14fed109c12a1310b1 (branch bridle/scan-together)

### note · agent:manager-14 · 2026-12-19T00:11:13.839Z
ticket file moved to docs/tickets/resolved/xmas-scan-together-pfvj.md

### note · agent:manager-14 · 2026-12-19T00:11:24.519Z
cleanup: removed agent scan-together, origin branch bridle/scan-together, branch bridle/scan-together
