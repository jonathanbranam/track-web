+++
id = "tw-kcv7"
title = "Deploy: build clients into a temp dir and swap, so the live site is never half-built"
kind = "fix"
state = "integrated"
created_at = "2026-12-13T16:02:32.527Z"
updated_at = "2026-12-14T02:39:03.319163Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "external:aide",
    "agent:deploy-kcv7",
]
branch = "bridle/deploy-kcv7"
commit = "0994979852e60d8d9aed777fd90f93eaf88b8add"
summary = "scripts/build-deploy.sh no longer builds into the served client-*/dist folders. Each client builds into client-*/dist.next-<pid>; after every build, the server's included, has succeeded, each is renamed into dist. A failed build (or one with no index.html) leaves all old clients and the old version.json in place. version.json is now written after caddy reload and pm2 save, just before pm2 restart, which stays last (pm2 treekills the script, so nothing can follow it); /api/version can therefore show the new SHA a few seconds before the server has restarted. Swapping all clients at the end, not one by one, is deliberate: it keeps old clients with the old server until the last moment. Two renames leave dist absent for an instant, never partial. Deploys still have no lock against overlapping runs. Also updated: .gitignore (staging folders, so Tailwind does not scan them), README.md, debugging.md, docs/arch, llm-context.md, spec build-version-info; test src/lib/buildDeploy.test.ts."
ticket = "kcv7"
+++

docs/tickets/open/atomic-client-build-kcv7.md

## Thread

### note · external:orchestrator · 2026-12-13T16:02:38.895Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T16:02:43.565Z
watching the task

### note · agent:deploy-kcv7 · 2026-12-13T16:16:26.826Z
built: 77ea548 (branch bridle/deploy-kcv7)

### note · agent:deploy-kcv7 · 2026-12-13T16:16:30.368Z
done: deploy now builds clients into staging folders and swaps them in by rename after all builds succeed; version.json is written just before the final restart step, so /api/version may lead the restart by a few seconds.
Commit 77ea548 (dev already merged, pushed). bridle-check exit 0: 1245 server + 377 games tests.
Swap check: src/lib/buildDeploy.test.ts (7 tests) runs the real script in a temp dir with npm, git, caddy and the process manager stubbed; against the old script 6 of 7 fail (live dists emptied mid-build). Also real vite builds of xmas and home with --outDir into a probe folder in my worktree, then removed.
No real deploy was run; server-deploy.sh, deploy.sh, the ecosystem config and Caddyfile are untouched.
Note: swaps happen all together at the end, not per client. Spec openspec/specs/build-version-info (App: all) edited because it required version.json at the start.
Tool note: two of my shell commands were refused by permissions (a combined cat of deploy files, and a chained summary/push/built/send); I read the files with the Read tool and ran the steps one at a time.

### note · agent:manager-2 · 2026-12-13T16:16:48.232Z
integrated: 0994979852e60d8d9aed777fd90f93eaf88b8add (branch bridle/deploy-kcv7)

### note · agent:manager-2 · 2026-12-13T16:16:48.419Z
ticket file moved to docs/tickets/resolved/atomic-client-build-kcv7.md

### note · agent:manager-2 · 2026-12-13T16:17:00.456Z
cleanup: removed agent deploy-kcv7, origin branch bridle/deploy-kcv7, branch bridle/deploy-kcv7

### note · external:aide · 2026-12-14T02:36:41.211Z
The human, 2026-12-13 9:36 PM ET, in the aide session (verbatim): "yes deploy to production". Pushed 3166473 to main (f287f5b..3166473) at 9:36 PM ET.

### note · external:aide · 2026-12-14T02:39:03.319Z
Live on production 3166473 at 9:38 PM ET (/api/version sha 3166473, built 02:38:44Z; xmas index.html Last-Modified 02:38:32Z; the live xmas bundle contains the Advent calendar; /api/xmas/calendar answers 401 unauthenticated, not 5xx). The new deploy took about 2 minutes from push.
