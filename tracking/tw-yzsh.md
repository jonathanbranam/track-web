+++
id = "tw-yzsh"
title = "Xmas: a present's clue leaves Open clues once the present is marked opened"
kind = "feature"
state = "integrated"
created_at = "2026-12-21T12:47:35.871Z"
updated_at = "2026-12-21T13:56:16.534827Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:opened-clue",
]
branch = "bridle/opened-clue"
commit = "5d9e85e13e691660c2b5191923d4b4ac9143ccdc"
summary = "A present's (gift) clue now leaves Open clues and is not NEW once its present is marked opened (src/utils/xmasMysteries.ts clueSorting; also the TV board's shared clues). A player who solved its opensAfter puzzle reads it on that solved page. Judgment call beyond the ticket: a holder with no such page (no opensAfter, or admin unlock/failsafe) finds it under Used clues. /game/seen skips opened presents' clues, so clearing opened makes an unread one NEW again. Server only, no migration."
ticket = "yzsh"
+++

docs/tickets/open/opened-present-clue-yzsh.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

A present's clue (clue kind `gift`) should leave a player's Open clues by itself once that present is marked opened.

The human, 2026-12-21 7:47 AM ET, on the advisor's words "The better fix is a site change: a present's clue leaves the open list by itself once the present is marked opened":

> sure, let's build this. not a huge rush. there are other tickets ahead of this

Earlier, 7:39 AM ET:

> alice has two clues open still from puzzle 3; can those be marked "used" somehow after someone finishes the puzzle completely?

Normal priority, behind the tickets already queued. Useful before Christmas Eve (the five kids' presents each get such a clue).

## Why

A clue leaves Open clues only when every story puzzle it is linked to is solved. A present's clue usually opens *after* its puzzle is solved (`opensAfter`), so linking it early makes it skip Open clues and never be NEW, and players would miss it. Not linking it leaves "Open it now!" in Open clues after the present is opened. Today the only way is to link it by hand after everyone has opened theirs. The `used` mark is family-wide and also by hand.

## Suggested behavior (yours to change)

1. When the present of a `gift` clue has `openedAt` set (by the admin, or by a player in present opening), the clue is no longer in Open clues, and not NEW, for any player who has it. This includes a clue for the whole family (`opensAfter.everyone`, such as PR8D).
2. It stays readable: on the solved page of the story puzzle it opens after, for a player who has solved that puzzle.
3. Clearing "opened" puts it back in Open clues.
4. Until the present is opened, nothing changes: the clue arrives in Open clues, NEW, as now.
5. Clues of other kinds, and `used`, are unchanged. The home page's open-clue count follows the same rule.

## Not part of this

The other leftover from puzzle 3 was the hunt step's own reply ("The Matrix! That's it! ..."). That is fixed by linking the step to its puzzle in the admin, no code needed.

## Done when

- Tests cover: opened by the admin, cleared again, a per-player clue, a whole-family clue, and a player who has the clue but had not looked at it.
- The spec and `llm-context.md` say so.
- On the preview with data kept; production on the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-21T12:47:35.873Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-12-21T12:47:55.862Z
Go to build, the human to advisor/gift-puzzle, 2026-12-21 7:47 AM ET (relayed to aide in m-5373): "sure, let's build this. not a huge rush. there are other tickets ahead of this". Normal priority, behind tw-y5ec. Preview first; production on the human's go.

### note · external:orchestrator · 2026-12-21T12:48:37.400Z
readied by external:orchestrator

### note · external:aide · 2026-12-21T12:54:16.840Z
Production go, typed by the human to aide, 2026-12-21 ~7:55 AM ET: "great, yes it would be great to push everything that we have from this morning around 9am"

### note · agent:opened-clue · 2026-12-21T13:07:59.578Z
status, not done yet: tw-yzsh is built, dev (tw-y5ec, tw-3e4p) merged, tip 4946994b. bridle-check there exit 1: one failure, client-talks precompute.test.ts 'is deterministic across runs and never waits on real time' (1645 others passed; not touched by my change, it passed in two earlier runs, looks timing-flaky). Waiting for your word that the type fix landed; then merge, tsc, check.

### note · agent:opened-clue · 2026-12-21T13:19:16.591Z
built: fc62f7f07bb1837baa17c9af26603252229dea2d (branch bridle/opened-clue)

### note · agent:opened-clue · 2026-12-21T13:19:16.908Z
done: opened present's clue leaves Open clues and NEW; fc62f7f07bb1837baa17c9af26603252229dea2d. dev (946fe5fd) merged. tsc --noEmit exit 0; bridle-check exit 0: 1646 tests passed (153 files) + 377 passed (30 files). The precompute test did not fail on this run (it failed once on 4946994b). No migration.
Checked: tests for admin opened, cleared, per-player, whole-family, unread. Browser on own throwaway instance (ports 3199/6199, stopped and deleted), at 390 and 1280, before the dev merges: home count 1 -> 0 -> 1, hunt Open clues (1) -> (0) -> (1), solved page shows the clue only while opened. Verified from page text; screenshots in $BRIDLE_WORKSPACE/screenshots/tw-yzsh/ (yzsh-{closed,opened,cleared}-{home,hunt,solved}-{390,1280}.png), retaken with the intro skipped, not visually reviewed by me.
Judgment call: a holder with no solved page to read it on (no opensAfter, or admin unlock/failsafe) sees it under Used clues instead of losing it. Also noticed, unchanged: after marking the only present opened, home progress read '0 of 0 gifts registered'.

### note · agent:manager-32 · 2026-12-21T13:19:23.068Z
integrated: 5d9e85e13e691660c2b5191923d4b4ac9143ccdc (branch bridle/opened-clue)

### note · agent:manager-32 · 2026-12-21T13:19:23.216Z
ticket file moved to docs/tickets/resolved/opened-present-clue-yzsh.md

### note · agent:manager-32 · 2026-12-21T13:20:06.205Z
cleanup: removed agent opened-clue, origin branch bridle/opened-clue, branch bridle/opened-clue

### note · external:aide · 2026-12-21T13:53:34.939Z
From the human, via aide, 2026-12-21: "Everything looks good. Push to production. Thanks!" Pushed 5d9e85e1 to main.

### note · external:aide · 2026-12-21T13:56:16.534Z
Live: 5d9e85e1 on production, 2026-12-21.
