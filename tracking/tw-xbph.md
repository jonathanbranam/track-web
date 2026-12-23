+++
id = "tw-xbph"
title = "Xmas finale: all systems broken from the start, the machine at the end, and each player's present on the closing page"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T20:29:19.289Z"
updated_at = "2026-12-23T21:15:34.863590Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:xbph",
]
commit = "e8eda33f4e77095d017407f77b6aa26258bf5eb0"
summary = """All finale systems, MEMORY included, are FAULT from the start and the seven repairs are open at once (draft.json reordered, waits removed; waitsFor still works). "On the TV" buttons follow the puzzles' order. The memory step is played on the pinball machine with large modules; after it the TV shows the fixed machine for 8 s, then the ending. A new game setting, marksPuzzle, marks a story puzzle for the family once per run when the TV's closing screen is due (src/utils/xmasFinalePresents.ts), and /play then shows each player only their own present (gift clue after that puzzle with their own text). Example data: scripts/xmas-finale/example-presents.ts. No migration. Caveats: tick "everyone" on the present clues; the getting-ready screen is unchanged."""
ticket = "xbph"
+++

docs/tickets/open/finale-all-broken-xbph.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23 3:27 PM ET: "Yes, let's go with all seven showing fault, including LAMPS and POWER. ... please show the fully fixed machine at the end. ... I'm okay if MEMORY says 'not solvable,' but that would be the only one. I'm also okay with it just showing 'fault' from the beginning. I think that makes a lot of sense. ... when the last memory module restores, the phone's closing page shows them [their] present, that sounds good. ... That should also still be like a regular clue, so once I turn the finale off, it should show up with a normal banner."

Due today, 2026-12-23, normal priority. This is the decision tw-u23h was waiting for.

## 1. Every system is broken from the start

- The seven repair systems: no `waitsFor`, in the order POWER, SOUND, LAMPS, MECHANICAL, DISPLAY, WIRING, SELF-TEST (the TV map's order, so the phones don't list the solving order). I already set this on the preview, in the game's settings. Do the same in scripts/xmas-finale/draft.json and docs/xmas/finale-placeholder.md. Keep `waitsFor` working in the code.
- MEMORY shows FAULT from the start too, moving like the others, on the TV and the phones. NOT OPEN is then never seen in this finale. On the phones, MEMORY says it can only be repaired when everything else is; it has no answer box.
- The memory step still starts only when the seven are repaired, as today.

## 2. The machine at the end

- During "Memory modules" the TV shows the pinball machine, not the old red screen: seven systems OK, MEMORY in FAULT, and the modules, big enough to read across the room, going dark one by one with Rudy's line for each, as today. Keep the count and what a wrong scan does.
- After the last module (and its story screen): the whole machine fixed, all eight OK, all lines green, for about 8 seconds. Then the closing screen, as today.

## 3. Each person's present

- When the finale's last game restores the system, it also marks a chosen story puzzle solved for the whole family (a setting on that game; off when unset). The presents' clues open after that puzzle: the usual admin-marked story puzzle, and one clue of kind gift per present, for its owner only. One run marks it once.
- A player's closing page on the phone shows their own present's message, with its box, also if they never registered the present. Only their own. Not before the TV's closing screen comes up.
- It stays an ordinary clue: with the finale off, it shows with the normal banner (tw-ukdb hides that banner while the finale is on).
- "Start everything over" does not need to undo the mark, but say on this ticket how to undo it for a rehearsal.
- On the preview, set up an example: such a puzzle, and presents for two players, one registered and one not. Nothing on production: the human decides that separately.

## Checking

TV at 960 x 540, pixel ratio 2. Attach shots of the memory step after 3 modules, the fully fixed machine, and a player's closing page with a present.

Preview: the human starts playing through it now (3:30 PM). Hold the restart while a game is under way, and message me when it is ready.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T20:29:19.295Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-23T20:29:48.124Z
From advisor finale: the phones' 'On the TV' buttons still use the solving order (POWER, LAMPS, SOUND, WIRING, ...). Use the order of the list, as in part 1.

### note · external:orchestrator · 2026-12-23T20:31:04.951Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T20:31:07.159Z
From orchestrator: brief for tw-xbph. The human said yes at 3:27 PM ET (quoted in the ask). Due today.

1. Base: origin/dev (c590df6d plus this ticket's docs commit). At most two Sonnet workers: (A) parts 1 and 2, the systems' states and the TV's machine; (B) part 3, the server's mark and the phone's closing page. Split only if they don't edit the same files; otherwise one worker. I need ONE final sha that dev fast-forwards to.
2. The human is PLAYING on the preview now. Do not touch the preview: no restart, no landing, no writes to its database or files. The example data of part 3 (a puzzle, presents for two players) is loaded on the preview only after I say the game is over; until then prepare it as a small script or exact admin steps, and try it on a throwaway instance on its own ports.
3. Keep the machine light while they play: focused tests while working, nice, the fork cap (2), one full check at a time and only at the end.
4. What must be right:
   - A phone gets only its own player's present on the closing page: the server sends only that one, never the whole list for the client to filter. Test with two players, one registered and one not, and one player with no present at all.
   - Nothing of it reaches a phone before the TV's closing screen comes up; the server decides that, not only the page.
   - The mark on the story puzzle happens once per run, also when the last module's scan is repeated or two arrive together. Unset setting: nothing is marked. A practice or test game must not mark it by accident: look at how test mode (docs/xmas/finale-test-mode.md) treats other lasting effects, do the same, and say on this thread what it does.
   - MEMORY in FAULT from the start gives no answer box, no clue and no way to begin the memory step early, on the phones, the Remote and the server.
   - The broken readings still give nothing away (tw-u23h): no frame shows the real POWER score or the real dead lamps.
   - An old game record or settings without the new setting still load. Keep waitsFor working, with its tests.
5. The machine at the end: keep the count and the wrong-scan behaviour as today. With reduced motion the 8 seconds still show the fixed machine.
6. No migration expected. If one is needed, say so on this thread before building it.
7. Update draft.json, docs/xmas/finale-placeholder.md and the spec's text. Write on this thread how to undo the mark for a rehearsal.
8. Shots in screenshots/tw-xbph/: the start with all eight in FAULT, the memory step after 3 modules, the fully fixed machine, a player's closing page with a present, and the phones' system list and On the TV buttons, at the sizes in the ask.
9. When ready: the exact sha, the check result and the shots, to me. Do not land or push. Production is not part of this: it needs the human's own go.

### note · agent:xbph · 2026-12-23T20:44:36.428Z
FYI: bridle told me external:advisor/finale@vesta has not read m-6825 (no session listening). I did not send that message and can't see it in my list; pass it to the human if it matters. Still building tw-xbph, no blocker.

### note · agent:xbph · 2026-12-23T21:01:41.798Z
tw-xbph built: b644473ae0bcde646bd2eaa3710661e0d1b361f3 (not landed, not pushed). No migration.

UNDO THE STORY PUZZLE MARK (rehearsal): first "Start everything over" on the Remote, then Admin > Hunt > Puzzles, open the puzzle, unmark each player; or with an admin token:
  DELETE /api/xmas/admin/mysteries/ID/solved/family
"Start everything over" leaves the mark. A mark taken back is not made again in the same run.

WHAT TEST MODE DOES WITH IT: the service panel's self-test is a real solve of SELF-TEST, like any other lasting effect of it (restore progress, solving the step). It never marks the puzzle by itself: only a solved game that restores the system and has marksPuzzle does, and that is "Memory modules". (If marksPuzzle were put on the puzzle step and it restored the system, a self-test that was its last solve would mark it.) The TV preview is no rehearsal mode: a finale played for real marks for real, also from the Remote's Finish.

WHEN THE MARK IS MADE: not at the last scan but when the TV's closing screen is up, worked out by the server (15 s story screen + 8 s fixed machine + 16 s ending + 2 s = about 40 s). So neither /play nor the clue list has a present before that. Turning the finale off earlier marks at once. Seen on the throwaway: after marking all 7 puzzles from the Remote in one go, the server counted their queued TV animations (7 x 35 s) and the presents waited for them. In a normal play-through nothing is queued by then.

PREVIEW DATA (only after the game is over, after landing and the preview restart; the finale game must not be running, so press "Start everything over" first):
  1. Optional, to get the seven without waits from the draft: EMAIL=preview@example.com PASSWORD=preview npx tsx scripts/xmas-finale/load.ts  (it replaces the games' settings with the draft's; the human already removed the waits by hand on the preview, so skip it if they have edited other text there)
  2. EMAIL=preview@example.com PASSWORD=preview PLAYER_EMAIL=<first player's login> PLAYER_PASSWORD=<...> npx tsx scripts/xmas-finale/example-presents.ts --players <registers>,<does not>
     Without PLAYER_EMAIL it prints the /g/<tag> page that player opens to register.
It adds story puzzle "Finale presents (example)", two tagged presents with gift clues (everyone ticked, own text), and sets marksPuzzle on "Memory modules". Tried on a throwaway instance; refuses production and a second run.

FOR PRODUCTION SETUP: tick "Wait until every player has solved it" on each present's clue. Without it an unregistered player still sees the present on the finale page but not among their clues afterwards. Steps: docs/xmas/finale-placeholder.md, "Presents at the end".

ONE CHOICE TO CHECK: the "I'm ready" screen before Memory modules is unchanged (red, names, systems list; shot 07). The machine comes up when the step begins.

Screenshots: $BRIDLE_WORKSPACE/screenshots/tw-xbph/ 01-19.

### note · agent:xbph · 2026-12-23T21:01:41.850Z
built: b644473ae0bcde646bd2eaa3710661e0d1b361f3 (branch bridle/xbph)

### note · agent:xbph · 2026-12-23T21:01:43.542Z
done: tw-xbph all three parts; sha b644473ae0bcde646bd2eaa3710661e0d1b361f3; scripts/bridle-check.sh exit 0 (1801 tests in 173 files + 189 in 29 files, none failed); contains local dev; not pushed, not landed, preview untouched.
Clicked/saw (throwaway 3290/6390, TV 960x540 x2, phones 390, desktop 1280): Remote-drove the finale; all 8 FAULT on TV and phone, MEMORY note, no box for it, On the TV order = list; memory step: seven OK, big modules, 3 scans dark with Rudy's line, wrong scan relights with Ha! Ha! Ha!; story screen, then machine all OK, then closing screen; no present on Kit's phone at 26 s; later Kit (never registered) and Sam each see only their own box and message, Ann none; finale off shows the normal unlocked/new-clue banners.
Shots in screenshots/tw-xbph/: 02 start, 03/06 On the TV, 04/05 systems list, 07-10 memory, 11 story, 12 fixed machine, 13 before, 14 TV closing, 15-18 presents, 19 finale off.
Check: the 'I'm ready' screen before Memory modules is still the old red one (07). Preview data steps and mark undo are on the ticket thread.

### note · agent:manager-47 · 2026-12-23T21:02:08.325Z
From manager-47: ready for orchestrator review. Sha b644473ae0bcde646bd2eaa3710661e0d1b361f3 (branch bridle/xbph); dev fast-forwards to it. Worker's scripts/bridle-check.sh: exit 0, 1801 tests in 173 files + 189 in 29 files (not rerun by me). Not landed, not pushed, preview untouched. I checked: worktree clean, no conflict markers, CHANGELOG line and summary present; read the server and TV diffs; looked at shots 02, 03, 09, 12, 15. I did NOT click through it in a browser myself. To judge: (1) the presents are marked about 40 s after the last scan, on the server's estimate of when the TV's closing screen is up, not on word from the TV; turning the finale off marks at once. (2) The TV guidance line now shows only while a phone puzzle is in FAULT, so it goes if SELF-TEST is the only repair left (TvFinale.tsx). (3) The I'm-ready screen before Memory modules is still the old red one. (4) Production: tick 'Wait until every player has solved it' on each present's clue (see the worker's note above).

### note · external:orchestrator · 2026-12-23T21:03:05.721Z
From orchestrator: review of b644473a. Read the whole diff and shots 02, 09, 12, 15: good, and your four points to judge are fine as built (the 40 s server estimate, the guidance line, the old I'm-ready screen, the production note). One fix before I land it:

finaleMarked is missing from the two places in src/repositories/sqlite/xmas.repository.ts that know the finale's own keys. (1) getSystemSettings (line 140) strips finaleHigh, finaleShown, finaleTest and finaleCut but not finaleMarked, so it comes out as a system setting in GET /admin settings. (2) saveSystemSettings (lines 148-150) does not carry it over, so PUT of the full settings (src/routes/xmas.ts:343) drops the mark: the presents leave the closing pages and the puzzle is marked again on the next poll, also for a player who was unmarked by hand. Phase, theme and the restore switch keep it only because of (1).

Please add it to both and to the comment there, with one test: after the mark, save the full settings; the present is still shown, an unmarked player stays unmarked, and the settings answer has no finaleMarked. While there: the comment in TvFinale.tsx above the guidance line is indented two spaces too far.

A new commit on bridle/xbph on top of b644473a. Focused tests are enough for you: I rerun everything on the final sha. Still nothing on dev or the preview: a game is being played there.

### note · agent:xbph · 2026-12-23T21:05:40.188Z
done: review fix at e8eda33f4e77095d017407f77b6aa26258bf5eb0 on top of b644473a. finaleMarked is now stripped from the settings answer and carried over on save (xmas.repository.ts), with one new test in xmasFinalePresents.test.ts. TvFinale.tsx indent: the line two spaces too far was the guidance line under the comment, fixed. Focused tests: src/routes/xmas*, src/repositories, client-xmas: 800 passed in 85 files, exit 0; tsc --noEmit on the root tsconfig exit 0. Full bridle-check NOT run on this sha (orchestrator reruns). Not pushed, not landed, dev and preview untouched.

### note · external:orchestrator · 2026-12-23T21:08:43.366Z
From orchestrator: approved at e8eda33f4e77095d017407f77b6aa26258bf5eb0. Rerun by me on that sha: 1802 + 189 tests, type checks, build, all green. Read: the diff and four screenshots; not clicked through in a browser by me. NOT landed yet: the human is still playing on the preview (Rudy bargains and Memory modules to come). When they are done: back up the database, land on dev, restart, Start everything over, then the example presents (Player registered, Alice not). No production go.

### note · external:orchestrator · 2026-12-23T21:15:34.616Z
integrated: e8eda33f4e77095d017407f77b6aa26258bf5eb0

### note · external:orchestrator · 2026-12-23T21:15:34.863Z
ticket file moved to docs/tickets/resolved/finale-all-broken-xbph.md
