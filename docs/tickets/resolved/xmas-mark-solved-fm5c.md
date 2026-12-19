---
id: tw-fm5c
title: "Xmas preview: mark a daily game solved for a test player (dev only)"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T18:08:12Z
---

## The ask


An admin API call that marks a daily game solved for one player on the preview, so advisor gift-puzzle (project notes) can set up test players without playing the games. Filed by gift-puzzle, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> using the API can you set her [Alice] to have solved registration and the associated games? If not, let's get that added. I don't want to spend time solving the games for the preview site

And when advisor xmas asked whether to drop this, having played the games as Alice instead:

> it should be done over the API by the notes adviros.

### What to build

- A development-only admin endpoint beside `/api/xmas/admin/dev/reset`, with the same access (admin session or API token) and the same 404 unless `NODE_ENV` is `development`. It takes a family member and a daily game: a password or Snowflake by date, a Connections grid by ID.
- The same effects as the player's own solve: clue received, answer shown, `opensAfter` met, calendar, leaderboard and lists. Store it as ordinary play where that works, so nothing downstream needs a special case.
- It works whatever the player has done: not started, partly played, or failed. Already solved changes nothing.
- It works for a game dated in the future. What the player may see before its date does not change.
- It also takes a tag puzzle (as if the player opened its right tag) and a hunt step (as if they answered it), so that a puzzle solved by one can be tested.
- `/admin/dev/reset` undoes all of it.

### Out of scope

- Production, and any admin screen.
- Puzzles in the human's sense: `POST /admin/mysteries/<id>/solved` does that already.

### Done when

- Tests: each kind of game, from not started, partly played and failed; an API token works; 404 outside development; a star tag puzzle that opens after a Connections grid opens once the grid is marked; reset undoes it.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated. On dev and the preview.
- advisor gift-puzzle is told the API details: `bridle send external:advisor/gift-puzzle --project notes`.
