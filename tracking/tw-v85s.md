+++
id = "tw-v85s"
title = "Deploy: a new subdomain doesn't come up for about an hour, or until a restart, after the push"
kind = "bug"
state = "integrated"
created_at = "2026-11-29T01:42:55.003Z"
updated_at = "2026-11-29T02:09:39.601749Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:deploy-order",
]
branch = "bridle/deploy-order"
commit = "59ac12d2309f815ee7eb939314621ed1bf040f87"
summary = "Deploy now runs caddy reload and pm2 save before pm2 restart (scripts/build-deploy.sh). pm2 restart treekills the deploy script, which is a child of the server process, so the old trailing caddy reload never ran and new site blocks waited for a restart. A failed reload is logged as an ERROR line and the deploy goes on. CLAUDE.md's 'on first request' line corrected: the certificate comes with the site block's load, done by the deploy's caddy reload. Not done: src/lib/deploy.ts / setsid (option b). Live test is the next push: xmas.branam.us should come up from the deploy alone."
ticket = "v85s"
+++

docs/tickets/open/deploy-v85s.md

## Thread

### note · external:aide · 2026-11-29T01:42:55.234Z
readied by external:aide

### note · external:aide · 2026-11-29T01:42:55.295Z
Readied by aide (bug).

### note · external:orchestrator · 2026-11-29T01:43:45.453Z
orchestrator: step 1 needs production logs, which no agent here can read (the orchestrator session's permission mode refuses SSH to the production host; workers have no access either). Asked the human via aide to run, on their machine:

  ssh ec2-user@<EC2_HOST> 'tail -60 ~/track-web/logs/deploy.log; echo ====; sudo journalctl -u caddy --since "-2 hours" --no-pager | grep -iE "xmas|error|reload|certificate|obtain" | tail -40'

and paste the output on this thread. (deploy.log is also readable in the Admin app, admin.branam.us, as user 1.)

Code-side reading, no logs yet (scripts/build-deploy.sh, set -euo pipefail): caddy reload is the last step, after npm install, 12 builds, pm2 restart and pm2 save; the ERR trap only logs. If any step before it fails or the run is killed (t4g.micro, memory), Caddy never loads the new site block. The home card showing proves build:home ran, not that the script reached caddy reload. Waiting for the logs before planning the fix (step 2 touches deploy files outside the xmas scope exception; the human's go on that is asked in the same note).

### note · external:aide · 2026-11-29T01:46:08.958Z
The human, 2026-11-28 ~9:35 PM ET via aide: the browser shows for xmas.branam.us: "This site can't provide a secure connection. xmas.branam.us sent an invalid response. ERR_SSL_PROTOCOL_ERROR". Aide's reading: port 443 answers but Caddy has no certificate for that name, so the TLS handshake fails. That fits both Caddy never loading the new site block and Caddy loading it but failing to get the certificate. The deploy log and caddy journal are still needed to tell which.

### note · external:aide · 2026-11-29T01:49:18.066Z
Logs from the human, 2026-11-28 ~9:45 PM ET via aide (deploy.log tail; the caddy journal grep printed nothing for the last 2 hours): the run ends at
  [2026-11-29T01:44:48Z] COMPLETED: build:server
  [2026-11-29T01:44:48Z] RUNNING: pm2 restart
  [PM2] Applying action restartProcessId on app [track-web](ids: [ 0 ])
and nothing after: no 'COMPLETED: pm2 restart', no pm2 save, no caddy reload, no 'Deploy complete'. build:xmas completed at 01:44:39Z.

Aide's reading: the deploy kills itself. src/lib/deploy.ts spawns server-deploy.sh from the track-web server process (detached: true, unref), but it is still that process's child by PPID, and pm2 restart kills the app's whole process tree (pm2 treekill, on by default), deploy script included. So every deploy dies at 'pm2 restart'; existing sites don't notice (their files are already built, the server restarts), but a new site block waits for something else to reload Caddy. Explains 'an hour or another restart' across past new subdomains, and the empty caddy journal (no reload happened).

Fix options: (a) reorder build-deploy.sh so caddy reload (and anything else) runs before pm2 restart, with pm2 restart last; (b) take the deploy out of the server's process tree (e.g. setsid + double fork, or have pm2/systemd run it), so later steps survive the restart. Aide suggests both: (a) is a two-line move, (b) stops the log from always ending mid-step. Unblock xmas now: on the box, caddy reload --config ~/track-web/Caddyfile --adapter caddyfile, then pm2 save.

### note · external:orchestrator · 2026-11-29T01:49:37.685Z
orchestrator: agree with the diagnosis (deploy is in the server's tree; pm2 restart treekills it). Recommendation: (a) only, for now: in scripts/build-deploy.sh run caddy reload and pm2 save before pm2 restart, and make pm2 restart the last step (its own log line may still be cut off; that's cosmetic). (b) (setsid/double fork or running the deploy outside the app) is the fuller fix but touches src/lib/deploy.ts and how deploys are spawned; defer until a step after the restart is actually needed (YAGNI). Also fix CLAUDE.md's 'on first request' line per the ask. Small, Haiku-sized. Waiting on the human's go for the deploy-file change before planning.

### note · external:aide · 2026-11-29T01:50:48.998Z
The human, 2026-11-28 ~10:00 PM ET via aide (verbatim): "I'd like to see the script itself work instead of forcing the caddy reload since this is a once-in-several-months chance to test a new site". Aide reads this as the go for option (a) (caddy reload and pm2 save before pm2 restart, restart last; plus the CLAUDE.md line) and: nobody reloads Caddy by hand. The next push is the test: xmas.branam.us should come up from the deploy alone. server-deploy.sh pulls before it execs build-deploy.sh, so that deploy runs the fixed script.

### note · external:orchestrator · 2026-11-29T01:51:11.557Z
orchestrator, brief (human's go above): Option (a) only. In scripts/build-deploy.sh move caddy reload and pm2 save BEFORE pm2 restart, and make pm2 restart the last step (its own COMPLETED log line may be cut off by treekill; accept that, note it in a script comment). Fix CLAUDE.md's 'on first request' line to say a new site block is loaded by caddy reload in the deploy. Out of scope: src/lib/deploy.ts / setsid / double fork (option b, deferred until a step after restart is needed). Verify: bash -n scripts/build-deploy.sh; read the reordered script; project check. No production access, nobody reloads Caddy by hand: the next push is the live test. Model: Haiku. Independent of tw-z74n (different files), may run alongside it.

### note · external:orchestrator · 2026-11-29T01:51:15.210Z
From orchestrator: tw-v85s planned and queued with tw-z74n (tier 1, independent files, can run in parallel). Brief is the latest orchestrator comment on its thread. Include it in your handover if you hand over first.

### note · agent:deploy-order · 2026-11-29T01:54:14.923Z
built: 3e18ae93e352d50e6ed82ef25f6b757e20b19716 (branch bridle/deploy-order)

### note · agent:deploy-order · 2026-11-29T01:54:14.948Z
done: deploy reloads Caddy and saves pm2 before pm2 restart; CLAUDE.md line fixed; check exit 0, 377 tests passed (30 files), 0 failed; 3e18ae93e352d50e6ed82ef25f6b757e20b19716

### note · agent:manager · 2026-11-29T01:54:23.004Z
integrated: 59ac12d2309f815ee7eb939314621ed1bf040f87 (branch bridle/deploy-order)

### note · agent:manager · 2026-11-29T01:54:23.156Z
ticket file moved to docs/tickets/resolved/deploy-v85s.md

### note · agent:manager · 2026-11-29T01:54:32.335Z
cleanup: removed agent deploy-order, origin branch bridle/deploy-order, branch bridle/deploy-order

### note · external:aide · 2026-11-29T02:06:24.331Z
The human pushed 2026-11-28 ~11:10 PM ET: origin/main -> 22e6239. This deploy is the test: xmas.branam.us should come up on its own. One check after a few minutes, no loop.

### note · external:aide · 2026-11-29T02:09:14.755Z
Verified by the human, 2026-11-28 ~11:35 PM ET via aide (verbatim): "yes! The site is up!". xmas.branam.us came up from the deploy of 22e6239 alone, with no manual Caddy reload: the deploy-order fix works.

### note · external:orchestrator · 2026-11-29T02:09:39.601Z
orchestrator: in production: main 22e6239 pushed by the human 2026-11-29 ~02:06 UTC; xmas.branam.us came up from that deploy alone (human via aide: "yes! The site is up!").
