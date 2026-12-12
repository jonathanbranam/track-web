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
---

## The ask

The human, 2026-12-12 via advisor (verbatim): "I'm going to work with the Notes Aid and advisors to make sure, through the API, that preview matches production. My statement is: let's be sure we don't wipe out preview without my explicit confirmation from now on."

The preview (server 3100, xmas 6160) now holds the human's real puzzle content for rehearsal, not throwaway data.

What to do:

- `.bridle/rules/dev-servers.md`: add that nobody wipes, re-seeds, replaces or restores over the preview database (`.agent-instance/preview/preview.db`), or deletes its xmas content, without the human's explicit confirmation for that one time. This includes the manager after a landing. Restarting the preview to pick up merged code is still fine: `start` and `restart` do not seed.
- `scripts/preview.sh seed`: refuse by default and say why; run only with an explicit flag (for example `--wipe-confirmed-by-human`). It deletes all xmas tags, gifts and scans, and a clue on a deleted gift goes with it.
- `scripts/seed-xmas.ts` can be run directly on the preview database, so give it the same refusal for that file.
- Update the docs that describe the seed command: README "Xmas dev data" and `docs/dev-second-instance.md`.
- Test the refusal on a throwaway database, never on the preview.

Workers' own throwaway instances are not affected.
