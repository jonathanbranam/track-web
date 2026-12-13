---
id: tw-kcv7
title: "Deploy: build clients into a temp dir and swap, so the live site is never half-built"
kind: fix
created: 2026-12-13
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-psv5]
resolved: 2026-12-13T16:16:48Z
---

## The ask

Fix for incident tw-psv5 (read its thread). scripts/build-deploy.sh rebuilds each client bundle in place (build:talks, build:xmas, ...) while the old server keeps serving those dist folders, then restarts pm2 last; during the ~2 minutes of the xmas build the live site served a half-built bundle (2026-12-13, 15:49:30 to 15:51:32 UTC). Build each client into a temporary directory and swap it in with a rename only after it succeeds, so a live dist folder is never empty or partial; write version.json at the end, not the start. Keep the existing step logging and the rule that pm2 restart is the last step. Check: a test or script check that live dist folders are not emptied during a build; docs (deploy notes, llm-context.md) updated. Model: Sonnet. Out of scope: the empty Logs page (tw-6pr7), which also touches this script and runs after this one.
