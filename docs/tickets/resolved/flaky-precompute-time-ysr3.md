---
id: tw-ysr3
title: "Flaky test: talks precompute asserts 50 ms wall-clock time"
kind: fix
created: 2026-12-21
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-21T14:06:05Z
---

## The ask

The test "is deterministic across runs and never waits on real time" failed once on 2026-12-21 in `scripts/bridle-check.sh` on `bridle/opened-clue` (4946994b; 1 failed, 1645 passed) and passed on the other runs. The change there did not touch it. The failure output was not kept, so which of the two files failed is not known.

The name is in two files, and both assert `expect(elapsed).toBeLessThan(50)`:

- `client-talks/src/talk-apparatus/precompute.test.ts:30`
- `client-talks/src/talk-rpg/precompute.test.ts:69`

Likely cause (inferred, not reproduced): the machine was busy with three builds, so two runs took over 50 ms.

## Wanted

In both files, check "never waits on real time" without measuring wall-clock time: for example, use fake timers and assert that none is pending after the run (`vi.getTimerCount()` is 0). Keep the determinism check. Test files only.

## Done when

- Neither test reads the clock, and both pass.
- The server and client-talks type checks pass.
