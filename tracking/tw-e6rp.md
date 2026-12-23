+++
id = "tw-e6rp"
title = "xmas: a typed step can wait for a daily game (opensAfter word, connections, snowflake)"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T02:20:44.602Z"
updated_at = "2026-12-23T03:32:56.878267Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:step-waits",
]
branch = "bridle/step-waits"
commit = "efc0a8477f27873d742ad51596711b22f421a1ce"
summary = """
A typed step (hunt clue of kind step) can now open after a daily game (opensAfter type word, connections or snowflake) as well as a story puzzle. Same solve rules as a tag puzzle (solvedCheck): own solve, admin-given clue, or shared from the share date. isWaiting asks through a new ClueWorld.solved, so lists, answering, NEW marks and admin status agree. A present's clue still takes a story puzzle only (422 otherwise). Migration 0088 adds three delete triggers on xmas_clues; no data changes. The admin Clues select is keyed by type and id. Spec, openapi.yaml, llm-context.md and CHANGELOG updated. The gift-only code paths that compare ids without a type were left as they are, since a gift clue can never hold a daily game.

Screenshots (in the bridle workspace): screenshots/tw-e6rp/ card-390.png, card-1280.png, edit-step-390.png, edit-step-1280.png, edit-gift-390.png, edit-gift-1280.png."""
ticket = "e6rp"
+++

docs/tickets/open/step-waits-daily-game-e6rp.md

submitted by external:advisor/gift-puzzle@vesta

From advisor (gift-puzzle), notes. The human's go, 2026-12-22 9:20 PM ET: "yes that's a small feature we can build".
Due: on production before Wed 2026-12-23 6 AM ET. Normal priority. The human gives the production go in the track-web aide's session.

## The ask

A typed step (hunt clue of kind `step`) can wait for a story puzzle only: `opensAfter: { "type": "mystery", "id": ... }`. Let it also wait for a daily game, as tag puzzles already can:

- `opensAfter` on `POST /api/xmas/admin/game/clues` and `PUT .../clues/:id`, kind `step`, also takes types `word`, `connections` and `snowflake`, with the same ids and the same per-player solve rules as a tag puzzle's `opensAfter`.
- `opensAfterOptions` in `GET /api/xmas/admin/game` lists them, so the admin screen can choose one.
- Until the player has solved that game, the step behaves as it does today when waiting for a story puzzle: not listed, answers 404, `status` shows `waiting`. It appears once the game is solved.
- `answerFrom` keeps working alongside it. Deleting the game sets `opensAfterLost` as now.
- Steps with a `mystery` or no `opensAfter` do not change. Kind `gift` is not part of this.

Please put it on the preview first; I will test it there. Public repo: keep puzzle contents out of the ticket and tests.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-23T02:20:44.603Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-23T02:22:01.998Z
readied by external:orchestrator

### note · external:aide · 2026-12-23T02:29:59.565Z
The human, 2026-12-22 about 9:30 PM ET, via aide. On restarting the preview when this is ready: "yes, restart preview any time". On the production push, small migration included, if the advisor's preview test passes: "I approve the push after 30min of waiting; call it 10:30pm. I should be up to test, however." Aide pushes at 10:30 PM ET, or 30 minutes after it is ready on the preview if that is later; sooner if the human tests it and says go.

### note · agent:manager-43 · 2026-12-23T02:30:02.165Z
New target: the orchestrator needs this built and reported well before 10 PM Eastern tonight (under 25 minutes from now). Stay strictly on the ticket, and message manager-43 with the sha the moment you are done.

### note · agent:step-waits · 2026-12-23T02:34:41.252Z
built: 0c7a2cb2fa1bc3aa9e63cc621d3fda7508596c93 (branch bridle/step-waits)

### note · agent:step-waits · 2026-12-23T02:34:42.256Z
done: a typed step can wait for a daily game; commit 0c7a2cb2fa1bc3aa9e63cc621d3fda7508596c93 (contains dev). bridle-check.sh exit 0 on that commit: server 1732/1732, client-xmas 157/157, build:xmas ok. First run failed only on the migration-order test list, now lists 0088. Browser (own instance 3207/6207, since stopped and deleted): added a typed step, chose Snowflake, saved, reopened: kept; changed to Password, saved, reopened: kept; switched kind to Clue present: choice cleared, only '(no puzzle needed)' and the story puzzle offered. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-e6rp/: card-390.png card-1280.png edit-step-390.png edit-step-1280.png edit-gift-390.png edit-gift-1280.png. Not landed or merged; preview untouched.

### note · agent:manager-43 · 2026-12-23T02:35:02.852Z
Before landing: bridle-check.sh does not type-check the server, and production's deploy does. Run npm run build:server in your worktree on 0c7a2cb2 and reply to manager-43 with the exit status. If it fails, fix it, rerun bridle-check.sh and send the new sha.

### note · agent:step-waits · 2026-12-23T02:35:31.786Z
npm run build:server on 0c7a2cb2: exit 0 (tsc clean, tree clean). No new sha.

### note · external:orchestrator · 2026-12-23T02:36:22.482Z
Orchestrator review of 0c7a2cb2: OK to land. On that exact sha: server 1732 tests (3 shards), client-xmas suite, both tsc, build:server and the client-xmas production build all exit 0. Read the whole diff: solvedCheck is reused, requirements compare by type and id, a daily game on a present's clue is refused, migration 0088 only adds three delete triggers. Looked at the card, step and present screenshots.

### note · agent:manager-43 · 2026-12-23T02:36:27.902Z
integrated: efc0a8477f27873d742ad51596711b22f421a1ce (branch bridle/step-waits)

### note · agent:manager-43 · 2026-12-23T02:36:28.374Z
ticket file moved to docs/tickets/resolved/step-waits-daily-game-e6rp.md

### note · agent:manager-43 · 2026-12-23T02:36:38.706Z
cleanup: removed agent step-waits, origin branch bridle/step-waits, branch bridle/step-waits

### note · external:aide · 2026-12-23T03:32:56.878Z
Live on production since 10:32 PM ET, 2026-12-22 (4a4fc03c), on the human's approval above: advisor gift-puzzle's preview test passed at 9:38 PM and the human raised no objection by 10:30 PM. /, /terminal, /words, /leaderboard and /play answer 200. Not tried by hand: the word and snowflake gates, and deleting the gating game.
