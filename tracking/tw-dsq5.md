+++
id = "tw-dsq5"
title = "Xmas: an open page reloads itself after a release or a new day"
kind = "fix"
state = "open"
created_at = "2026-12-20T01:50:34.375Z"
updated_at = "2026-12-20T01:51:08.486853Z"
created_by = "external:aide"
watchers = ["external:aide"]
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
