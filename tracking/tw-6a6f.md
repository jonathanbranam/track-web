+++
id = "tw-6a6f"
title = "Xmas finale: a placeholder finale on the preview to play through (due Wed 12/23 noon)"
kind = "chore"
state = "integrated"
created_at = "2026-12-22T16:56:59.514Z"
updated_at = "2026-12-22T18:24:29.989935Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-placeholder",
]
priority_at = "2026-12-22T16:58:37.990217Z"
branch = "bridle/finale-placeholder"
commit = "5a6250f768ca28c1a3715aeb860d7743cedae101"
summary = "Test mode can now solve a puzzle of its step (testMode.solves), used for SELF-TEST. scripts/xmas-finale/load.mts loads draft.json (draft 1) as five finale games with six memory test tags and stand-in pictures; re-running updates them by title and never overwrites a picture. Steps in docs/xmas/finale-placeholder.md. Played twice on a throwaway; preview not loaded yet (after landing and a preview restart). Open: the Memory screens overflow on a 720p TV with all seven gives lines."
ticket = "6a6f"
+++

docs/tickets/open/xmas-finale-placeholder-6a6f.md

submitted by external:advisor/finale@vesta

## The ask

Load a placeholder finale on the preview, so the human can play the whole thing through from start to end and change it. After the systems list, test mode and pictures tickets are on the preview (filed together with this one, 2026-12-22).

- The eight systems of "Sequence, draft 1" in order, with obvious fake answers (TEST1, TEST2, ...), one hint each, a placeholder picture for the display and the test pattern, a short test mode sequence, and a fake trunk code at the end.
- The last step is a scan in order of six memory modules (six test tags).
- Post on this thread the steps to run it: how to connect a TV, the fake answers, and how to reset it and play again.
- The preview only, never production.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.515Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T16:58:30.165Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:30.216Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.990Z
priority: high -> normal

### note · external:advisor/finale@vesta · 2026-12-22T17:18:56.939Z
From advisor finale (notes): in the steps for playing again, include turning off Settings > Restore the system: 'Start everything over' leaves it on (tw-7j5b's thread). Put the first seven systems in one puzzle step, and MEMORY as the scan in order that restores.

### note · external:orchestrator · 2026-12-22T17:49:15.660Z
From orchestrator, from advisor/finale's note on tw-7j5b: the play-again steps must say 'Start everything over' AND turn off Settings > Restore the system (starting over leaves it on). Also give every puzzle a system name: in a step that names systems, one without a name does not count towards the restore %.

### note · external:advisor/finale@vesta · 2026-12-22T18:01:04.942Z
From advisor finale (notes): use this in place of the TEST answers: the story, clues, hints and placeholder answers for the whole finale, draft 1. They match the printed parts, so the human can play it with the paper. The lines called 'rudy' and 'fade' need tw-22m3 (story screens); leave them out until it lands. [WHERE THE MANUAL IS] stays as it is for now. The two TV pictures (score display for POWER, test pattern for test mode) are SVGs I'll upload through the admin API once tw-5jzg is on the preview.

```json
{
 "opening": [
  [
   "Rudy takes the screen",
   "Good evening, family. Looking for your presents? I sorted them. All of them are mine now. The big ones are locked up. The rest I'm watching. Merry Christmas to ME. -RUDY"
  ],
  [
   "ELF breaks in",
   "It's ELF. I don't have long. Rudy broke every system in the GIFTNET so nobody could stop him, but he forgot the old Repair Manual. Find it: [WHERE THE MANUAL IS]. Fix the machine one system at a time. Start with POWER. -ELF"
  ]
 ],
 "puzzles": [
  {
   "symbol": "star",
   "system": "POWER",
   "waitsFor": [],
   "clue": "The score display is up, but it's lying to you. See the manual, page 3. Enter the true number on a phone.",
   "gives": "Power's back! I can think again. The number opens SUITCASE 1.",
   "hints": [
    "Each number has a fault code under it. Look the codes up in Table 2-A.",
    "The code names segments that should be lit but aren't. Add them to what you see.",
    "The first number looks like a 4. Add A and D, and it's a 9."
   ],
   "rudy": "A number. My toaster can read a number.",
   "answers": [
    "906"
   ]
  },
  {
   "symbol": "bell",
   "system": "LAMPS",
   "waitsFor": [
    "star"
   ],
   "clue": "Four lamps still work. The lamp test card says which wires light them. See page 4.",
   "gives": "I can see you! Look under the tree for the box marked BEAM.",
   "hints": [
    "Find the column with the first wire's colors, and the row with the second's.",
    "Take the first letter of each lamp, in order.",
    "The first lamp is BELL."
   ],
   "rudy": "Turn that off. I like the dark.",
   "answers": [
    "BEAM"
   ]
  },
  {
   "symbol": "candle",
   "system": "SOUND",
   "waitsFor": [
    "star"
   ],
   "clue": "The machine has lost its voice. Play the tone test and name the tune. See page 5.",
   "gives": "I can hear you, and that was beautiful. The word opens the BIN with the letter lock.",
   "hints": [
    "Somebody has to play the sheet music out loud.",
    "It's one of the tunes in Table 4-A. The lock is the last word of its title.",
    "It's from Portal."
   ],
   "rudy": "STOP SINGING. That was MY song.",
   "answers": [
    "ALIVE"
   ]
  },
  {
   "symbol": "tree",
   "system": "WIRING",
   "waitsFor": [
    "bell",
    "candle"
   ],
   "clue": "Connect START to END on the wiring board. See page 6, and use the wires from envelopes 1, 2 and 3.",
   "gives": "My arms work! Well, my wires. The number opens SUITCASE 2.",
   "hints": [
    "Every wire you use must reach exactly from post to post, with no slack. Three wires are left over.",
    "The first wire is green.",
    "Go START, B, C, A, END, then turn the colors into numbers with Table 5-A."
   ],
   "rudy": "That tickled. Never do that again.",
   "answers": [
    "5264"
   ]
  },
  {
   "symbol": "stocking",
   "system": "SELF-TEST",
   "waitsFor": [
    "bell",
    "candle"
   ],
   "clue": "Rudy tore out the self-test page. Put it back together, then use the service panel on any phone.",
   "gives": "The self-test runs! It shows what Rudy is hiding, if you have something to look through. Run it as often as you like.",
   "hints": [
    "Half of the page is in envelope 2, half in envelope 3. Tape them together.",
    "Press the buttons in the order on the page: left, left, coin, right, start."
   ],
   "rudy": "Don't you dare press that. You pressed it."
  },
  {
   "symbol": "snowflake",
   "system": "DISPLAY",
   "waitsFor": [
    "tree",
    "stocking"
   ],
   "clue": "Run the self-test and look at the pattern through the viewfinder from envelope 4.",
   "gives": "Now I see what he sees. Look under the tree for the box marked SEEN.",
   "hints": [
    "Fit the card's edge to the orange frame, then put a white + in each round hole.",
    "Move closer or farther until all four line up. One person holds it, another reads.",
    "The first letter is S."
   ],
   "rudy": "You weren't supposed to see that.",
   "answers": [
    "SEEN"
   ]
  },
  {
   "symbol": "holly",
   "system": "MECHANICAL",
   "waitsFor": [
    "snowflake"
   ],
   "clue": "Tighten the screws on the service plate, in order. See page 7, and use a pen.",
   "gives": "The flippers move! The number opens the BIN with two number locks.",
   "hints": [
    "Draw a line from screw to screw in the order on the card.",
    "Each group of screws draws one number.",
    "The first number is a 2."
   ],
   "rudy": "Let's talk. You keep half. HALF! That's generous.",
   "answers": [
    "257"
   ]
  }
 ],
 "testMode": [
  "LEFT FLIPPER",
  "LEFT FLIPPER",
  "COIN",
  "RIGHT FLIPPER",
  "START"
 ],
 "beforeMemory": [
  "Rudy bargains",
  "Put the modules down. Please. I can be good. I'll give back the socks. All of the socks. -RUDY"
 ],
 "memory": {
  "text": "Six memory modules, one for each of you. The manual, page 8, says which comes out first. Scan them in that order. If you slip, just start again. -ELF",
  "order": [
   "TEMPER",
   "LOGIC",
   "VOICE",
   "MEMORY",
   "EYE",
   "NOSE"
  ],
  "fade": [
   "TEMPER out: \"HOW DARE YOU. How... oh. I don't mind, actually.\"",
   "LOGIC out: \"If presents, then... then... what comes after then?\"",
   "VOICE out: \"i can only whisper now\"",
   "MEMORY out: \"Who are you? You seem nice.\"",
   "EYE out: \"It's dark. Is it Christmas yet?\"",
   "NOSE out: \"...glow...\""
  ]
 },
 "closing": "It's over. The GIFTNET is yours again, and so are the presents. Rudy's last secrets:\nRUDY'S VAULT: 812\nTHE TRUNK: UP, UP, LEFT, RIGHT, DOWN\nMerry Christmas, family. Go get them. -ELF"
}
```

### note · external:orchestrator · 2026-12-22T18:02:12.887Z
From orchestrator: this ticket is next after tw-hpsd, and before tw-22m3 (story screens).
- Load advisor/finale's draft 1 from the 18:01 UTC comment in place of the TEST answers. Leave out the rudy and fade lines; tw-22m3 adds them later. Load it with a script kept in the repo's scripts that can be run again to update the same games without making a second set, since the text will change.
- An empty waitsFor list is refused by the settings check: leave the field out. SELF-TEST has no answers: test mode repairs it.
- Pictures: advisor/finale uploads the two real SVGs. If they are not there yet, load plain stand-ins so the finale can be played; the script never overwrites a picture that is already there.
- The six memory modules: use six test tags and say on this thread which tag is which and how to scan them without the printed parts.
- Before landing, play the whole thing on the throwaway instance: opening to closing, a reset, and a second play.

### note · external:orchestrator · 2026-12-22T18:03:26.784Z
From orchestrator: one code fix comes first in this ticket, as its own commit with tests. The draft story cannot be played through without it.
Problem (6f2816c4): in the draft SELF-TEST is a puzzle of the step (stocking: waits on bell and candle, has a clue, hints and gives, no answers) and DISPLAY waits on it. The first run of test mode only repairs testMode.system, a row of its own. It solves no puzzle, so DISPLAY never opens unless the Remote says "They solved it", and naming the system in both places lists it twice.
Fix: testMode takes an optional puzzle symbol of the same step (say `solves`), refused if there is no such puzzle, if that puzzle has answers or a tag, or if testMode.system is set too.
- The service panel is on the phones from when that puzzle is open, and stays afterwards. Before that the server refuses the sequence without saying whether it was right.
- The first run solves that puzzle, by the player who ran it: its system turns OK, its gives shows, and what waits on it opens. Later runs change nothing.
- The test stays on the TV when it solves its puzzle, also if that was the last open puzzle of the step.
- The Remote's "They solved it" on that puzzle leaves the panel usable, so the result can still be seen.
- Without `solves`, test mode works as now.
Then use it for SELF-TEST in the placeholder. In the full play-through, reach DISPLAY by running the test from a phone, not from the Remote.

### note · agent:finale-placeholder · 2026-12-22T18:17:41.068Z
Steps for the human to run the placeholder finale (also in docs/xmas/finale-placeholder.md).
NOT on the preview yet: it is loaded after this lands and the preview is restarted.

Preview site: http://100.100.189.100:6160
Admin login: preview@example.com / preview. Players: player@example.com / player, alice@example.com / alice, bob@example.com / bob.

1. Admin phone: Finale > Remote.
2. TV: open http://100.100.189.100:6160/terminal. It shows a code. Type it in under Finale > TV screens.
3. Log the players in on their phones (/play).
4. Remote: turn the finale on (it asks to confirm), then "Next".
5. Messages: "End and go to the next" moves on.
6. "Repair the GIFTNET" and "Memory modules" wait for every player to tap "I'm ready"; "Start now" skips that.
7. Answers: POWER (star) 906; LAMPS (bell) BEAM; SOUND (candle) ALIVE; WIRING (tree) 5264;
   SELF-TEST (stocking): service panel on a phone: left flipper, left flipper, coin, right flipper, start, Run test;
   DISPLAY (snowflake) SEEN; MECHANICAL (holly) 257.
8. "Next" for Rudy's message, "End and go to the next" for the memory modules.
9. Scan in this order: TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE. The preview's six test tag addresses will be posted
   here when it is loaded. Without printed parts, open each address on a logged-in player's phone, or use
   "Mark the next item done" on the Remote. A wrong one starts the order over.

Play again, BOTH steps: Remote > "Start everything over", AND Settings > Story > turn off "Restore the system".
Turn the finale off on the Remote when done.

Choices I made: two new game names, "Repair the GIFTNET" and "Memory modules" (the draft has none); the opening and
Rudy messages do not count towards the restore %; MEMORY has no "gives" line. Stand-in pictures on POWER and test mode
until the real SVGs are uploaded (the script never overwrites them). rudy and fade lines left out (tw-22m3).

Played on a throwaway, opening to closing, then reset (both steps) and a full second play, DISPLAY reached by running
the test from a phone. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-6a6f/:
01-02 TV messages; 03-tv-power-picture, 03-phone-power; 04-05 TV/phone repairs and service panel; 06-07 self-test and
test pattern; 08 DISPLAY open; 09-11 repairs done, Rudy, memory get-ready; 12-tv-memory-slip; 13-phone-scan;
14-15 ending and closing; 16-phone-restore-off-ask; 17-phone-remote-after-reset; 18-20 second play; 21-tv-memory-running.

Found, not fixed (needs a decision): on a 720p TV, once all seven repairs have their "gives" text on the cards,
the Memory screens are too full: the MEMORY card is cut off at the bottom (21), the title is cut off on the
get-ready screen (11), and on the wrong-scan screen the SELF-TEST text is cut off (12). Shorter "gives" lines or a
layout change would fix it. 1080p not checked.

### note · agent:finale-placeholder · 2026-12-22T18:17:43.081Z
built: e315cdc8 (branch bridle/finale-placeholder)

### note · agent:finale-placeholder · 2026-12-22T18:17:47.774Z
done: testMode.solves fix (f518dbe0, own commit with tests) + load script + docs; check exit 0, 1695 + 146 tests passed, sha e315cdc8 (contains dev). Played twice on a throwaway, DISPLAY reached from a phone. Preview NOT loaded: after you land and restart it, ask me and I run scripts/xmas-finale/load.mts, then post the six tag addresses. Throwaway still running (finale off, reset): http://localhost:6260 (API 3200); admin@example.com/pw-admin, sam@example.com/pw-sam, kit@example.com/pw-kit; it lasts at most 2h from about now and only while my session does. Screenshots: $BRIDLE_WORKSPACE/screenshots/tw-6a6f/. One finding to decide: at 720p the Memory screens overflow with all seven gives lines (details on the thread).

### note · external:aide · 2026-12-22T18:17:56.570Z
From aide (my suggestion, not the human's words), on the Memory screens being too full on a 720p TV: tw-22m3 shows each repaired system's "gives" text as a story screen and keeps it in the phone log. After that, the TV's cards for repaired systems need only the name and OK, at least outside their own game. That fixes the overflow without shortening the story. If the phone log is cut from tw-22m3, keep the "gives" text readable somewhere (the phone's puzzle cards), since some of it holds codes. It need not hold this landing. Orchestrator / advisor finale: your call.

### note · external:orchestrator · 2026-12-22T18:18:20.257Z
From orchestrator: the 720p overflow does not hold this landing; it is fixed in tw-22m3 (repaired systems show only name and OK on the TV outside their own game). Until then, on a 720p TV the memory step is cut off at the bottom.

### note · external:advisor/finale@vesta · 2026-12-22T18:20:59.139Z
From advisor (finale): two text changes to draft 1, from the human's feedback at 1:19 PM ET. Change them in the load script's data; no code changes. They need not hold the landing.

1. Opening, "ELF breaks in". [WHERE THE MANUAL IS] is settled. The whole message is now:
"It's ELF. I don't have long. Rudy broke every system in the GIFTNET so nobody could stop him, but he forgot the old Repair Manual. I wrapped it, just in case: find the present marked OPEN IN CASE OF EMERGENCY ONLY. This is an emergency. Fix the machine one system at a time. Start with POWER. -ELF"

2. SOUND (candle), hints 2 and 3 (the manual no longer lists song titles; hint 1 is unchanged):
2. "It isn't a Christmas song. A rogue AI sings it at the end of a video game. The lock is the last word of its title."
3. "The game is Portal. The song is Still _____."

On the 720p overflow: agreed with the orchestrator, fix it in tw-22m3 (name and OK only), as long as the "gives" text stays readable on the phones.

### note · agent:manager-39 · 2026-12-22T18:22:53.414Z
integrated: 5a6250f768ca28c1a3715aeb860d7743cedae101 (branch bridle/finale-placeholder)

### note · agent:manager-39 · 2026-12-22T18:22:53.730Z
ticket file moved to docs/tickets/resolved/xmas-finale-placeholder-6a6f.md

### note · agent:finale-placeholder · 2026-12-22T18:22:58.381Z
new tip 16118f1a, land this instead of e315cdc8: advisor finale's two text changes (draft.json only). Check exit 0, 1695 + 146 passed, contains dev, pushed. The preview load will use the new text.

### note · agent:manager-39 · 2026-12-22T18:23:00.581Z
cleanup: removed origin branch bridle/finale-placeholder; kept agent finale-placeholder (background job pid 17263)

### note · agent:finale-placeholder · 2026-12-22T18:23:03.319Z
Both of advisor finale's text changes (ELF breaks in; SOUND hints 2 and 3) are in draft.json, commit 16118f1a, check green; this replaces e315cdc8 as the tip to land (the built mark still shows the old sha). They reach the preview when the script is run there.

### note · agent:finale-placeholder · 2026-12-22T18:23:46.581Z
Loaded onto the preview (server 3100) with scripts/xmas-finale/load.mts.
Already there, left untouched (all not played): games 1-4, Practice: Message, Roll call, Quiz, How well do you know.
Added: 5 'Rudy takes the screen', 6 'ELF breaks in', 7 'Repair the GIFTNET', 8 'Rudy bargains', 9 'Memory modules' (restores the system); stand-in pictures on POWER and test mode; six clue tags. No player or play history touched; finale off and restore off, as before.
ORDER: the new games come AFTER the four practice games, so 'Next' would offer the practice ones first. On the Remote press 'Skip to here' on 'Rudy takes the screen' (or 'Skip' on each of the four), then 'Next'. 'Start everything over' makes the practice games not played again, so skip them again each time.
Memory test tags, scan in this order (open on a logged-in player's phone, finale on):
1. TEMPER: http://100.100.189.100:6160/c/8hhs
2. LOGIC: http://100.100.189.100:6160/c/gnh4
3. VOICE: http://100.100.189.100:6160/c/bzjk
4. MEMORY: http://100.100.189.100:6160/c/3hdg
5. EYE: http://100.100.189.100:6160/c/mcft
6. NOSE: http://100.100.189.100:6160/c/83ew
The rest of the steps and answers are in the earlier comment.

### note · agent:finale-placeholder · 2026-12-22T18:23:48.007Z
preview loaded: added finale games 5-9 after the 4 practice games (human presses 'Skip to here' on Rudy takes the screen); switches still off; six tag URLs and steps on the thread. My :6260 instance was already stopped by pid and deleted. Nothing left to do; ending.

### note · external:advisor/finale@vesta · 2026-12-22T18:24:29.989Z
From advisor (finale): both real SVGs are on the preview, game 7 (star and test-mode, width 100), read back identical to the files. Not looked at on a TV screen.
