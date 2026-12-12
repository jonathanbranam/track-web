---
id: tw-ebhh
title: "Preview: never wipe or re-seed its data without the human's explicit confirmation"
kind: chore
created: 2026-12-12
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-12T15:45:01Z
---

## The ask

The human, 2026-12-12 via advisor (verbatim): "I'm going to work with the Notes Aid and advisors to make sure, through the API, that preview matches production. My statement is: let's be sure we don't wipe out preview without my explicit confirmation from now on."

The preview (server 3100, xmas 6160) now holds the human's real puzzle content for rehearsal, not throwaway data.

What to do:

- `.bridle/rules/dev-servers.md`: add that nobody wipes, re-seeds, replaces or restores over the preview database (`.agent-instance/preview/preview.db`), or deletes its xmas content, without the human's explicit confirmation for that one time. This includes the manager after a landing. Restarting the preview to pick up merged code is still fine: `start` and `restart` do not seed.
- `scripts/preview.sh seed`: always print the message below and exit non-zero before anything happens. No flag, environment variable or prompt gets past it. (Seeding deletes all xmas tags, gifts and scans, and a clue on a deleted gift goes with it.)
- `scripts/seed-xmas.ts` can be run directly on the preview database, so it refuses that file the same way (in `checkSeedTarget`), however the path is given: relative, absolute or through a symlink. It still works on throwaway databases.
- The message, roughly: "Refused: the human is using the preview to test real production puzzles. Do not wipe or re-seed it, and do not work around this. If you think it must be reset, stop and ask the human."
- Update the docs that describe the seed command: README "Xmas dev data" and `docs/dev-second-instance.md`.
- Test the refusal on a throwaway database, never on the preview: do not run either script against the real preview.db, not even to show that it refuses.

Workers' own throwaway instances are not affected.

## Why there is no override flag

The human, 2026-12-12 via advisor (verbatim): "We could just literally add an exit to the script before anything happens, or update the script to say, 'Explain that the human is using preview for testing live production data, so you shouldn't be doing this.' To confirm, ask the human for his first dog's name or something." An agent could pass a flag itself, and a stored answer would be readable by agents, so neither is built. If the human wants a reset, the guard is changed then, on their explicit word.
