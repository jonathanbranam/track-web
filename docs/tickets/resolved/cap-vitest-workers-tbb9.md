---
id: tw-tbb9
title: Cap vitest's workers in bridle-check.sh so checks don't overload the machine
kind: chore
created: 2026-12-25
created_by: agent:manager-52
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-25T05:12:07Z
---

## The ask

Cap vitest's workers in scripts/bridle-check.sh so a check run does not take the whole machine. With the installed vitest, --maxWorkers=2 alone exits with an error before any test runs; --poolOptions.forks.maxForks=2 --poolOptions.forks.minForks=1 works (orchestrator's finding on the thread). Model: Haiku. Priority low.
