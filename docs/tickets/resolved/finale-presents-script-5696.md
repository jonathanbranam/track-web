---
id: tw-5696
title: "Finale: a script that sets up the presents at the end on production"
kind: chore
created: 2026-12-24
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-24T12:49:02Z
---

## The ask

The human, via advisor/finale (12/24, 7:19 AM): "Yes release to production", for having the finale's games, box IDs, gift clues and module tags set up there. This ticket is the part with no page in the admin: a script the human runs once against production, today, after `load.ts --production --write`.

`scripts/xmas-finale/presents.ts`, modelled on `example-presents.ts` (which refuses production) and on `load.ts` / `run.ts` (login by TOKEN or EMAIL and PASSWORD, `--api`, `--production`, a dry run unless `--write`; use `targetProblem`).

What it does:

1. Reads a JSON file given with `--presents <path>`: `{ "puzzle": "Finale", "presents": [{ "player": "...", "gift": 1, "box": "XXXX", "paper": "..." }] }`. The real list is NOT committed; commit no family names, boxes or papers.
2. Checks before the first write, and refuses with a clear message if any fails: "Memory modules" exists and is not running; each player is in the family list; each box is a gift that exists, not retired, whose recipient is that player and whose number is the one given (say what it found instead); no player or box listed twice.
3. Finds or creates the story puzzle of that name, solved only by the admin.
4. For each present, finds or creates a clue of kind gift: that box, label "Finale: <player>", opens after that puzzle with `everyone: true`, no text for everyone, and the owner's own text: `This one's yours! It's box <box>, the one in <paper> paper. Open it now! -ELF`
5. Sets `marksPuzzle` on "Memory modules", sending all its other settings back unchanged.

Rules:

- Running it again changes nothing that is already right, and makes no second puzzle or clue.
- It never changes or deletes any other clue, puzzle, game or gift, never marks a puzzle, and never touches the finale or restore switch. It prints both switches, before and after.
- If a box already has another clue, it says so and leaves that clue alone.
- The dry run prints each thing it would add, with the full text, so that the human can read it.

Tests as `src/routes/xmasFinaleLoad.test.ts` does them: dry run writes nothing, write, second run, each refusal, other settings of "Memory modules" kept. Then a short section in `docs/xmas/finale-placeholder.md` under Production, with the commands. No server or client change, so no deploy.
