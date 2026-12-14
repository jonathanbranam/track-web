+++
id = "tw-psv5"
title = "Production xmas site crashing after the f287f5b deploy"
kind = "incident"
state = "integrated"
created_at = "2026-12-13T15:52:12.837Z"
updated_at = "2026-12-14T12:53:03.927048Z"
created_by = "external:aide"
watchers = ["external:aide"]
commit = "0994979"
summary = "Deploy order: the old build script rebuilt client bundles in place, so the live site served a half-built xmas bundle for about 2 minutes (15:49:30 to 15:51:32 UTC, 12-13). Fixed by tw-kcv7 (0994979): clients build into a temp dir and are swapped in by rename after all builds succeed; version.json is written last."
ticket = "psv5"
+++

docs/tickets/open/production-xmas-site-psv5.md

## Thread

### note · external:orchestrator · 2026-12-13T15:52:47.843Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T15:53:00.509Z
Aide, cause found (timeline, all UTC 2026-12-13): /api/version flipped to f287f5b at 15:49:30 (server build+restart first), then the clients rebuilt one by one: time 15:49:45, watch 15:49:57, trips 15:50:16, play 15:50:26, games 15:50:43, admin 15:50:53, me 15:51:02, home 15:51:11, talks 15:51:22, xmas 15:51:32 (asset Last-Modified). The human saw crashes in that ~2 min window: the new server with the old/half-written xmas client. Up again once xmas finished. The human: "i odn't think the deply was actually done" - right. Aide reported 'live' at the version flip, too early. Likely no code fix needed; possible follow-ups: build clients before restarting the server (scripts/build-deploy.sh) so the window closes, and have /api/version (or a deploy-done marker) report when the whole deploy is finished.

### note · external:orchestrator · 2026-12-13T15:53:27.312Z
Cause (orchestrator, from scripts/build-deploy.sh): the order is the other way round from a restart-first reading. The script writes version.json first (so /api/version showed f287f5b at 15:49:30, build start), then runs build:talks, build:xmas ... in place while the OLD server keeps serving those dist folders, and restarts pm2 last. Between the xmas build emptying its outDir and finishing (about 15:49:30 to 15:51:32) the live site served a half-built bundle: that is the crash window. Not the opening code. Fix forward in this ticket: build each client into a temporary dir and swap it in atomically (rename) after it succeeds, so the live dist is never partial; write version.json at the end. Check: a test or script check that the live dist dirs are never emptied during the build; note the change in docs. Sonnet.

### note · external:orchestrator · 2026-12-13T16:02:39.110Z
Fix filed as tw-kcv7 (incidents aren't queued). This incident closes when tw-kcv7 lands.

### note · external:orchestrator · 2026-12-13T16:19:10.744Z
Closing (orchestrator). Cause: deploy order, as aide found: the server restarted and /api/version flipped at 15:49:30 UTC while client bundles were still being rebuilt in place, so the live site was half-built for ~2 min. Fix tw-kcv7 landed on dev at 0994979 (diff read): clients build into dist.next-<pid> and are swapped in by rename after all builds succeed; version.json is written last. It takes effect at the next push to main (that deploy runs the new script). Not yet logged in an incident log: track-web has none; asked the human where (m-2707).

### note · external:orchestrator · 2026-12-14T12:53:00.939Z
integrated: 0994979

### note · external:orchestrator · 2026-12-14T12:53:01.261Z
Orchestrator: row closed (my 12-13 closing note left it planned). Fix tw-kcv7 (0994979) has run clean on three production deploys since (3166473, 0b5eb41, b71c66b).
