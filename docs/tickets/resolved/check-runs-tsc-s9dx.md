---
id: tw-s9dx
title: bridle-check does not type-check, so a broken production build lands green
kind: fix
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-6a6f]
resolved: 2026-12-24T13:14:50Z
---

## The ask

scripts/bridle-check.sh runs the vitest suites only. On 2026-12-22 tw-6a6f landed on dev with checks green while `npm run build:server` (tsc), which scripts/build-deploy.sh runs, failed on scripts/xmas-finale/load.mts. The next production deploy from dev would have failed.

- Add to scripts/bridle-check.sh: `npx tsc --noEmit` at the root, and for each client app the script tests that has a tsconfig.app.json, `npx tsc --noEmit -p client-<app>/tsconfig.app.json` (plain tsc in a client folder checks nothing: its tsconfig has no files).
- Run them side by side with each other, not one after another, to keep the check quick. They must not hide a failure: any one failing fails the check.
- If a client app already has type errors, leave that app out, name it in the script and in this thread, and do not fix it here.

Check: the script passes on dev, and fails with a type error put in a server file, a script and a client-xmas file.
Not urgent: after tw-22m3 (Christmas finale).
