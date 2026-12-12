---
id: tw-9dg2
title: "Xmas: development-only API to reset players' scans, puzzles, clues and unlocks"
kind: feature
created: 2026-12-12
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-ebhh]
related: [tw-ebhh]
resolved: 2026-12-12T15:50:28Z
---

## The ask

The human, 2026-12-12 via advisor (verbatim):

> Look through the clues, puzzles, games, as well as the gift scanning. For now, I'd like an ability where we can add a gate for these calls in the API that verify we're in development. We should have that environment variable on track-web on the server set from the environment. If not, be sure it's set. In the development server, we should allow through the API. This doesn't have to be buttons on the website because I'll probably go through the agent for this for now. We need at least endpoints on the API that would let me say: reset Alice's gifts; gift views; reset Alice's clues and puzzles; reset all the clues and puzzles for the whole family; just look through everything. Let's add an undo, a remove, or a clear history for all of those, and gate them all to the development server.

Why: the human plays the real puzzles on the preview before they go to production, and needs to reset players and replay. API only, no buttons.

### The gate

- Today production sets `NODE_ENV=production` (`ecosystem.config.cjs`); the preview sets nothing, so "not production" is the only test there is. Don't use that: an unset variable would open the gate.
- Allow these routes only when `NODE_ENV` is exactly `development` (add `isDev` beside `isProd` in `src/env.ts`). Anything else, including unset, answers 404.
- Set `NODE_ENV=development` where `scripts/preview.sh` starts the server, and in the root `npm run dev` script if it isn't set there. No change to production's config.
- Same access as the other `/api/xmas/admin/*` routes: user 1 by session cookie or API token.

### What can be reset

For one player or the whole family, any one or more of these, or all of them:

| Kind | Clears |
|---|---|
| scans | `xmas_scans` (gifts scanned) |
| words | `xmas_word_guesses`, `xmas_word_seen` |
| connections | `xmas_conn_guesses` (with retries), `xmas_conn_seen` |
| clues | `xmas_clue_finds` from scans and answers, `xmas_clue_attempts`, `xmas_clue_seen` |
| unlocks | what the admin gave: `xmas_word_grants`, `xmas_conn_grants`, `xmas_clue_finds` with source `admin`; and, for the whole family only, `xmas_gift_failsafes` |
| visits | `xmas_visits` (page views on the Activity screen) |

- Optionally limit a reset to one item (one gift, word date, grid or clue), so a single scan, game or unlock can be undone.
- Suggested shape: `POST /api/xmas/admin/dev/reset { who: <userId> | "family", what: [kinds] | "all", item? }`, answering with how many rows of each kind were removed. The worker may choose a clearer one.
- Clearing scans or failsafes also clears the puzzle's `started_at`; it starts again by itself if enough presents are still found.
- One transaction. An unknown player, kind or item is refused and removes nothing.

### Never touched

Content: gifts, tags, words, extra words, grids, clues and their texts, all settings and the game phase. A reset clears play history only, so it is not the wipe that tw-ebhh forbids. Agents still run one on the preview only when the human asks for it; say so in the `dev-servers` rule.

### Checks and docs

- Tests: each kind for one player leaves other players and all content unchanged; whole family; one item; a replay works after a reset; 404 with `NODE_ENV` unset and with `production`; 403 for another user's token.
- Try it only on a throwaway instance, never on the preview's data.
- Document in `openapi.yaml`, `llm-context.md` (with example calls, for the notes aide) and the xmas-gifts spec.

Land after tw-ebhh: both change `scripts/preview.sh` and the `dev-servers` rule.
