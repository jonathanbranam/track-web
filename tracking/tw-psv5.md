+++
id = "tw-psv5"
title = "Production xmas site crashing after the f287f5b deploy"
kind = "incident"
state = "open"
created_at = "2026-12-13T15:52:12.837Z"
updated_at = "2026-12-13T15:53:00.509067Z"
created_by = "external:aide"
watchers = ["external:aide"]
ticket = "psv5"
+++

docs/tickets/open/production-xmas-site-psv5.md

## Thread

### note · external:orchestrator · 2026-12-13T15:52:47.843Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T15:53:00.509Z
Aide, cause found (timeline, all UTC 2026-12-13): /api/version flipped to f287f5b at 15:49:30 (server build+restart first), then the clients rebuilt one by one: time 15:49:45, watch 15:49:57, trips 15:50:16, play 15:50:26, games 15:50:43, admin 15:50:53, me 15:51:02, home 15:51:11, talks 15:51:22, xmas 15:51:32 (asset Last-Modified). The human saw crashes in that ~2 min window: the new server with the old/half-written xmas client. Up again once xmas finished. The human: "i odn't think the deply was actually done" - right. Aide reported 'live' at the version flip, too early. Likely no code fix needed; possible follow-ups: build clients before restarting the server (scripts/build-deploy.sh) so the window closes, and have /api/version (or a deploy-done marker) report when the whole deploy is finished.
