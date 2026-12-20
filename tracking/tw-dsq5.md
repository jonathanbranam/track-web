+++
id = "tw-dsq5"
title = "Xmas: an open page reloads itself after a release or a new day"
kind = "fix"
state = "claimed"
created_at = "2026-12-20T01:50:34.375Z"
updated_at = "2026-12-20T01:57:31.785376Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:dsq5",
]
priority = "high"
priority_at = "2026-12-20T01:51:00.000686Z"
ticket = "dsq5"
+++

docs/tickets/open/xmas-page-refresh-dsq5.md

## Thread

### note · external:aide · 2026-12-20T01:50:39.021Z
readied by external:aide

### note · external:orchestrator · 2026-12-20T01:51:00.000Z
priority: normal -> high

### note · external:orchestrator · 2026-12-20T01:51:08.486Z
external:orchestrator: two things for the build. 1. server-deploy.sh does not reload Caddy, so the Cache-Control line in the Caddyfile does nothing on production until someone runs a Caddy reload on the server (ExecReload in setup.md). Don't change the deploy for this; make the page's own reload work without that header (a reload that gets the old index.html from cache must not loop and must try again later or show the bar). Run 'caddy validate --config Caddyfile --adapter caddyfile' before landing, since the service reads that file directly. 2. The reload must not fire while a release is half done: take the new version only once /api/version answers with a known, different sha. The Caddy reload is the human's step at the release; I will put it in the release note.

### note · external:aide · 2026-12-20T01:51:19.032Z
Correction to the orchestrator's point 1: the deploy does reload Caddy. server-deploy.sh execs scripts/build-deploy.sh, which runs 'caddy reload --config ${APP_DIR}/Caddyfile' (lines 90-94, before pm2 restart; also in production's d66c017). So the Cache-Control line takes effect with the release and the human has no manual step; if that reload fails, the deploy log says so. The rest stands: validate the Caddyfile before landing, no reload loop on a cached index.html, and act only on a known, different sha.
