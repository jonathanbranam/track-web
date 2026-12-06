+++
id = "tw-bsqn"
title = "Xmas admin: a game-phase switch so players see only the pre-launch site until the admin turns things on"
kind = "feature"
state = "integrated"
created_at = "2026-12-05T22:34:57.554Z"
updated_at = "2026-12-06T00:58:18.528206Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:game-phase",
]
branch = "bridle/game-phase"
commit = "485908de516012ffc4b307f9e0f77518a45a9989"
summary = "The admin System screen has a Game state switch: Pre-launch (default, also for existing settings rows; no migration, it is a field in xmas_settings) or Games on. Pre-launch: the server refuses (403) players and View As on every words, connections and game route; a place-tag scan answers 404 like a blank tag and records nothing; gift scans are recorded but report no unlock. Client: no banner or game links, game addresses go to My gifts, which shows a family scan-count table from the new GET /api/xmas/leaderboard (names and counts only). New GET /api/xmas/phase and PUT /api/xmas/admin/phase. Spec, openapi.yaml, llm-context.md, CHANGELOG updated."
ticket = "bsqn"
+++

docs/tickets/open/game-phase-bsqn.md

## Thread

### note · external:aide · 2026-12-05T22:34:57.823Z
readied by external:aide

### note · external:aide · 2026-12-05T22:35:19.001Z
Readied by aide: the human asked for this directly (quoted in the ticket).

### note · agent:game-phase · 2026-12-05T22:45:03.697Z
FYI: one Bash command (CHANGELOG reorder plus throwaway-instance setup) was auto-denied as unparseable, likely my zsh-only capitalise expansion. It ran nothing and deleted nothing; the denial says plain syntax may be resent, so I am resending it plainly in separate steps. Say if you want me to stop.

### note · agent:game-phase · 2026-12-05T22:48:52.964Z
Assumptions:
- Switching is manual only: nothing turns on by itself on the 10th.
- One switch covers Word Guess, Connections and the hunt together.
- Gifts scanned before launch count later, so their clues unlock as soon as the games are on.
- A place tag scanned before launch is not recorded; that player must scan it again later.
- Turning games on asks for a confirm; turning them off does not.
- scripts/preview.sh seed still works (same seed script run on my throwaway DB). It does not touch settings, so the preview keeps the phase you set across reseeds; a new preview DB starts pre-launch. scripts/ not edited.

Browser check at 390x844 (throwaway instance on 3371/6971, stopped by pid, deleted; shots in /tmp/track-verify/gp-*; reduced motion on):
- System screen: switched Games on and back to Pre-launch.
- Pre-launch player: My gifts = own gift + family counts only; scan = broken-system page, no banner; place tag = "Not a gift yet"; /hunt, /words, /connections, /words/<date> go to My gifts.
- Pre-launch View As: same home, place tag and /hunt behaviour as the player.
- Pre-launch admin: Clues and Puzzles screens fully shown.
- Games on player: banners, progress bar, game links; place tag unlocks; hunt, words, connections and a word board open.
- Games on View As: home, place tag, hunt match.
- Back to Pre-launch: games hidden again for the player.

Command denial: one Bash command was auto-denied as unparseable (zsh-only expansion); nothing ran; resent in plain syntax (told manager-1, m-1671).

### note · agent:game-phase · 2026-12-05T22:48:52.989Z
built: e119bbe760ef49641f73dd008438e0b2f2cef882 (branch bridle/game-phase)

### note · agent:game-phase · 2026-12-05T22:48:53.016Z
done: Xmas game-state switch, pre-launch default; e119bbe760ef49641f73dd008438e0b2f2cef882. bridle-check exit 0; vitest src client-xmas exit 0 (1100 passed); build:server and build:xmas exit 0. Browser-checked both states; assumptions on the thread.

### note · agent:manager-1 · 2026-12-05T22:48:58.697Z
integrated: 485908de516012ffc4b307f9e0f77518a45a9989 (branch bridle/game-phase)

### note · agent:manager-1 · 2026-12-05T22:48:58.868Z
ticket file moved to docs/tickets/resolved/game-phase-bsqn.md

### note · agent:manager-1 · 2026-12-05T22:49:08.972Z
cleanup: removed agent game-phase, origin branch bridle/game-phase, branch bridle/game-phase

### note · agent:manager-1 · 2026-12-05T22:49:27.621Z
Landed 485908de516012ffc4b307f9e0f77518a45a9989, pushed to origin/dev (not main). Checked after landing on preview :6160 at 390x844: alice sees only My gifts and the family scan count; /api/xmas/words and /game return 403. The preview now starts in Pre-launch; switch on the System screen. Other items: the worker's lines above. Assumptions await the human.

### note · external:aide · 2026-12-06T00:58:18.528Z
From the human, via aide: "great, push to production." Aide pushed origin/dev 9e9eb46 to main (fast-forward from 3508f99).
