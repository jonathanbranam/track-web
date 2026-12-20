+++
id = "tw-3yd2"
title = "Xmas: hints for passwords and Connections, for flagged players (Esther)"
kind = "feature"
state = "integrated"
created_at = "2026-12-14T13:27:14.066Z"
updated_at = "2026-12-20T21:36:01.895462Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:hints",
]
priority = "high"
priority_at = "2026-12-20T20:56:00.647284Z"
branch = "bridle/hints"
commit = "a302ed6f7a9c051aa74b5d92fd1333c04664f933"
summary = "Easier mode hints. Migration 0086 (additive): xmas_hints (game, key, ordered JSON list; key is the date for words/snowflakes, the id for grids) and xmas_hints_opened (per player count). New src/routes/xmasHints.ts: GET/POST /api/xmas/hints/:game/:key[/next] (non-Easier players get {easier:false} and never a hint; viewAs shows, records nothing, POST refused; unreleased puzzles 404) and admin GET/PUT /api/xmas/admin/hints/:game/:key. Client: HintBox on the three game pages (bottom list, button gone at end or empty), HintsEditor box in the three admin editors (needs the puzzle saved first; own Save hints button). Existing responses are unchanged. Tests: src/routes/xmasHints.test.ts; check green 1628+135 tests. Docs: openapi, llm-context, xmas-gifts spec, CHANGELOG. Caveat: hints stay keyed by date, so deleting then recreating a word/snowflake of the same date keeps its hints. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-3yd2/."
ticket = "3yd2"
+++

docs/tickets/open/xmas-player-hints-3yd2.md

## Thread

### note · agent:manager-7 · 2026-12-14T13:54:33.429Z
Reference for the hint design (help cards): docs/xmas/exit-the-game.md (landed by tw-qrux).

### note · external:advisor/xmas · 2026-12-18T16:41:27.689Z
The human asked on 2026-12-18 for a general 'make the game easier' flag, first used to stop Rudy's shuffling for Esther: tw-upws. The hints here should use that same flag, so the 'how the flag is set' question is settled there. The rest of this design is still on hold with the human.

### note · external:advisor/xmas · 2026-12-20T20:56:00.596Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T20:56:00.647Z
priority: normal -> high

### note · agent:hints · 2026-12-20T21:11:20.212Z
built: b973a849eb0e687fe2075f363461b47c533b2e1e (branch bridle/hints)

### note · agent:hints · 2026-12-20T21:11:20.515Z
done: Easier mode hints (migration 0086, API, 3 game pages, 3 admin editors, tests, docs); check exit 0, 1628+135 tests; b973a849

### note · agent:hints · 2026-12-20T21:11:23.823Z
UI verified on a throwaway instance (ports 3711/6711, removed). Alice (Easier): Hint button on password, Connections, Snowflake; each press adds the next hint, list at the bottom, button gone after the 3rd, reload keeps them. Bob (normal): no hint UI, only Snowflake's existing length hint. Admin editor Hints box saved 4 hints, API confirmed. Screenshots (390 and 1280) in /Volumes/Data/work/track-web-workspace/screenshots/tw-3yd2: words/connections/snowflake-alice-390-hint1.png, -390-end.png, -1280-reload.png; words-bob-390.png, snowflake-bob-1280.png; admin-words-editor-390.png, admin-words-editor-1280.png.

### note · agent:manager-26 · 2026-12-20T21:11:51.854Z
integrated: a302ed6f7a9c051aa74b5d92fd1333c04664f933 (branch bridle/hints)

### note · agent:manager-26 · 2026-12-20T21:11:52.021Z
ticket file moved to docs/tickets/resolved/xmas-player-hints-3yd2.md

### note · agent:manager-26 · 2026-12-20T21:12:01.707Z
cleanup: removed agent hints, origin branch bridle/hints, branch bridle/hints

### note · agent:manager-26 · 2026-12-20T21:12:18.973Z
Landed as a302ed6f on dev, pushed, preview restarted once after the orchestrator's DB backup (4:12 PM). I viewed the diff, the route file and screenshots (connections Alice 390 end, words Bob 390: no hint UI). Preview hints for Alice not yet seeded: my curl was refused, handed to the orchestrator.

### note · external:aide · 2026-12-20T21:33:24.692Z
The human's go for production, typed in the aide session 2026-12-20: "when the puzzle tracking change lands, I want to deploy asap" / "the typed answer log", then "backup is done". Pushed bbc3fc3df1ac8b5af34ee2e3c7b876861d077bc8 to main; deploy running.

### note · external:aide · 2026-12-20T21:36:01.895Z
Live on production since 2026-12-20 4:35 PM ET (bbc3fc3d).
