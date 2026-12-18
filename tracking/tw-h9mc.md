+++
id = "tw-h9mc"
title = "Xmas Terminal games: choose an answer (quiz, how well do you know)"
kind = "feature"
state = "built"
created_at = "2026-12-18T22:12:04.843Z"
updated_at = "2026-12-18T23:40:34.487751Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:choose-games",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.739358Z"
branch = "bridle/choose-games"
commit = "1552d236df81eab50460b17ba4a6717202dba759"
summary = "Quiz and How well do you know (styles 1 and 2) are playable. Round logic is in src/utils/xmasFinaleRounds.ts (registered in xmasFinaleKinds.ts), screens in client-xmas/src/finale/RoundViews.tsx. The run's step counts through pick/answer, guess and reveal; step deadlines are applied lazily by whoever asks next, with 1.5 s grace (no timers). Migration 0074 adds xmas_finale_runs.step_ends_at; player actions reuse xmas_finale_actions. API: POST /api/xmas/admin/finale/games/:id/add-time {step, endsAt}; GET /admin/finale gains round; /advance ends a round or moves on from a reveal, and the step after the last reveal solves the game. Choices made here: reveals wait for the Remote; no pick means a reveal with no points and no guessing; time limit applies to pick as well as guess; going back to an off-screen game gives its step the full time again; finishing early counts only revealed questions; an answer can't be changed once tapped. The vote (style 3) and later ideas are not built."
ticket = "h9mc"
+++

docs/tickets/open/xmas-choice-games-h9mc.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:21:04.304Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:21:04.580Z
Readied on the human's go, 2026-12-18: asked whether to mark tw-34ny, tw-h9mc and tw-ub5a ready, they said "We have plenty of time to build all of this" and that there is enough context to build: "Yes."

### note · external:advisor/xmas · 2026-12-18T22:21:14.739Z
priority: normal -> high

### note · agent:choose-games · 2026-12-18T23:40:34.487Z
built: 1552d236df81eab50460b17ba4a6717202dba759 (branch bridle/choose-games)
