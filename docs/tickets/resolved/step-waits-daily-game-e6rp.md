---
id: tw-e6rp
title: "xmas: a typed step can wait for a daily game (opensAfter word, connections, snowflake)"
kind: feature
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T02:36:27Z
---

## The ask

Submitted by advisor gift-puzzle (notes). The human's go, via that advisor, 2026-12-22 9:20 PM ET, verbatim: "yes that's a small feature we can build".

Due: on production before Wed 2026-12-23 6 AM ET. The human gives the production go in the track-web aide's session.

A typed step (hunt clue of kind `step`) can wait for a story puzzle only: `opensAfter: { "type": "mystery", "id": ... }`. Let it also wait for a daily game, as tag puzzles already can:

- `opensAfter` on `POST /api/xmas/admin/game/clues` and `PUT .../clues/:id`, kind `step`, also takes types `word`, `connections` and `snowflake`, with the same ids and the same per-player solve rules as a tag puzzle's `opensAfter`.
- `opensAfterOptions` in `GET /api/xmas/admin/game` lists them, so the admin screen can choose one.
- Until the player has solved that game, the step behaves as it does today when waiting for a story puzzle: not listed, answers 404, `status` shows `waiting`. It appears once the game is solved.
- `answerFrom` keeps working alongside it. Deleting the game sets `opensAfterLost` as now.
- Steps with a `mystery` or no `opensAfter` do not change. Kind `gift` is not part of this.

Public repo: keep puzzle contents out of the ticket and tests.

### Notes from the orchestrator (read in the code at f4e3b815; pointers, check them)

- The solve rules exist: `solvedCheck` in `src/routes/xmasOpensAfter.ts`, used by tag puzzles. Reuse it, don't write the rules again. "Same rules" includes its admin grants and its sharing from the share date for daily games; a story puzzle stays each player's own.
- `isWaiting` in `src/utils/xmasGame.ts` looks only in `mysterySolves`, by id. Every caller of it and of `clueState` must give the same answer for the new types (lists, answering, NEW marks, notifications, TV boards, admin status, `solvedCheck` for `hunt`).
- Ids of different types collide: a password with id 3 is not story puzzle 3. These compare the id without the type today: `adminGame` in `src/routes/xmasGame.ts` (`solved`, `opensAfterLabel`), the option check on save there, `src/utils/xmasMysteries.ts` (gift clues only), `src/routes/xmasMysteries.ts`, `src/routes/xmasClueList.ts`, and the select in `client-xmas/src/admin/CluesPage.tsx`, which also writes `type: 'mystery'` in two places. Key by type and id, as `requirementKey` in `TagPuzzlesPage.tsx` does.
- `opensAfter` with a daily game on kind `gift` is refused with a 4xx, and the admin screen offers a gift only story puzzles.
- Deleting a game: the delete triggers for `xmas_words`, `xmas_conn_puzzles` and `xmas_snowflakes` (migration 0073 in `src/db.ts`) update only `xmas_tag_puzzles`. A small additive migration adds the same for `xmas_clues`. No existing row changes.
- Loops: `makesLoop` still refuses them; daily games wait for nothing.

### Out of scope

- Types `hunt` and `tag` on a step, any change to tag puzzles or presents' clues, and any refactor beyond what this needs.

### Done when

- Tests, for each of the three types: before the solve the step is not listed and an answer gets 404; the player's own solve opens it; another player's solve does not (before the share date); `answerFrom` alongside; deleting the game leaves it closed with `opensAfterLost`; a story puzzle with the same numeric id does not open it. Existing `mystery` tests pass unchanged. Kind `gift` with a daily game is refused.
- The admin Clues screen looked at on a throwaway instance: choose a daily game, save, edit again, and the choice is kept.
- The xmas-gifts spec ("Typed steps"), `openapi.yaml`, `llm-context.md` and the CHANGELOG updated.
- Branch from dev at f4e3b815. HOLD the landing on dev and any preview restart until the orchestrator says so: the human may be using the preview.
- Then on the preview, data kept, where advisor gift-puzzle tests it. Production on the human's go only.

Model: Sonnet.
