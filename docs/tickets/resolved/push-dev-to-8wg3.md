---
id: tw-8wg3
title: Push dev to main (deploys production), after a pre-push check
kind: chore
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T00:58:20Z
---

## The ask

The human, 2026-11-28 ~7:15 PM ET via aide, asked about pushing dev (22 commits ahead of main: trial stage 1 tests and specs, the Play card tw-t4wa, the talks changes) to main: "yes, ready to push and verify".

1. On origin/dev, run `npm test` and `npm run build` (every client and the server). If either fails, stop and report; don't push.
2. If both pass, push dev to main (this triggers the production deploy).
3. Tell the human through aide, giving the commit range, so they can check production in the browser (including the Play card on home, tw-t4wa).

The human does the browser check after the deploy.
