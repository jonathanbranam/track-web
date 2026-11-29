+++
id = "tw-v85s"
title = "Deploy: a new subdomain doesn't come up for about an hour, or until a restart, after the push"
kind = "bug"
state = "open"
created_at = "2026-11-29T01:42:55.003Z"
updated_at = "2026-11-29T01:46:08.958268Z"
created_by = "external:aide"
watchers = ["external:aide"]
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
