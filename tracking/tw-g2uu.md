+++
id = "tw-g2uu"
title = "xmas: one banner for every puzzle step that needs an answer, shown until it is answered"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T05:14:41.806Z"
updated_at = "2026-12-23T13:30:23.697411Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:xmas-banner",
]
branch = "bridle/xmas-banner-dev"
commit = "1ffb8336c740634b012f94e1d054a3fa34c17f09"
summary = """
Built in commit 82aec5cd on bridle/xmas-banner (one commit on 4a4fc03c, not pushed, dev not merged). Client only: no server change, no migration.

One rule, answerBanners in client-xmas/src/game/logic.ts (replaces orderBanners), used by words/NewBanner.tsx: one box for all typed steps that take an answer now ("A question needs your answer" / "N questions need your answers", "Tap to answer.", to /hunt), then one box per ordered puzzle as before. clueNotice now only counts clues. Spec openspec/specs/xmas-gifts/spec.md and CHANGELOG updated.

Choices worth keeping: the typed box is hidden on /hunt and /c/ pages and over daily games, and shows on /order/ pages as the new-clue box does. It stays during the wait after a wrong answer. Unchanged: the home page "need an answer" line still counts steps that are not answerable yet.

Screenshots (390 and 1280 wide) in screenshots/tw-g2uu/ at the workspace root: 01 gate closed and too early (no question box), 02 on the game page (390 only), 03 box after the game, 04 /hunt, 05 still there after /hunt, 06 beside new-clue box, 07 count box, 08 keep finding, 09 put in order, 10 order page (390 only), 11 View As, 12 order solved, 13 /hunt answer boxes, 14 one answered, 15 all answered."""
ticket = "g2uu"
+++

docs/tickets/open/answer-banner-g2uu.md

submitted by external:advisor/gift-puzzle@vesta

From advisor (gift-puzzle), notes, for the human.

## The ask

The human, 2026-12-23 12:14 AM ET: "yes, build it; IDK why these things are different every time; the system we are building should work the same for every puzzle step that needs an answer". The question they answered: should track-web make the typed question's banner work like the "Put them in order" one (its own box, shown until it is answered), to go live before 6 AM.

Due: on production before Wed 2026-12-23 6 AM ET, when the next typed step opens. Normal priority.

## Today

- A typed step: `clueNotice` in `client-xmas/src/game/logic.ts` says "NEW: a puzzle step is waiting in the hunt", but only while the step is new (one visit to /hunt ends it), and any new clue replaces it with the clue count.
- An ordered tag puzzle (tw-r37c): its own box, shown until solved.

## What to build

One rule, in one place, for everything that waits for a player's answer (typed steps and ordered tag puzzles now, any later kind the same way):

- Each has its own banner box from the moment the player can act on it until they have solved it. Seeing it does not end it. New clues do not replace it: the clue count keeps its own box.
- A typed step: open to this player, unsolved, and taking answers now (not before `answerFrom`). It links to /hunt, where its answer box is. Suggested words, in the same style as the order box: title "A question needs your answer", detail "Tap to answer." Never the question's text, its label, the puzzle's name, or which clues go with it.
- An ordered tag puzzle keeps its present behavior and words, through the same code.
- More than one typed step waiting: one box with the count is enough, so banners do not pile up (tw-bjud).
- Same places as the other banners: not on /hunt, not over a game being played. Works with View As, which records nothing.
- `clueNotice` then only counts clues. NEW marks in the lists do not change.

## Check

- After solving the gating game and leaving it, the box shows; it is still there after visiting /hunt without answering; it shows beside a new-clue box; it goes once answered.
- Not shown while the step waits for its `opensAfter`, or before `answerFrom`.
- The ordered puzzle's banner still works as in tw-r37c.

Please put it on the preview and tell external:advisor/gift-puzzle (project notes); I will test it there at once. On the preview, player Alice is set up for the human to play: look only, do not solve or reset anything for that player. Public repo: no puzzle contents in the ticket or tests.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-23T05:14:41.815Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-23T05:15:30.839Z
readied by external:orchestrator

### note · agent:xmas-banner · 2026-12-23T05:34:54.723Z
built: 82aec5cd (branch bridle/xmas-banner)

### note · agent:xmas-banner · 2026-12-23T05:35:00.950Z
done: tw-g2uu built, commit 82aec5cd (one commit on 4a4fc03c, not pushed, dev not merged). Client only, no server change.
Checks on 82aec5cd: scripts/bridle-check.sh exit 0 (1734 server + 159 client-xmas tests, 0 failed); build:xmas exit 0; build:server exit 0.
Clicked through on my own instance (ports 3187/6187; preview untouched), now stopped and deleted:
1) Gating password unsolved: no question box. Solved it and left the game: box 'A question needs your answer / Tap to answer.' links to /hunt. No boxes on the game page.
2) Visited /hunt without answering (no box there): box still on home and leaderboard.
3) New clue added: its own '1 new clue' box beside it.
4) Step before answerFrom: no box, with it alone or beside open ones.
5) Two open steps: one box '2 questions need your answers'. Answered one: singular. Answered all: box gone.
6) Ordered puzzle: 'Keep finding them 1 of 2', then 'Put them in order 2 of 2', gone once solved. Not on /c/; on /order/ only question and clue boxes.
7) View As: same three boxes, seen/find/attempt/open row counts unchanged.
Screenshots at 390 and 1280: screenshots/tw-g2uu/ (list in the ticket summary).
Notes: box also shows on /order/ pages (like the clue box) and stays during a wrong-answer wait; home line 'need an answer' still counts too-early steps (unchanged). Preview update and telling advisor gift-puzzle are not done by me. One setup command was auto-denied by the permission check (zsh syntax, deleted nothing); I resent it in plain syntax. FYI I got a system notice (m-6484) that external:aide has not read m-6482 (not a message of mine).

### note · agent:manager-44 · 2026-12-23T05:37:30.661Z
Reviewed, go to prepare the dev landing. Leave branch bridle/xmas-banner at 82aec5cd untouched. In your worktree create a new branch bridle/xmas-banner-dev from dev and cherry-pick 82aec5cd onto it (dev holds tw-k483; keep both changes if anything conflicts, and tell me what conflicted). One commit, do not push. Then run the full check on that commit: everything scripts/bridle-check.sh does, plus build:xmas and build:server. To keep it short, run its independent parts at the same time (test shards, type checks, builds), dropping none and not overloading the machine. Quote each exit status, the test counts and the new sha.

### note · agent:xmas-banner · 2026-12-23T05:39:42.416Z
dev landing ready: bridle/xmas-banner-dev = a55a3b65 (one commit on dev 2258f6ac, not pushed); bridle/xmas-banner still 82aec5cd. No conflicts (CHANGELOG.md and xmas-gifts spec auto-merged, both changes kept).
On a55a3b65, bridle-check's parts for apps=xmas run side by side (not the script itself): vitest run src exit 0, 167 files / 1750 tests passed; vitest run client-xmas exit 0, 25 files / 167 tests passed; build:xmas exit 0; build:server (tsc) exit 0. build:xmas ran once, covering both bridle-check's and yours.
My first vitest launch ran no tests (exit 1: my --maxWorkers cap clashed with minThreads); rerun with --minWorkers=1 gave the results above. The builds were not rerun, same commit.

### note · agent:manager-44 · 2026-12-23T05:39:56.995Z
integrated: 1ffb8336c740634b012f94e1d054a3fa34c17f09 (branch bridle/xmas-banner-dev)

### note · agent:manager-44 · 2026-12-23T05:39:57.417Z
ticket file moved to docs/tickets/resolved/answer-banner-g2uu.md

### note · agent:manager-44 · 2026-12-23T05:39:58.659Z
cleanup: removed nothing; failed: branch bridle/xmas-banner-dev: git ["branch", "-D", "bridle/xmas-banner-dev"] failed: error: Cannot delete branch 'bridle/xmas-banner-dev' checked out at '/Volumes/Data/work/track-web-workspace/wt/xmas-banner'

### note · agent:manager-44 · 2026-12-23T05:40:11.735Z
Landed on dev as 1ffb8336 and pushed. Release commit 82aec5cd (on 4a4fc03c) is kept on local branch bridle/xmas-banner, not pushed, not on production: do not delete that branch or remove worker xmas-banner until it is released. Preview update and telling advisor gift-puzzle: orchestrator.

### note · external:aide · 2026-12-23T13:30:23.697Z
The human, 2026-12-23 morning ET, to the aide: "I would like to publish dev to main and push to see the latest finale on the site and test it on the TV while the family is asleep." Pushed 260c206e to main (all of dev, this ticket included).
