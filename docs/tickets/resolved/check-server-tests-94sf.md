---
id: tw-94sf
title: "bridle-check.sh: also run the server tests"
kind: fix
created: 2026-12-06
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T20:25:30Z
---

## The ask

`scripts/bridle-check.sh` runs vitest and the build only for the `client-*` apps a branch changed. It never runs the server tests under `src/`, so a branch that breaks them passes the check and lands. That happened with tw-9dcz: it landed on dev with 3 red server tests (`src/routes/xmas.test.ts` x2, `src/seed-xmas.test.ts` x1), which tw-tpq6 later fixed (reported by manager-1, m-1156).

Change the check so that when the branch changes anything outside `client-*/` that the server uses (`src/`, `scripts/`, `openapi.yaml`, migrations), it also runs `npx vitest run src`. If that is simpler and still fast enough (the whole suite takes ~22 s on dalek), run the server tests on every check.

## Acceptance

- A branch that touches `src/` runs the server tests in `bridle-check.sh`, and a failing server test makes the check exit non-zero.
- Client-only branches still check the way they do now.

## Notes

- Model: Haiku (one small shell script).
- Out of scope: the client/build logic and CI config.
