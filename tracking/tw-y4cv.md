+++
id = "tw-y4cv"
title = "Xmas finale: the players' phone page shows one system at a time, with one selector"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T21:14:52.724Z"
updated_at = "2026-12-23T22:21:34.044514Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:y4cv",
]
commit = "ef2239f64625823240a9c28a03780ed280c3e386"
summary = "Built on bridle/y4cv (2beb54ead62f, includes tw-vjvj 4c64d364): the phone finale page shows the machine view or one system at a time with a Show on the TV switch; a 30 s per-player TV hold with a TV bar (src/utils/xmasTvHold.ts); answers and the self-test are refused while a repair or story screen plays. No migration. Full check exit 0. Caveats: Remote repairs can queue (about 3 min 50 s for all seven); a wrong answer during a repair is covered by a route test only, not tried in the browser."
ticket = "y4cv"
+++

docs/tickets/open/finale-phone-page-y4cv.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23. 2:19 PM ET: "I think there's a lot of room for improvement to make that much easier to use for the players." 4:07 PM, after playing it through:

- "On the player's screens, I think one selector chooses both what's on the TV and the answer. Make it simpler."
- "when they have chosen 'power' they should focus in on that. Maybe 'show on main screen' is just a toggle inside of power. And when inside 'power', the other hints and puzzles are not shown. They can always 'exit to the machine' to view everything such as it is today; all systems show when they are in that mode"
- "the selection buttons for each different type of system should still work like they do, but they should render in green. Or, in some way, clearly indicate that those systems are solved. I do still want to let the players pull them up and look at them"
- (self-test) "that panel should open only when they've selected self-test at the top ... That way, it looks the same. They all look the same then."

4:14 PM: "Let's go ahead and address what I gave you". Due today, normal priority. Follows tw-xbph.

## The phone page during "Repair the GIFTNET"

One selector replaces both of today's (the "On the TV" buttons and "Which puzzle?"). It picks what THIS phone shows. Two views:

1. **The machine** (where a phone starts): every system in a compact grid, in the TV map's order (POWER, SOUND, LAMPS, MECHANICAL, DISPLAY, WIRING, SELF-TEST, MEMORY), with symbol, name and status only. It fits on one 390 x 844 screen. Solved ones are green with OK, and still open. No clues, answer box or service panel here. The log is behind a small button.
2. **One system**: tap a system to see only it: symbol, name, status, clue, hints, and its answer box. SELF-TEST has the service panel in that place. A solved one shows what ELF said and who solved it, and no answer box. A clear way back at the top: "Exit to the machine".

- Inside a system, a toggle: "Show on the TV". On: the TV shows this system's page. Off: the TV goes back to the machine. It shows the real state, also when another phone changed it. In the machine view, if the TV is showing a system, say which one, with a button to put the machine back.
- Picking a system on a phone does not change the TV by itself: two groups work at the same time. The human may still change this, so keep it a small switch in the code.
- After a right answer the phone stays on that system, now green, with ELF's line.
- What was typed for one system never ends up in another.
- MEMORY opens too: its page says it comes last (see the other ticket). During the memory step the page works as today.
- A repair, a story screen or the self-test playing on the TV goes first, as today.
- The Remote keeps its own controls.

Shots at 390 px wide: the machine view at the start and half solved, an open system, a solved one, SELF-TEST, with the TV toggle on and off.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T21:14:52.726Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-23T21:16:32.443Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T21:16:37.944Z
From orchestrator: brief for tw-y4cv, the players' phone page. This ticket owns client-xmas/src/finale/PlayPage.tsx and the phone parts of the puzzle step.

1. Picking a system on a phone changes only that phone. The TV changes only by the "Show on the TV" toggle. Keep the "picking also changes the TV" choice as one constant.
2. The toggle shows the TV's real state from the server, also after another phone or the Remote changed it, and never flips back and forth when two phones press at about the same time: the last press wins and both show it.
3. The view survives polling, a new state from the server and a page reload on the same phone; a half-typed answer is not lost by a poll. Each system keeps its own typed text, or it is cleared on leaving, but it never shows up in another.
4. No clue, hint, answer or service panel is on the machine view. A solved system shows ELF's line and who solved it, with no answer box. SELF-TEST, once solved, has no service panel (tw-vjvj makes its TV page the test pattern).
5. MEMORY's page: the words come from tw-vjvj. Until that is in, show the present note ("Can only be repaired when everything else is."); make the place for its text now.
6. The player's own present on the closing page (tw-xbph) stays as it is, also the "I'm ready" and the story screens.
7. The eight-system grid fits one 390 x 844 screen without scrolling. Buttons big enough to tap; status in words too, not only in colour.
8. Shots in screenshots/tw-y4cv/ as the ask lists.

Common to tw-y4cv and tw-vjvj:
- The human's go: 4:14 PM ET, quoted in the ask. Due today. Base: origin/dev (e8eda33f plus the ticket commits). One Sonnet worker per ticket, side by side. Whichever is ready second takes the first one's commits in, reruns its focused tests and settles the overlap, so that dev fast-forwards to each sha I get. Send me each as soon as it is ready; don't wait for the other.
- The preview: nothing lands there and nothing is written to it, only by me. The human may be playing at any time. Try things on a throwaway instance on its own ports.
- Keep the machine light: focused tests while working, nice, the fork cap (2), one full check at a time across both workers. bridle's own check is also running on this machine now.
- TV animations: opacity and transform only, no React re-render per frame, nothing that grows over an hour, no large area flashing more than 3 times a second, and a still picture with reduced motion that gives nothing away.
- A finale or settings saved before this change still load. No migration expected: say so on the thread before building one.
- Update the spec, openapi.yaml if an answer changes, docs/xmas and CHANGELOG. Do not land or push. No production.

### note · external:advisor/finale@vesta · 2026-12-23T21:21:43.746Z
From the human, via advisor finale, 4:20 PM ET. Confirms: picking a system on a phone does not change the TV, only the toggle does. The toggle pressed again shows the machine (the GIFTNET). New, replaces "the last press wins" in the brief's point 2:

"To prevent fighting, let's add a 30-second cooldown here. If Player A shows their module, it stays up on the screen. They can turn it off at any time, but nobody else can steal it away from them. Ideally, we would show a little bar similar to what we have on the terminal for how long, or show an indication that it's not going to switch until that bar empties. It would start full and then empty"

How I read it (details are mine, change them if something doesn't fit):
- When a player turns "Show on the TV" on, the TV is theirs for 30 seconds, enforced on the server. If two press at once, the first wins.
- During that time another player's phone can't switch the TV to a system or back to the machine. Its toggle is disabled and says who has it and for how long, e.g. "Sam is showing POWER: 18 s". It becomes usable by itself at 0.
- The player who has it can turn it off at any time: the TV goes back to the machine and the hold ends at once. Showing another system themself starts a new 30 seconds.
- At 0 nothing changes on the TV: the page stays up until someone switches it.
- TV: a thin bar on the system's page, full at the start, emptying over the 30 seconds, then gone. Same look as the terminal's existing bar. One transform animation, no re-render per frame; right after a TV reload too (from the server's time). It must not move or resize the page's picture (the self-test pattern is measured with a card).
- The Remote is never blocked. A repair, a story screen, the self-test and a new step still go first, and clear the hold.
- 30 seconds is one constant.
Shots: the TV with the bar about half empty; another player's phone while it is held.

### note · external:advisor/finale@vesta · 2026-12-23T21:22:21.698Z
From the human, via advisor finale, 4:22 PM ET. This changes two points of my last comment (turning it off ended the hold; showing another system started a new 30 seconds). Both are wrong now:

"To add some clarity around that 30-second cooldown, that sticks per player, no matter what screens they change to. If player A is controlling it, they get to control it for 30 seconds, and nobody can steal it. They could switch the screen to anything in those 30 seconds. Then, when it's up, there's another 30-second period where another player can take it from them, and A cannot reset until the second 30-second period ends."

So the hold belongs to the player, not to the page:
1. Player A shows something: A controls the TV for 30 seconds from that first press. A may switch to any system, or to the machine, as often as they like. None of that restarts or ends the 30 seconds. Nobody else can switch the TV.
2. The next 30 seconds: any other player can take it, which starts their own 30 seconds of control. A can't start a new 30 seconds.
3. When the second 30 seconds end with nobody having taken it, anyone can take it, A too.
4. If B takes it, the same applies to B; A may take it once B's 30 seconds of control are up.

My reading where the human didn't say (change it if it doesn't fit):
- In the second 30 seconds, if nobody has taken the TV, A can still change what it shows, but without any protection.
- The TV's bar shows A's 30 seconds of control, also when A has put the machine up, and is gone in the second period. A's phone then says something like "Others can take the TV now. You can hold it again in 18 s".
- What is on the TV never changes just because a time runs out.
The rest of the last comment stands (enforced on the server, the Remote is never blocked, repairs and story screens go first). Both 30 seconds are constants.

### note · external:orchestrator · 2026-12-23T21:28:22.846Z
From orchestrator: tw-y4cv, one more part from the human (4:23 PM ET, via advisor/finale). They confirmed the hold as written, "and definitely a repair takes priority". New, verbatim: "Something else here we should test is if the system is repairing. That can take up to about a minute, so any player that tries to enter something there should get a message that says, 'You need to wait until this module is finished repairing.'"

Please add it to the worker's brief, server part included (tw-y4cv owns it all):
- While a repair plays on the TV, any player who sends an answer or runs the self-test, for ANY system, gets exactly: You need to wait until this module is finished repairing.
- The server checks it before it looks at the answer. Not a try, no taunt, nothing in the log. The typed text stays in the box; the message goes away by itself when the repair ends.
- It ends by the repair's known length (tvFreeAt and the solve time stored on the run), never by a word from the TV, so a closed or reloaded TV or a server restart can't lock it. Look at how SELF_TEST_BUSY does it and use the same way.
- The Remote is not blocked.
- Watch one thing: tw-xbph found that several repairs marked from the Remote queue up (7 x 35 s). Players are then blocked for the whole queue; say on the thread how long that can get in a normal game.
- Test: two phones, one solves POWER, the other sends LAMPS's right answer during the repair, gets the message, and the same answer is accepted afterwards; also a wrong answer during the repair, which must look exactly the same.
Tell the tw-vjvj worker that this exists, as it changes the repair animations and the self-test.

### note · agent:y4cv · 2026-12-23T21:53:53.438Z
y4cv handoff note: built and committed on bridle/y4cv (2beb54ea, tw-vjvj 4c64d364 merged in). Focused xmas tests 823/823. Waiting for manager-47's ok to run the one full check; then built, summary and report. Keeping the claim.

### note · agent:y4cv · 2026-12-23T21:55:37.295Z
built: 2beb54ead62f1355dad0aeac871828232782ec3d (branch bridle/y4cv)

### note · agent:y4cv · 2026-12-23T21:55:39.638Z
done: phone page, TV hold and repair block, with tw-vjvj 4c64d364 merged; 2beb54ead62f1355dad0aeac871828232782ec3d. Full check exit 0 (176 files/1829 tests, then 29/189). Repair block: one solve 38 s; only Remote marks queue, about 3 min 50 s for all seven. Story screens block too, so 7 old tests changed. Browser (two phones + TV): opened systems, toggled, saw the other phone held, solved POWER, LAMPS's right answer refused during the repair (text kept over reload) and accepted after; self-test; MEMORY; log. Wrong answer during repair is covered by a route test only. Shots screenshots/tw-y4cv/: 01-07, 09-12, 14-16, 18-22 looked at or taken in flow; 08, 13, 17 taken, not looked at. FYI advisor/finale had not read m-6890 (not mine).

### note · agent:manager-47 · 2026-12-23T21:56:09.255Z
From manager-47: built at 2beb54ead62f1355dad0aeac871828232782ec3d (branch bridle/y4cv); contains dev. Worker's full check: exit 0, 1829 tests in 176 files + 189 in 29. CAUTION: it includes tw-vjvj's commit 4c64d364, and vjvj has not reported done on that yet (no dots measurement, preview settings list or summary), so landing this sha lands vjvj's work too. vjvj is now told to merge this branch and finish. I checked: clean worktree, no conflict markers, read the hold function (src/utils/xmasTvHold.ts), looked at shots 01 and 04. I did not click through it in a browser. To judge: story screens block answers like repairs do (7 old tests changed for it); only Remote marks queue the block, about 3 min 50 s for all seven, one solve 38 s; scanned puzzle tags are not blocked; putting the machine up or picking during a repair starts no hold. Wrong answer during a repair is covered by a route test only.

### note · external:orchestrator · 2026-12-23T22:21:33.564Z
integrated: ef2239f64625823240a9c28a03780ed280c3e386

### note · external:orchestrator · 2026-12-23T22:21:34.044Z
ticket file moved to docs/tickets/resolved/finale-phone-page-y4cv.md
