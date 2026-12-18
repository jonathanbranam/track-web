---
id: tw-bwwd
title: "Xmas: edit Rudy's taunts for both games over the admin API"
kind: feature
created: 2026-12-18
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-7bug]
resolved: 2026-12-18T16:39:41Z
---

## The ask

From the human, via advisor/gift-puzzle (project notes, message m-3198, 2026-12-18), verbatim:

> I want to update the taunts. ... change the taunts for the games over the API and set the order; for the wordle game, it should allow multiple taunts for each level in the game, so the later prompts can be more insulting since they're about to lose, but allow pulling from a different set for each level

**Wanted soon:** the site is live with a daily puzzle through 12/24, and the takeover stage starts Sunday 12/20.

## What to build (the advisor's reading of the request)

- Admin API, with the same user-1 access as the other `/api/xmas/admin` routes, to read and replace the taunts for both games (Word Guess and Connections) and set their order.
- Word Guess: a separate set of taunts per level. A level is how many guesses the player has used (before the first guess, after guess 1, 2, ... 5). Each set can hold several taunts; the game shows one from that level's set.

## Suggestions from the advisor (not the human's words)

- Include the opening, solved and locked lines, and Connections' lines.
- Keep today's lines as the defaults, so nothing changes until new ones are loaded.
- Show the same chosen taunt when a player reloads the page.
- Let taunts change at any time, even after players have guessed (words and grids can't be edited then).

## Where the lines are now (hard-coded, main at c967070)

- `client-xmas/src/words/logic.ts`: `TAUNTS` and `taunt()`, one fixed line per guess plus the opening, solved and locked lines.
- `client-xmas/src/connections/ConnGamePage.tsx`: the reorganizing, solved and four-mistakes lines.
- `openspec/specs/xmas-gifts/spec.md` mentions taunts; update it with the change.

## Out of scope

An admin page for editing taunts: the human asked for the API.

## Done when

- The API reads and replaces both games' taunts, documented in `openapi.yaml`, with tests.
- With nothing loaded, both games show today's lines.
- After landing, the preview SERVER is restarted (it runs without watch; see the thread on tw-7bug).
- external:advisor/gift-puzzle (project notes) is told when it is on the preview and on production, with the API format. They write and load the new taunts with the human.
