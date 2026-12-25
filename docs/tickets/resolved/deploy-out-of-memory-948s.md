---
id: tw-948s
title: "Production deploy can fail: build:server runs out of memory"
kind: bug
created: 2026-12-25
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-xvre, tw-6pr7]
resolved: 2026-12-25T02:17:28Z
---

## The ask

Production's deploy can fail because `npm run build:server` (plain `tsc`) runs out of memory on the server. It must finish reliably on that machine, or not run there.

## What happened (2026-12-24, ET)

- 4:12 PM: 75b88f09 was pushed to main. At 4:16 PM the deploy died in build:server: V8 ran out of heap at about 460 MB, then "Killed", exit 137. The human pasted the deploy log from Admin > Logs > Deploy.
- Nothing was published and the site stayed up on the old build, as scripts/build-deploy.sh intends (clients are swapped in only after build:server).
- 4:37 PM: cc08c8c3 (a revert of the finale sounds) was pushed and deployed fine by 4:40 PM. The reverted commit was client code only, so it probably did not cause the failure: any deploy can hit this again.
- From outside, a failed deploy looks the same as a slow one: /api/version just keeps the old sha.

## What is known

- The builds already run one at a time (scripts/build-deploy.sh), so splitting them up is not the fix. The live server runs beside the build.
- Not known: the server's RAM and swap, and what else was using memory at 4:16 PM.

## Build

1. Measure the peak memory of `tsc` for the server here, as it is and with the candidate changes. Record the numbers on the thread.
2. Pick the smallest change that brings it well under what the server has. Candidates: `skipLibCheck` or a narrower `include` if either is missing; emit on the server without type checking (the checks already run before a merge); building the server part off the machine. A larger `--max-old-space-size` alone is not enough: the kernel killed the process too.
3. Adding swap or memory on the server is the human's to do: if that is the right fix, ask with the exact commands.

Out of scope: moving the whole deploy off the server; showing deploy failures outside the admin log (tw-6pr7 covers the empty logs).

Check: the peak memory before and after is on the thread, scripts/bridle-check.sh passes, and the built server starts and answers. Land on dev only: production needs the human's own go. Best landed before the next production release.

Model: Sonnet.
