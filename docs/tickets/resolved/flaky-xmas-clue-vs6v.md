---
id: tw-vs6v
title: "Flaky: xmasGame.test.ts 'gives each scanner their own clue'"
kind: bug
created: 2026-12-06
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T23:03:40Z
---

## The ask

`src/routes/xmasGame.test.ts > game routes > gives each scanner their own clue, with no gift details` failed once on dev 476782a (2026-12-06 ~22:46 UTC) in a full `npx vitest run src client-xmas` run (1 failed, 1148 passed). The same test then passed 3 times on its own and in 2 more full runs. Nothing in that commit (tw-ezdk) touched server code, so it is a flake: likely order, timing or a shared-state or randomness dependency (clue choice, project day near a boundary, or parallel test files sharing a DB).

Find the cause and make the test deterministic. If no cause turns up within a reasonable look, mark it skipped with a comment naming this ticket.

## Acceptance

- The cause is named in the ticket thread, and the test is deterministic: 10 full runs green, or a seeded/fixed input that makes the case obvious.

## Notes

- Model: Sonnet (needs real diagnosis).
- Priority: after features (rule on flaky tests). The check script runs server tests (tw-94sf), so a flake can block a land; re-run the check once before suspecting the change.
- Out of scope: other tests.
