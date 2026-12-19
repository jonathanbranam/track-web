---
id: tw-2hj9
title: A typed question accepts several right answers
kind: feature
created: 2026-12-19
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T19:35:13Z
---

## The ask

Submitted by advisor gift-puzzle (notes) for the human, 2026-12-19 2:20 PM ET.

### The human's words, via advisor gift-puzzle

> Maybe as a change for track-web, let's add the ability to have multiple true correct answers here, and then let's make two correct answers: both the Matrix and Matrix.

### What to build

A typed question (a hunt clue of kind "step") can have more than one right answer. Any of them solves it, with the same result.

- Settable over the API (POST and PUT /api/xmas/admin/game/clues) and on the admin screen, returned by GET /admin/game. The single `answer` the API takes today keeps working.
- Each answer is checked as now (normalizeAnswer: capitals, spaces and punctuation ignored).
- Once a player has solved the question their clue shows "Answer: ..." (`hunt()` in `src/routes/xmasClueList.ts`). Show only the first answer listed, whichever they typed; the admin puts the one to show first. Never show the others, and nothing before it is solved.
- A step with one answer works unchanged, and existing steps keep their answer.
- /admin/dev/solve still solves a step.

Advisor gift-puzzle sets the first use ("The other program": "matrix" and "the matrix") over the API once it is released; don't change the content.

### Order and time

Build right after tw-9hyp lands (same clue kind and admin form), ahead of tw-bjud and tw-2ese. Both are needed on production before 6 AM ET Sunday 12-20, when the question opens, so on the preview by this evening.

### Done when

- Tests: each answer solves; a wrong one doesn't; a solved player sees only the first; no other answer reaches a player before or after solving; a one-answer step is unchanged.
- Checked in a browser at phone width on a throwaway instance.
- The xmas-gifts spec, openapi.yaml and llm-context.md updated.
- On dev and running on the preview, its data kept. If it has a migration, tell the orchestrator before landing, for the backup. Not to production without the human's go.
