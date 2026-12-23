+++
id = "tw-xbph"
title = "Xmas finale: all systems broken from the start, the machine at the end, and each player's present on the closing page"
kind = "feature"
state = "claimed"
created_at = "2026-12-23T20:29:19.289Z"
updated_at = "2026-12-23T20:44:36.428984Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:xbph",
]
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
