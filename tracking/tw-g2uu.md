+++
id = "tw-g2uu"
title = "xmas: one banner for every puzzle step that needs an answer, shown until it is answered"
kind = "feature"
state = "built"
created_at = "2026-12-23T05:14:41.806Z"
updated_at = "2026-12-23T05:34:54.723359Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:xmas-banner",
]
branch = "bridle/xmas-banner"
commit = "82aec5cd"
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
