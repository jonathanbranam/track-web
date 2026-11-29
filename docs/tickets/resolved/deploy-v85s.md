---
id: tw-v85s
title: "Deploy: a new subdomain doesn't come up for about an hour, or until a restart, after the push"
kind: bug
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T01:54:23Z
---

## The ask

The human, 2026-11-28 ~9:20 PM ET via aide (verbatim): "FYI still no response from xmas.branam.us. I have never found an explanation for it; seems like it task an hour or another restart to work."

Seen with xmas.branam.us after the push of 8b0ae37 (~8:15 PM ET): an hour later the Xmas card shows on home.branam.us (so build:home ran), but xmas.branam.us doesn't respond. DNS is fine: the wildcard resolves xmas.branam.us to the server (54.221.218.118).

Aide's lead (unverified): in `scripts/build-deploy.sh` (`set -euo pipefail`), `caddy reload` is the **last** step, after npm install, 12 sequential builds, `pm2 restart` and `pm2 save`. The production box is a t4g.micro. So a new site block in the Caddyfile is served only after the whole build finishes, and never if any earlier step fails, until something else (a reboot or Caddy restart) loads the new Caddyfile. That matches "an hour or another restart". Other things to rule out: Caddy failing to get the certificate and backing off its retries (Caddy gets certificates when the config loads, not on first request), and `caddy reload` failing without notice.

1. Find the cause from the deploy log (Admin app / server log) and `journalctl -u caddy` for this deploy. Don't hit xmas.branam.us repeatedly while checking (Let's Encrypt rate limits).
2. Fix so a new subdomain is served as soon as its files are built: e.g. reload Caddy right after the builds and before pm2, reload it even when a later step fails, and make a failed reload show in the deploy log.
3. Correct CLAUDE.md's "Caddy handles SSL via Let's Encrypt automatically on first request" if the investigation shows otherwise.

Production changes need the human's push.
