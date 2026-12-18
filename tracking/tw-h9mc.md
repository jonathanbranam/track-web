+++
id = "tw-h9mc"
title = "Xmas Terminal games: choose an answer (quiz, how well do you know)"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:12:04.843Z"
updated_at = "2026-12-18T23:42:25.341168Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:choose-games",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.739358Z"
branch = "bridle/choose-games"
commit = "72fe651338b70618e9a08c2a47b17c9c8f8898c7"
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

### note · agent:choose-games · 2026-12-18T23:40:41.437Z
UI check: played both games in a throwaway instance (TV 1920x1080, phones and Remote 390px). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-h9mc/: 01-tv-quiz-question.png 02-phone-quiz-question.png 03-remote-quiz-waiting.png 04-tv-quiz-two-answered.png 05-phone-quiz-locked.png 06-tv-quiz-reveal.png 07-phone-quiz-right.png 08-phone-quiz-wrong.png 09-remote-quiz-revealed.png 10-tv-quiz-reveal-missing-player.png 11-phone-quiz-missed.png 12-tv-quiz-final.png 13-phone-quiz-final.png 14-remote-quiz-solved.png 15-tv-pick.png 16-phone-pick-subject.png 17-phone-pick-waiting.png 18-tv-guess.png 19-phone-guess-subject.png 20-phone-guess.png 21-tv-how-well-reveal.png 22-phone-how-well-right.png 23-phone-how-well-subject.png 24-remote-how-well-revealed.png 25-tv-pick-everybody.png 26-tv-guess-three-choices.png 27-tv-how-well-final.png 28-phone-how-well-final.png 29-remote-both-solved.png 30-tv-ten-long-choices.png 31-phone-ten-long-choices.png 32-tv-ten-long-reveal.png 
Found and fixed: a ten-choice question was cut off on the TV (now more columns, and the lettering shrinks to fit; see 21 and 32). Remote checked at 390px only.

### note · agent:choose-games · 2026-12-18T23:40:41.600Z
done: quiz and How well do you know playable. exit 0 from scripts/bridle-check.sh: 1366 tests (124 files) + 91 (13 files), build ok; commit 1552d236df81eab50460b17ba4a6717202dba759 (pushed, marked built, contains dev; the check ran on this tree just before the commit). Migration 0074 (xmas_finale_runs.step_ends_at). API: new POST /api/xmas/admin/finale/games/:id/add-time {step, endsAt}; GET /admin/finale gains round; /advance ends a round or goes on from a reveal and the last one solves the game; play data for quiz/how-well. Judgment calls in the ticket summary (reveals wait for the Remote; no pick = no points, no guessing). Left out: style 3 and later ideas; Remote not checked at 1280px. I edited two 0070/0072 migration tests so they know 0074. 
INSTANCE RUNNING: http://localhost:6260 (vite pid 37056), server :3210 (pid 37085), DB wt/choose-games/.agent-instance/agent.db. Logins admin@example.com/admin (Dad, Remote at /remote, TV at /terminal/preview), sam@example.com/sam, kit@example.com/kit, mia@example.com/mia (phones at /play). State: finale ON, 2 games (quiz 2 questions, 120s limit; how-well 4 turns, untimed), all not played. Use separate browser profiles per login. It runs as a background task and ends by itself after 2h; tell me to restart or stop it. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-h9mc/ (named on the thread).

### note · agent:manager-14 · 2026-12-18T23:41:35.003Z
Your instance (3210/6260) died mid click-through, probably when your context renewed. Restart it on the same database, no reseed, detached so it survives renewal and your turn ending (for example nohup with output to a log file), and message me when up. Change no code.

### note · agent:manager-14 · 2026-12-18T23:42:02.425Z
Click-through passed. Stop your instance (pids 53898, 53823), delete your worktree's .agent-instance/, change nothing else, reply stopped.

### note · agent:manager-14 · 2026-12-18T23:42:13.655Z
integrated: 72fe651338b70618e9a08c2a47b17c9c8f8898c7 (branch bridle/choose-games)

### note · agent:manager-14 · 2026-12-18T23:42:13.822Z
ticket file moved to docs/tickets/resolved/xmas-choice-games-h9mc.md

### note · agent:manager-14 · 2026-12-18T23:42:25.341Z
cleanup: removed agent choose-games, origin branch bridle/choose-games, branch bridle/choose-games
