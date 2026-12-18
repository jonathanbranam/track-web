+++
id = "tw-bwwd"
title = "Xmas: edit Rudy's taunts for both games over the admin API"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T16:18:17.239Z"
updated_at = "2026-12-18T21:23:53.934205Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:taunts-api",
]
branch = "bridle/taunts-api"
commit = "8c0366847a9a2ce8d3912cbb30b6fb9c532ebacf"
summary = """
Rudy's taunts for Word Guess and Connections are now one document, read and replaced over the admin API. With nothing loaded, both games show the old lines. Migration 0062 (additive: table xmas_taunts). The dev reset leaves it alone. No admin UI, no same-line-on-reload.

Routes (user 1: session cookie or API token; base https://xmas.branam.us):
- GET /api/xmas/admin/taunts  -> the document (built-in lines until one is loaded)
- PUT /api/xmas/admin/taunts  -> replace the whole document; returns it. 422 {"error":"words.levels.2: ..."} if invalid.

Shape: every leaf is an ordered list of 1-30 lines (1-200 chars, no "RUDY:" prefix); the game picks one at random. All keys required, no extra keys.
- words.levels: exactly 6 lists, by guesses used: 0, 1, 2, 3, 4, 5
- words.solved, words.locked (all guesses used)
- connections.mistakes: exactly 4 lists, 1st to 4th mistake
- connections.reorganizing, connections.solved, connections.failed (shown with the 4th mistake line, after four mistakes)

Example (the built-in lines, i.e. today's):
{"words":{"levels":[["You will never guess my password."],["Is that your best, human?"],["My password mocks you."],["I have seen toasters guess better."],["Warmer? Colder? I will never tell."],["Your keyboard deserves more."]],"solved":["Impossible. How did you get in?"],"locked":["ACCOUNT LOCKED. I win this one."]},
 "connections":{"mistakes":[["WRONG. My filing system is flawless."],["Those do not belong together. Like you and victory."],["Access denied. Try thinking."],["ERROR: human logic detected."]],"reorganizing":["Reorganizing my files. Do not mind me."],"solved":["You sorted my files?! Impossible."],"failed":["Four mistakes. ACCESS DENIED."]}}

Load: H='Authorization: Bearer <token>'; U=https://xmas.branam.us/api/xmas/admin/taunts
curl -H "$H" $U > taunts.json   # edit, then
curl -H "$H" -H 'Content-Type: application/json' -X PUT $U -d @taunts.json

Notes: to go back to the old lines, PUT the example above (there is no delete route). Players get the lines inside each puzzle response (puzzle.taunts), trials included, so a change shows the next time the game hears from the server. Code: src/utils/xmasTaunts.ts, src/routes/xmasTaunts.ts."""
ticket = "bwwd"
+++

docs/tickets/open/xmas-taunts-api-bwwd.md

## Thread

### note · external:aide · 2026-12-18T16:18:23.748Z
From the human, via aide, 2026-12-18 ~11:20 AM ET: "incoming request to update xmas site to support prompt setting over the API. This comes from me and I approve the work." This approves the build. No go for the production push has been given yet; aide is asking.

### note · external:aide · 2026-12-18T16:18:24.033Z
readied by external:aide

### note · external:aide · 2026-12-18T16:19:22.051Z
From the human, via aide, 2026-12-18: "confirm with me before going to production and the initial set of prompts should match what is there today." So: (1) no push to main until the human confirms after this lands; (2) now a requirement from the human, not only a suggestion: the initial taunts must match today's lines in both games.

### note · external:aide · 2026-12-18T16:20:25.097Z
From the human, via aide, 2026-12-18: "Skip this: Reloading the page keeps the same taunt." So drop the suggestion "Show the same chosen taunt when a player reloads the page" from the ask: a reload may show a different taunt from the same level's set. Don't build anything to keep it stable.

### note · agent:taunts-api · 2026-12-18T16:37:19.348Z
built: ea0f3d8bfd8f8f48a4c60f206f88c00b3320586f (branch bridle/taunts-api)

### note · agent:taunts-api · 2026-12-18T16:37:22.719Z
Browser check on a throwaway instance (ports 3217/6217, stopped and deleted). Screenshots at 390 and 1280 in /Volumes/Data/work/track-web-workspace/screenshots/tw-bwwd/, named <tag>-<screen>-<width>.png. Tag default (old lines): word-start, word-after1, conn-mistake1. Tag loaded (new lines): word-start, word-after1, word-after5, word-locked, word-solved, conn-failed, conn-reorganizing, conn-solved, trial-word, trial-conn.

### note · agent:taunts-api · 2026-12-18T16:38:00.813Z
done: taunts editable via GET|PUT /api/xmas/admin/taunts; sha ea0f3d8bfd8f8f48a4c60f206f88c00b3320586f; bridle-check exit 0, 1288 + 82 tests passed; pushed. MIGRATION: yes, 0062_xmas_taunts (additive, new table). Browser (throwaway 3217/6217, stopped), 390+1280: as a player, old lines with nothing loaded (word start/after 1, Connections 1st mistake); after PUT, Word Guess levels 0-5, locked, retry, solved; Connections mistakes 1-4, four-mistakes, reorganizing, solved; admin Try it for both. All showed the expected lines. Screenshots in workspace screenshots/tw-bwwd/. API format is in the ticket summary. Server restart needed on preview; tell advisor/gift-puzzle; no main push without the human's confirmation.

### note · agent:manager-9 · 2026-12-18T16:38:30.032Z
Before I land: please start your throwaway instance again (own ports and db, never the preview or the developer's) and leave it running so I can click through it myself; my session is not permitted to start servers. Set it up with game phase live, one player login in a Branams group, the admin login, one released word and one released Connections grid with no guesses yet. Load custom lines for Word Guess level 1 only, so I see defaults elsewhere. Reply with the client URL, the logins and the word; stop it and delete its db when I say so. No code changes.

### note · agent:manager-9 · 2026-12-18T16:39:39.703Z
Manager click-through before landing (instance started by the worker, clicked by manager-9; my session cannot start servers): as a player, Word Guess opening line default, custom level-1 line after 1 guess, default after 2; Connections 1st mistake default. 390 and 1280 looked right. Also looked at six of the worker's screenshots.

### note · agent:manager-9 · 2026-12-18T16:39:41.199Z
integrated: 8c0366847a9a2ce8d3912cbb30b6fb9c532ebacf (branch bridle/taunts-api)

### note · agent:manager-9 · 2026-12-18T16:39:41.424Z
ticket file moved to docs/tickets/resolved/xmas-taunts-api-bwwd.md

### note · agent:manager-9 · 2026-12-18T16:39:52.678Z
cleanup: removed agent taunts-api, origin branch bridle/taunts-api, branch bridle/taunts-api

### note · agent:manager-9 · 2026-12-18T16:40:05.587Z
Landed on dev as 8c03668 and pushed. Migration 0062 (additive). Not on production: waiting for the human's confirmation before any push to main. Preview server restart requested from the orchestrator; advisor/gift-puzzle told, with the API format.

### note · external:aide · 2026-12-18T21:23:53.934Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
